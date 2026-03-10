import { useEffect, useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { TopBar } from "@/components/dashboard/TopBar";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    const checkAccess = async () => {
      try {
        const res = await api.get('/auth/me');
        const plan = res.data.plan || 'free';

        // Allow access only to Subscription and Settings pages for Free users
        const allowedPaths = ['/dashboard/subscription', '/dashboard/settings'];
        const isAllowed = allowedPaths.some(path => location.pathname.includes(path));

        if (plan === 'free' && !isAllowed) {
          // Allow free users to see the dashboard, block them only when they try to generate
          // Logic moved to component level (e.g. CreateFilm.tsx)
        }
      } catch (e) {
        console.error("Auth check failed", e);
      }
    };
    checkAccess();
  }, [location.pathname, navigate, toast]);

  const isStudioRoute = location.pathname.includes('/dashboard/studio');

  return (
    <div className="min-h-screen bg-background flex flex-col overflow-hidden">
      <Sidebar collapsed={sidebarCollapsed} onCollapsedChange={setSidebarCollapsed} />
      <div className={cn(
        "transition-all duration-300 flex-1 flex flex-col w-full h-screen",
        sidebarCollapsed ? "lg:pl-16" : "lg:pl-64"
      )}>
        <TopBar />
        <main className={cn(
          "flex-1 relative transition-all duration-300",
          isStudioRoute
            ? "overflow-hidden flex flex-col min-h-0"
            : "p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto overflow-y-auto w-full block"
        )}>
          <Outlet context={{ sidebarCollapsed }} />
        </main>
      </div>
    </div>
  );
}
