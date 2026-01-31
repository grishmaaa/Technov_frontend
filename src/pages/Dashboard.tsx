import { useEffect } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { TopBar } from "@/components/dashboard/TopBar";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    const checkAccess = async () => {
      try {
        const res = await api.get('/auth/me');
        const plan = res.data.plan || 'free';

        // Allow access only to Subscription and Settings pages for Free users
        const allowedPaths = ['/dashboard/subscription', '/dashboard/settings'];
        const isAllowed = allowedPaths.some(path => location.pathname.includes(path));

        if (plan === 'free' && !isAllowed) {
          toast({
            variant: "destructive",
            title: "Subscription Required",
            description: "You are on the Free tier. Please upgrade to a plan to start creating."
          });
          navigate('/dashboard/subscription');
        }
      } catch (e) {
        console.error("Auth check failed", e);
      }
    };
    checkAccess();
  }, [location.pathname, navigate, toast]);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="lg:pl-64 transition-all duration-300">
        <TopBar />
        <main className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
