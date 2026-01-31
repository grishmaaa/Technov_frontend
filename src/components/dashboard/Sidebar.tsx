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
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { api } from "@/lib/api";
import { eventBus, EVENTS } from "@/lib/events";

const navItems = [
  { icon: PlusCircle, label: "New Project", href: "/dashboard/create" },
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
  const allNavItems = isAdmin ? [...navItems, ...adminItems] : navItems;

  const [userPlan, setUserPlan] = useState<string>("Basic");
  const [planFeatures, setPlanFeatures] = useState<string>("30 Fast renders/mo");

  useEffect(() => {
    const fetchPlan = async () => {
      try {
        // In mock mode or if auth fails, this might throw, handle gracefully
        const res = await api.get('/auth/me');
        const plan = res.data.plan;
        setUserPlan(plan ? plan.charAt(0).toUpperCase() + plan.slice(1) : "Basic");
        setPlanFeatures(plan === 'elite' ? "Unlimited 4K renders" : (plan === 'pro' ? "30 Quality videos/mo" : "30 Fast renders/mo"));
      } catch (e) {
        console.error("Failed to fetch plan for sidebar", e);
      }
    };

    fetchPlan();
    // Subscribe to updates
    const unsubscribe = eventBus.subscribe(EVENTS.CREDITS_UPDATED, fetchPlan);
    return () => unsubscribe();
  }, []);

  return (
    <>
      {/* Header */}
      <div className={cn("h-16 flex items-center border-b border-sidebar-border px-4", collapsed && "justify-center")}>
        <Logo size={collapsed ? "sm" : "md"} showText={!collapsed} />
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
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
          <div className="mb-4 p-3 rounded-lg bg-sidebar-accent/50 border border-sidebar-border transition-colors hover:bg-sidebar-accent/70">
            <div className="text-xs text-muted-foreground mb-1">Current Plan</div>
            <div className="font-semibold text-sm">{userPlan}</div>
            <div className="text-xs text-primary mt-1">{planFeatures}</div>
            <div className="text-[10px] text-muted-foreground mt-1 opacity-50">
              Role: {isAdmin ? 'Admin' : 'User'}
            </div>
          </div>
        )}
        <Button
          variant="ghost"
          className={cn(
            "w-full justify-start gap-3 text-muted-foreground transition-colors hover:text-destructive",
            collapsed && "justify-center px-0"
          )}
          onClick={async () => {
            // In Phase 3 we will move this to a hook
            try {
              // Using relative path for proxy
              await api.post('/auth/logout'); // Corrected logout endpoint if exists, else keep fetch
              localStorage.removeItem('user');
              localStorage.removeItem('accessToken');
              localStorage.removeItem('refreshToken');
              window.location.href = '/login';
            } catch (e) {
              console.error("Logout failed", e);
              // Force logout anyway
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
