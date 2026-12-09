interface SwWorkerLike {
  postMessage: (message: unknown) => void;
}

interface SwRegistrationLike {
  waiting?: SwWorkerLike | null;
  update: () => Promise<unknown>;
}

interface SwContainerLike {
  controller: unknown;
  addEventListener: (type: string, listener: () => void) => void;
  getRegistrations: () => Promise<SwRegistrationLike[]>;
}

interface SwUpdateEnv {
  serviceWorker?: SwContainerLike;
  addVisibilityListener: (listener: () => void) => void;
  isVisible: () => boolean;
  reload: () => void;
  setIntervalFn?: (cb: () => void, ms: number) => unknown;
}

const UPDATE_CHECK_INTERVAL_MS = 5 * 60 * 1000;

export function setupServiceWorkerUpdates(env?: SwUpdateEnv): void {
  const runtime: SwUpdateEnv = env ?? {
    serviceWorker:
      typeof navigator !== "undefined" && "serviceWorker" in navigator
        ? (navigator.serviceWorker as unknown as SwContainerLike)
        : undefined,
    addVisibilityListener: (listener) => {
      if (typeof document !== "undefined") {
        document.addEventListener("visibilitychange", listener);
      }
    },
    isVisible: () => typeof document !== "undefined" && document.visibilityState === "visible",
    reload: () => {
      if (typeof window !== "undefined") {
        window.location.reload();
      }
    },
    setIntervalFn: (cb, ms) => window.setInterval(cb, ms),
  };

  const sw = runtime.serviceWorker;
  if (!sw) return;

  const hadController = Boolean(sw.controller);
  let reloading = false;

  sw.addEventListener("controllerchange", () => {
    if (!hadController || reloading) return;
    reloading = true;
    runtime.reload();
  });

  const checkForUpdates = () => {
    void sw
      .getRegistrations()
      .then((registrations) => {
        for (const registration of registrations) {
          if (registration.waiting) {
            registration.waiting.postMessage({ type: "SKIP_WAITING" });
          }
          void registration.update().catch(() => {});
        }
      })
      .catch(() => {});
  };

  checkForUpdates();

  runtime.addVisibilityListener(() => {
    if (runtime.isVisible()) {
      checkForUpdates();
    }
  });

  if (runtime.setIntervalFn) {
    runtime.setIntervalFn(checkForUpdates, UPDATE_CHECK_INTERVAL_MS);
  }
}