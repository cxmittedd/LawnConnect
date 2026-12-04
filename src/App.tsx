import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider, ProtectedRoute } from "./lib/auth";
import { AdminRoute } from "./lib/adminRoute";
import { ThemeProvider } from "./hooks/useTheme";
import { CookieConsent } from "./components/CookieConsent";
import ErrorBoundary from "./components/ErrorBoundary";
import { AcceptedJobPopup } from "./components/AcceptedJobPopup";
import { GiveawayBanner } from "./components/GiveawayBanner";
import Index from "./pages/Index";
import Giveaway from "./pages/Giveaway";
import Auth from "./pages/Auth";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";
import PostJob from "./pages/PostJob";
import BrowseJobs from "./pages/BrowseJobs";
import MyJobs from "./pages/MyJobs";
import JobDetails from "./pages/JobDetails";
import Settings from "./pages/Settings";
import ProviderEarnings from "./pages/ProviderEarnings";
import ProviderCalendar from "./pages/ProviderCalendar";
import ProviderProfile from "./pages/ProviderProfile";
import AdminDashboard from "./pages/AdminDashboard";
import AdminDisputes from "./pages/AdminDisputes";
import AdminVerifications from "./pages/AdminVerifications";
import AdminRefunds from "./pages/AdminRefunds";
import AdminBanking from "./pages/AdminBanking";
import AdminCommunities from "./pages/AdminCommunities";
import AdminDiscounts from "./pages/AdminDiscounts";
import AdminTransactions from "./pages/AdminTransactions";
import AdminQuotes from "./pages/AdminQuotes";
import AdminSubscribers from "./pages/AdminSubscribers";
import AdminHomepage from "./pages/AdminHomepage";
import Quote from "./pages/Quote";
import PaymentConfirmation from "./pages/PaymentConfirmation";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Install from "./pages/Install";
import TermsOfService from "./pages/TermsOfService";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import RefundPolicy from "./pages/RefundPolicy";
import Invoices from "./pages/Invoices";
import Referrals from "./pages/Referrals";
import Autopay from "./pages/Autopay";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <ErrorBoundary>
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
          <AuthProvider>
            <GiveawayBanner />
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/giveaway" element={<Giveaway />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/install" element={<Install />} />
              <Route path="/terms" element={<TermsOfService />} />
              <Route path="/privacy" element={<PrivacyPolicy />} />
              <Route path="/refund-policy" element={<RefundPolicy />} />
              <Route path="/quote/:token" element={<Quote />} />
              <Route path="/payment/:id" element={<ProtectedRoute><PaymentConfirmation /></ProtectedRoute>} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/post-job"
                element={
                  <ProtectedRoute>
                    <PostJob />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/browse-jobs"
                element={
                  <ProtectedRoute>
                    <BrowseJobs />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-jobs"
                element={
                  <ProtectedRoute>
                    <MyJobs />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/job/:id"
                element={
                  <ProtectedRoute>
                    <JobDetails />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute>
                    <Settings />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Settings />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/earnings"
                element={
                  <ProtectedRoute>
                    <ProviderEarnings />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/calendar"
                element={
                  <ProtectedRoute>
                    <ProviderCalendar />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/invoices"
                element={
                  <ProtectedRoute>
                    <Invoices />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/referrals"
                element={
                  <ProtectedRoute>
                    <Referrals />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/autopay"
                element={
                  <ProtectedRoute>
                    <Autopay />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/provider/:id"
                element={
                  <ProtectedRoute>
                    <ProviderProfile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/dashboard"
                element={
                  <AdminRoute>
                    <AdminDashboard />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/disputes"
                element={
                  <AdminRoute>
                    <AdminDisputes />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/verifications"
                element={
                  <AdminRoute>
                    <AdminVerifications />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/refunds"
                element={
                  <AdminRoute>
                    <AdminRefunds />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/banking"
                element={
                  <AdminRoute>
                    <AdminBanking />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/communities"
                element={
                  <AdminRoute>
                    <AdminCommunities />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/discounts"
                element={
                  <AdminRoute>
                    <AdminDiscounts />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/transactions"
                element={
                  <AdminRoute>
                    <AdminTransactions />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/quotes"
                element={
                  <AdminRoute>
                    <AdminQuotes />
                  </AdminRoute>
                }
              />
              <Route path="/admin/subscribers" element={<AdminRoute><AdminSubscribers /></AdminRoute>} />
              <Route path="/admin/homepage" element={<AdminRoute><AdminHomepage /></AdminRoute>} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
            <AcceptedJobPopup />
          </AuthProvider>
          <CookieConsent />
        </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  </ErrorBoundary>
);

export default App;
