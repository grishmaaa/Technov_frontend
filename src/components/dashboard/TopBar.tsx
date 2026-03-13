import { Button } from "@/components/ui/button";
import { Zap, Gem, User } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link, useNavigate } from "react-router-dom";
import { NotificationsDropdown } from "@/components/notifications/NotificationsDropdown";
import { useGoogleAuthRedirect } from "@/hooks/useGoogleAuthRedirect";
import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { eventBus, EVENTS } from "@/lib/events";

export function TopBar() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || '{"name": "User", "email": "user@example.com"}'));
  const [credits, setCredits] = useState(0);
  const [qualityCredits, setQualityCredits] = useState(0);
  const navigate = useNavigate();

  // Handle Google OAuth redirect tokens
  useGoogleAuthRedirect();

  const fetchUserData = async () => {
    try {
      const res = await api.get('/auth/me');
      setUser(res.data);
      setCredits(res.data.credits);
      setQualityCredits((res.data.plan === 'pro' || res.data.plan === 'elite' || res.data.plan === 'custom') ? 120 : 0);
    } catch (e) { console.error(e); }
  };

  useEffect(() => {
    fetchUserData();
    const unsubscribe = eventBus.subscribe(EVENTS.CREDITS_UPDATED, fetchUserData);
    return () => unsubscribe();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <header className="h-16 border-b border-border bg-card/50 backdrop-blur-xl flex items-center justify-between px-4 sm:px-6 sticky top-0 z-30">
      <div className="flex items-center gap-4">
        <div className="w-10 lg:hidden" />
        <h1 className="font-display font-semibold text-base sm:text-lg">Dashboard</h1>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <div className="hidden sm:flex items-center gap-2 sm:gap-4 px-3 sm:px-4 py-2 rounded-lg bg-secondary/50 border border-border transition-colors hover:bg-secondary/70">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Zap className="h-4 w-4 text-warning" />
            <span className="text-xs sm:text-sm font-medium">{credits}s</span>
          </div>
          <div className="w-px h-4 bg-border" />
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Gem className="h-4 w-4 text-info" />
            <span className="text-xs sm:text-sm font-medium">{qualityCredits}s</span>
          </div>
        </div>

        <NotificationsDropdown />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full h-9 w-9 focus-ring">
              <div className="h-7 w-7 rounded-full bg-primary/20 flex items-center justify-center">
                <User className="h-3.5 w-3.5 text-primary" />
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 bg-card border-border">
            <DropdownMenuLabel>
              <div className="flex flex-col">
                <span>{user.name}</span>
                <span className="text-xs font-normal text-muted-foreground">{user.email}</span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/dashboard/settings">Settings</Link>
            </DropdownMenuItem>
            <DropdownMenuItem className="text-destructive" onClick={handleLogout}>
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
