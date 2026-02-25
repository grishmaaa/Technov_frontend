import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { SocketProvider } from "@/contexts/SocketContext";
import { useGAPageTracking } from "@/hooks/useGAPageTracking";

// Pages
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import VerifyEmailPending from "./pages/VerifyEmailPending";
import VerifyEmailToken from "./pages/VerifyEmailToken";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/dashboard/Projects";
import GenerateStudio from "./pages/dashboard/GenerateStudio";
import VideoPlayer from "./pages/dashboard/VideoPlayer";
import ProjectDetail from "./pages/dashboard/ProjectDetail";
import Credits from "./pages/dashboard/Credits";
import Subscription from "./pages/dashboard/Subscription";
import Settings from "./pages/dashboard/Settings";
import AdminUsers from "./pages/admin/Users";
import NotFound from "./pages/NotFound";
import PublicView from "./pages/PublicView";
import TermsOfService from "./pages/TermsOfService";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import RefundPolicy from "./pages/RefundPolicy";
import Changelog from "./pages/Changelog";

const queryClient = new QueryClient();

function GAPageTracker() {
  useGAPageTracking();
  return null;
}

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    // Scroll to top instantly when route changes
    document.documentElement.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant" as any
    });
    // Fallback for older browsers
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <SocketProvider>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <ScrollToTop />
            <GAPageTracker />
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password/:token" element={<ResetPassword />} />
              <Route path="/verify-email" element={<VerifyEmailPending />} />
              <Route path="/verify-email/:token" element={<VerifyEmailToken />} />

              {/* Legal pages */}
              <Route path="/terms" element={<TermsOfService />} />
              <Route path="/privacy" element={<PrivacyPolicy />} />
              <Route path="/refund-policy" element={<RefundPolicy />} />
              <Route path="/changelog" element={<Changelog />} />

              {/* Public video share - THE VIRAL LINK */}
              <Route path="/v/:id" element={<PublicView />} />
              {/* Dashboard routes */}
              <Route path="/dashboard" element={<Dashboard />}>
                <Route index element={<Projects />} />
                <Route path="create" element={<GenerateStudio />} />
                <Route path="project/:id" element={<ProjectDetail />} />
                <Route path="video/:id" element={<VideoPlayer />} />
                <Route path="credits" element={<Credits />} />
                <Route path="subscription" element={<Subscription />} />
                <Route path="settings" element={<Settings />} />
              </Route>

              {/* Admin routes */}
              <Route path="/admin" element={<Dashboard />}>
                <Route path="users" element={<AdminUsers />} />
              </Route>

              {/* Catch-all */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </ThemeProvider>
    </SocketProvider>
  </QueryClientProvider>
);

export default App;
