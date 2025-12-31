import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, Zap, Gem, User } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link } from "react-router-dom";

export function TopBar() {
  return (
    <header className="h-16 border-b border-border bg-card/50 backdrop-blur-xl flex items-center justify-between px-4 sm:px-6 sticky top-0 z-30">
      <div className="flex items-center gap-4">
        {/* Spacer for mobile menu button */}
        <div className="w-10 lg:hidden" />
        <h1 className="font-display font-semibold text-base sm:text-lg">Dashboard</h1>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        {/* Credits display - hidden on mobile, visible on sm+ */}
        <div className="hidden sm:flex items-center gap-2 sm:gap-4 px-3 sm:px-4 py-2 rounded-lg bg-secondary/50 border border-border transition-colors hover:bg-secondary/70">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Zap className="h-4 w-4 text-warning" />
            <span className="text-xs sm:text-sm font-medium">150s</span>
            <span className="hidden md:inline text-xs text-muted-foreground">Fast</span>
          </div>
          <div className="w-px h-4 bg-border" />
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Gem className="h-4 w-4 text-info" />
            <span className="text-xs sm:text-sm font-medium">60s</span>
            <span className="hidden md:inline text-xs text-muted-foreground">Quality</span>
          </div>
        </div>

        {/* Notifications */}
        <Button 
          variant="ghost" 
          size="icon" 
          className="relative h-9 w-9 sm:h-10 sm:w-10 focus-ring transition-transform hover:scale-105"
          aria-label="View notifications"
        >
          <Bell className="h-4 w-4 sm:h-5 sm:w-5" />
          <span className="absolute top-1 right-1 h-2 w-2 bg-primary rounded-full animate-pulse" />
        </Button>

        {/* Profile menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="ghost" 
              size="icon" 
              className="rounded-full h-9 w-9 sm:h-10 sm:w-10 focus-ring transition-transform hover:scale-105"
            >
              <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-full bg-primary/20 flex items-center justify-center">
                <User className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-primary" />
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="flex flex-col">
                <span>John Doe</span>
                <span className="text-xs font-normal text-muted-foreground">john@example.com</span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {/* Mobile credits display */}
            <div className="sm:hidden px-2 py-2">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="flex items-center gap-1"><Zap className="h-3 w-3 text-warning" /> Fast</span>
                <span className="font-medium">150s</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1"><Gem className="h-3 w-3 text-info" /> Quality</span>
                <span className="font-medium">60s</span>
              </div>
            </div>
            <DropdownMenuSeparator className="sm:hidden" />
            <DropdownMenuItem asChild className="cursor-pointer">
              <Link to="/dashboard/settings">Settings</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className="cursor-pointer">
              <Link to="/dashboard/subscription">Subscription</Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive cursor-pointer">Log out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
