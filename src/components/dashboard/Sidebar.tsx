import { Link, useLocation } from "react-router-dom";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import {
  PlusCircle,
  FolderOpen,
  Sparkles,
  CreditCard,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  Shield,
  Loader2,
  MessageSquare
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { eventBus, EVENTS } from "@/lib/events";
import { trackEvent, resetPostHog } from "@/lib/posthog";

const navItems = [
  { icon: FolderOpen, label: "My Projects", href: "/dashboard" },
  { icon: Sparkles, label: "Credits & Usage", href: "/dashboard/credits" },
  { icon: CreditCard, label: "Subscription", href: "/dashboard/subscription" },
  { icon: Settings, label: "Settings", href: "/dashboard/settings" },
];

const adminItems = [
  { icon: Shield, label: "User Management", href: "/admin/users" },
];

function SidebarContent({ collapsed = false, onNavigate, isAdmin = false }: { collapsed?: boolean; onNavigate?: () => void; isAdmin?: boolean }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const allNavItems = isAdmin ? [...navItems, ...adminItems] : navItems;

  const [userPlan, setUserPlan] = useState<string>("Loading...");
  const [planFeatures, setPlanFeatures] = useState<string>("");
  const [isLoadingPlan, setIsLoadingPlan] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [recentProjects, setRecentProjects] = useState<{ id: string; title: string }[]>([]);

  const handleCreateProject = async () => {
    setIsCreating(true);
    try {
      // --- FREE PLAN RESTRICTION ---
      // If user is Free and already has 1 project, block creation
      // We check recentProjects.length since it's already in the sidebar state
      if (userPlan === 'Free' && recentProjects.length >= 1) {
        toast({
          variant: "destructive",
          title: "Project Limit Reached",
          description: "Free accounts are limited to 1 visual preview. Please upgrade to create more projects.",
        });
        return;
      }

      const title = `Project ${new Date().toLocaleDateString()}`;
      const response = await api.post('/projects', { title, description: "New project" });
      if (onNavigate) onNavigate();
      navigate(`/dashboard/studio/${response.data.id}`);
    } catch (error: any) {
      const errorMsg = error.response?.data?.error === 'Free plan limit reached'
        ? "Free accounts are limited to 1 visual preview. Please upgrade to create more projects."
        : "Failed to create project. Please try again.";

      toast({
        variant: "destructive",
        title: "Action Blocked",
        description: errorMsg,
      });
    } finally {
      setIsCreating(false);
    }
  };

  useEffect(() => {
    const fetchSidebarData = async () => {
      // 1. Fetch Plan
      try {
        const userRes = await api.get('/auth/me');
        const plan = userRes.data.plan;
        const credits = userRes.data.credits || 0;

        // Map plan strings to display names
        const planMap: Record<string, string> = {
          'free': 'Free',
          'basic': 'Basic',
          'pro': 'Standard',
          'elite': 'Elite',
          'custom': 'Custom'
        };

        setUserPlan(planMap[plan] || "No Active Plan");
        // We use a local state or logic to detect admin if needed, 
        // but for the UI box, we'll just show the plan info.
        // I'll remove the non-existent setIsAdmin call.

        if (plan === 'pro') {
          setPlanFeatures("Standard: 300s credits");
        } else if (plan === 'elite') {
          setPlanFeatures(`Elite: ${credits}s available`);
        } else if (plan === 'free') {
          setPlanFeatures("Subscribe to generate");
        } else if (plan === 'custom') {
          setPlanFeatures(`Custom: ${credits}s credits`);
        } else {
          setPlanFeatures(`${credits} credits available`);
        }
      } catch (e) {
        console.error("Failed to fetch user plan", e);
      } finally {
        setIsLoadingPlan(false);
      }

      // 2. Fetch Projects (separately)
      try {
        const projectsRes = await api.get('/projects');
        if (projectsRes.data && Array.isArray(projectsRes.data)) {
          setRecentProjects(projectsRes.data);
        }
      } catch (e) {
        console.error("Failed to fetch sidebar projects", e);
      }
    };

    fetchSidebarData();
    // Subscribe to updates
    const unsubCredits = eventBus.subscribe(EVENTS.CREDITS_UPDATED, fetchSidebarData);
    const unsubProject = eventBus.subscribe(EVENTS.PROJECT_UPDATED, fetchSidebarData);
    return () => { unsubCredits(); unsubProject(); };
  }, []);

  return (
    <>
      {/* Header */}
      <div className={cn("h-16 flex items-center border-b border-sidebar-border px-4", collapsed && "justify-center")}>
        <Logo size={collapsed ? "sm" : "md"} showText={!collapsed} />
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        <Button
          onClick={handleCreateProject}
          disabled={isCreating}
          className={cn(
            "w-full justify-start gap-3 transition-all duration-200 focus-ring mb-2",
            collapsed && "justify-center px-0",
            "bg-primary text-primary-foreground hover:bg-primary/90"
          )}
        >
          {isCreating ? (
            <Loader2 className="h-5 w-5 shrink-0 animate-spin" />
          ) : (
            <PlusCircle className="h-5 w-5 shrink-0" />
          )}
          {!collapsed && <span>New Project</span>}
        </Button>

        {recentProjects.length > 0 && (
          <div className="py-2 mb-2">
            {!collapsed && (
              <div className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Recent Chats
              </div>
            )}
            <div className={cn("space-y-0.5", !collapsed && "max-h-[40vh] overflow-y-auto pr-1")}>
              {recentProjects.map((p) => {
                const isActive = location.pathname === `/dashboard/studio/${p.id}`;
                return (
                  <Link key={p.id} to={`/dashboard/studio/${p.id}`} onClick={onNavigate}>
                    <Button
                      variant={isActive ? "secondary" : "ghost"}
                      className={cn(
                        "w-full justify-start gap-3 h-8 transition-all duration-200",
                        collapsed && "justify-center px-0 h-10 mb-1",
                        isActive && "bg-sidebar-accent/50 text-foreground font-medium",
                        !isActive && "text-muted-foreground hover:text-foreground hover:translate-x-1"
                      )}
                    >
                      <MessageSquare className="h-4 w-4 shrink-0" />
                      {!collapsed && <span className="truncate text-sm">{p.title}</span>}
                    </Button>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Separator before main nav items if we showed recent projects */}
        {recentProjects.length > 0 && <div className="h-px bg-sidebar-border mx-3 my-2" />}

        {allNavItems.map((item) => {
          const isActive = location.pathname === item.href ||
            (item.href === "/dashboard" && location.pathname === "/dashboard");

          return (
            <Link key={item.href} to={item.href} onClick={onNavigate}>
              <Button
                variant={isActive ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start gap-3 transition-all duration-200 focus-ring",
                  collapsed && "justify-center px-0",
                  isActive && "bg-sidebar-accent text-sidebar-accent-foreground",
                  !isActive && "hover:translate-x-1"
                )}
              >
                <item.icon className="h-5 w-5 shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </Button>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-sidebar-border space-y-2">
        {!collapsed && (
          <div className="mb-4 p-3 rounded-lg bg-sidebar-accent/50 border border-sidebar-border transition-all hover:bg-sidebar-accent/70 hover:border-primary/30 group">
            {isLoadingPlan ? (
              <div className="flex items-center gap-2">
                <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Updating...</span>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-1">
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">Current Plan</div>
                  <Badge variant="outline" className="text-[9px] h-4 px-1 bg-primary/10 border-primary/20 text-primary">
                    {isAdmin ? 'Admin' : 'Active'}
                  </Badge>
                </div>
                <div className="font-bold text-sm text-foreground group-hover:text-primary transition-colors">{userPlan}</div>
                <div className="text-[11px] text-primary/80 font-medium mt-0.5">{planFeatures}</div>
              </>
            )}
          </div>
        )}
        <Button
          variant="ghost"
          className={cn(
            "w-full justify-start gap-3 text-muted-foreground transition-colors hover:text-destructive",
            collapsed && "justify-center px-0"
          )}
          onClick={async () => {
            try {
              await api.post('/auth/logout');
            } catch (e) {
              console.error("Logout failed", e);
            } finally {
              trackEvent('user_logged_out');
              resetPostHog();
              localStorage.removeItem('user');
              localStorage.removeItem('accessToken');
              localStorage.removeItem('refreshToken');
              window.location.href = '/login';
            }
          }}
        >
          <LogOut className="h-5 w-5" />
          {!collapsed && <span>Log out</span>}
        </Button>
      </div>
    </>
  );
}

// Mock mode for UI preview - set to false when backend is ready
const USE_MOCK_ADMIN = false;

interface SidebarProps {
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
}

export function Sidebar({ collapsed: controlledCollapsed, onCollapsedChange }: SidebarProps = {}) {
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const collapsed = controlledCollapsed ?? internalCollapsed;
  const setCollapsed = (value: boolean) => {
    setInternalCollapsed(value);
    onCollapsedChange?.(value);
  };

  const [mobileOpen, setMobileOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(USE_MOCK_ADMIN);

  useEffect(() => {
    // Skip API call in mock mode
    if (USE_MOCK_ADMIN) return;

    // Check if user is admin
    const checkAdminStatus = async () => {
      try {
        const response = await api.get('/auth/me');
        setIsAdmin(response.data.role === 'admin');
      } catch (error) {
        console.error("Failed to check admin status:", error);
      }
    };
    checkAdminStatus();
  }, []);

  return (
    <>
      {/* Mobile sidebar trigger - visible on small screens */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="fixed top-4 left-4 z-50 lg:hidden focus-ring"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-64 p-0 bg-sidebar border-sidebar-border">
          <SidebarContent onNavigate={() => setMobileOpen(false)} isAdmin={isAdmin} />
        </SheetContent>
      </Sheet>

      {/* Desktop sidebar - hidden on small screens */}
      <aside
        className={cn(
          "fixed left-0 top-0 bottom-0 z-40 hidden lg:flex flex-col bg-sidebar border-r border-sidebar-border transition-all duration-300",
          collapsed ? "w-16" : "w-64"
        )}
      >
        <SidebarContent collapsed={collapsed} isAdmin={isAdmin} />

        {/* Collapse toggle */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute -right-3 top-20 h-6 w-6 rounded-full border border-sidebar-border bg-sidebar transition-transform hover:scale-110 focus-ring"
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
        </Button>
      </aside>
    </>
  );
}

export function useSidebarWidth() {
  // This hook can be used by Dashboard to adjust padding
  return { desktop: "lg:pl-64", collapsed: "lg:pl-16" };
}
