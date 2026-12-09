import { describe, expect, it } from "bun:test";
import { setupServiceWorkerUpdates } from "./swUpdate.ts";

describe("service worker update handling", () => {
  it("reloads once when a new service worker replaces an existing controller", () => {
    const listeners = {};
    let reloadCount = 0;

    setupServiceWorkerUpdates({
      serviceWorker: {
        controller: { state: "activated" },
        addEventListener: (type, cb) => {
          listeners[type] = cb;
        },
        getRegistrations: async () => [],
      },
      addVisibilityListener: () => {},
      isVisible: () => true,
      reload: () => {
        reloadCount += 1;
      },
    });

    listeners.controllerchange();
    listeners.controllerchange();
    expect(reloadCount).toBe(1);
  });

  it("does not reload on first visit when no controller was active", () => {
    const listeners = {};
    let reloadCount = 0;

    setupServiceWorkerUpdates({
      serviceWorker: {
        controller: null,
        addEventListener: (type, cb) => {
          listeners[type] = cb;
        },
        getRegistrations: async () => [],
      },
      addVisibilityListener: () => {},
      isVisible: () => true,
      reload: () => {
        reloadCount += 1;
      },
    });

    listeners.controllerchange();
    expect(reloadCount).toBe(0);
  });

  it("checks for updates and activates waiting workers on startup and tab return", async () => {
    let updateCalls = 0;
    const postedMessages = [];
    let onVisibilityChange = () => {};
    let visible = false;

    setupServiceWorkerUpdates({
      serviceWorker: {
        controller: { state: "activated" },
        addEventListener: () => {},
        getRegistrations: async () => [
          {
            waiting: { postMessage: (msg) => postedMessages.push(msg) },
            update: async () => {
              updateCalls += 1;
            },
          },
        ],
      },
      addVisibilityListener: (cb) => {
        onVisibilityChange = cb;
      },
      isVisible: () => visible,
      reload: () => {},
    });

    await Promise.resolve();
    expect(updateCalls).toBe(1);
    expect(postedMessages).toEqual([{ type: "SKIP_WAITING" }]);

    // Hidden tab should not trigger an update check
    onVisibilityChange();
    await Promise.resolve();
    expect(updateCalls).toBe(1);

    // Returning to the tab triggers another update check
    visible = true;
    onVisibilityChange();
    await Promise.resolve();
    expect(updateCalls).toBe(2);
  });
});