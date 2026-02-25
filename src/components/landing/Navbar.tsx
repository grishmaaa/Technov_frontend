import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";
import { Menu, X, Sparkles, Film, User, DraftingCompass, Image, ChevronDown, UserCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { eventBus, EVENTS } from "@/lib/events";

const features = [
  {
    icon: Sparkles,
    title: "AI Creative Director",
    description:
      "Our AI analyzes your story and applies a professional advertising formula to create a compelling narrative arc.",
  },
  {
    icon: Film,
    title: "Multi-Scene Storytelling",
    description:
      "Generate a complete 40-second video by automatically breaking your story into 5 cohesive, 8-second scenes.",
  },
  {
    icon: User,
    title: "Character Consistency",
    description:
      "A 'Character Bible' is created behind the scenes to ensure your main character's appearance is locked in across every shot.",
  },
  {
    icon: DraftingCompass,
    title: "Production-Grade Prompts",
    description:
      "We use a 3-stage prompt engineering pipeline to ensure every shot is cinematic, consistent, and high-quality.",
  },
  {
    icon: Image,
    title: "Flexible Image Options",
    description:
      "Regenerate images instantly, upload your custom character in 9:16 format, or keep the AI-generated original.",
  },
];

interface ListItemProps {
  className?: string;
  title: string;
  children: React.ReactNode;
  icon: React.ElementType;
}

const ListItem = ({ className, title, children, icon: Icon }: ListItemProps) => {
  return (
    <li>
      <div
        className={cn(
          "group block select-none space-y-2 rounded-xl p-4 leading-none no-underline outline-none",
          "transition-all duration-300 ease-out",
          "hover:bg-white/5",
          "cursor-pointer border border-transparent hover:border-white/10",
          className
        )}
      >
        <div className="flex items-center gap-3 mb-1">
          <Icon className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
          <div className="text-sm font-medium text-foreground">{title}</div>
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground/80 font-light">
          {children}
        </p>
      </div>
    </li>
  );
};

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileFeaturesOpen, setMobileFeaturesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [forceOpenFeatures, setForceOpenFeatures] = useState(false);
  const navigate = useNavigate();

  const token = localStorage.getItem("accessToken");
  const userStr = localStorage.getItem("user");
  const user = userStr ? JSON.parse(userStr) : null;
  const initial = user?.name ? user.name.charAt(0).toUpperCase() : user?.email?.charAt(0).toUpperCase() || "";

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    navigate("/login");
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);

    // Listen for cross-component triggers (like footer click)
    const unsubscribeFeatures = eventBus.subscribe(EVENTS.OPEN_FEATURES_MENU, () => {
      if (window.innerWidth < 768) {
        // Open the mobile menu and expand the features accordion
        setMobileMenuOpen(true);
        setMobileFeaturesOpen(true);
      } else {
        // Drop down the desktop features menu
        setForceOpenFeatures(true);

        // Auto-hide the dropdown again after 3 seconds so it's not permanently stuck open if they don't hover
        setTimeout(() => {
          setForceOpenFeatures(false);
        }, 3000);
      }
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      unsubscribeFeatures();
    };
  }, []);

  return (
    <header
      className={cn(
        "fixed top-4 left-1/2 -translate-x-1/2 z-50 transition-all duration-300 w-[calc(100%-2rem)] md:w-full max-w-[1000px] px-0",
        scrolled ? "max-w-[800px]" : "max-w-[1000px]"
      )}
    >
      <div className={cn(
        "bg-background/60 backdrop-blur-2xl border transition-all duration-300 rounded-full",
        scrolled ? "border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.6)]" : "border-transparent"
      )}>
        <nav className="px-6 h-14 flex items-center justify-between relative">
          <Logo />

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6 ml-auto mr-8">
            {/* Features Dropdown via Native CSS Hover and Forced State */}
            <div className="relative group/nav">
              <button
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-2 py-4 flex items-center gap-1 outline-none"
                onClick={() => setForceOpenFeatures(!forceOpenFeatures)}
              >
                Features
                <ChevronDown className={cn("h-3 w-3 opacity-50 transition-transform duration-300", forceOpenFeatures ? "rotate-180" : "group-hover/nav:rotate-180")} />
              </button>

              <div className={cn(
                "absolute top-full mt-0 left-1/2 -translate-x-1/2 pt-2 transition-all duration-300 ease-out",
                forceOpenFeatures
                  ? "opacity-100 translate-y-0 pointer-events-auto"
                  : "opacity-0 -translate-y-2 pointer-events-none group-hover/nav:opacity-100 group-hover/nav:translate-y-0 group-hover/nav:pointer-events-auto"
              )}>
                <ul className="grid w-[400px] gap-2 p-4 md:w-[600px] md:grid-cols-2 bg-[#050505]/95 backdrop-blur-3xl border border-white/10 rounded-2xl shadow-2xl relative">
                  {/* Subtle top arrow pointing to features button */}
                  <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-[#050505]/95 backdrop-blur-xl border-t border-l border-white/10 rotate-45 z-[-1]" />

                  {features.map((feature) => (
                    <ListItem
                      key={feature.title}
                      title={feature.title}
                      icon={feature.icon}
                    >
                      {feature.description}
                    </ListItem>
                  ))}
                </ul>
              </div>
            </div>

            <a href="#pipeline" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-2">
              Pipeline
            </a>
            <a href="#pricing" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-2">
              Pricing
            </a>
          </div>

          <div className="hidden md:flex items-center gap-4">
            {token ? (
              <>
                <Button variant="ghost" size="sm" asChild className="text-muted-foreground hover:text-foreground">
                  <Link to="/dashboard">Dashboard</Link>
                </Button>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="rounded-full h-9 w-9 border border-white/10 hover:bg-white/5 focus-ring">
                      {initial ? (
                        <div className="h-7 w-7 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-bold text-primary">
                          {initial}
                        </div>
                      ) : (
                        <div className="h-7 w-7 rounded-full bg-primary/20 flex items-center justify-center">
                          <UserCircle2 className="h-4 w-4 text-primary" />
                        </div>
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 bg-card border-border mt-2">
                    <DropdownMenuLabel>
                      <div className="flex flex-col">
                        <span>{user?.name || 'User'}</span>
                        <span className="text-xs font-normal text-muted-foreground">{user?.email}</span>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link to="/dashboard/settings" className="cursor-pointer">Settings</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-destructive cursor-pointer" onClick={handleLogout}>
                      Log out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                <Button variant="ghost" size="sm" asChild className="rounded-full text-muted-foreground hover:text-foreground">
                  <Link to="/login">Log in</Link>
                </Button>
                <Button variant="default" size="sm" asChild className="rounded-full bg-white text-black hover:bg-neutral-200 shadow-glow">
                  <Link to="/signup">Get Started</Link>
                </Button>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden rounded-full h-8 w-8"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </nav>
      </div>

      {/* Mobile menu - standalone drop */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-16 left-4 right-4 bg-background/95 backdrop-blur-3xl border border-white/10 p-4 rounded-2xl animate-fade-in shadow-2xl">
          <div className="flex flex-col gap-2">
            <div>
              <button
                className="w-full flex items-center justify-between text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-4 py-3 bg-secondary/20 rounded-xl"
                onClick={() => setMobileFeaturesOpen(!mobileFeaturesOpen)}
              >
                Features
                <ChevronDown className={cn("h-4 w-4 transition-transform duration-300", mobileFeaturesOpen && "rotate-180")} />
              </button>
              {mobileFeaturesOpen && (
                <div className="flex flex-col gap-2 pl-4 pr-2 py-2 mt-1">
                  {features.map((feature) => (
                    <div key={feature.title} className="flex gap-3 py-2 items-start">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-secondary border border-white/5">
                        <feature.icon className="h-4 w-4 text-purple-400" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-foreground">{feature.title}</div>
                        <div className="text-xs text-muted-foreground leading-relaxed">{feature.description}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <a href="#pipeline" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-4 py-3 bg-secondary/20 rounded-xl" onClick={() => setMobileMenuOpen(false)}>
              Pipeline
            </a>
            <a href="#pricing" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-4 py-3 bg-secondary/20 rounded-xl" onClick={() => setMobileMenuOpen(false)}>
              Pricing
            </a>
            <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-border/30">
              {token ? (
                <>
                  <Button variant="outline" asChild className="rounded-xl border-white/10 text-muted-foreground">
                    <Link to="/dashboard/settings" onClick={() => setMobileMenuOpen(false)}>Settings</Link>
                  </Button>
                  <Button variant="destructive" className="rounded-xl bg-destructive/10 text-destructive hover:bg-destructive/20 border-transparent w-full" onClick={() => { setMobileMenuOpen(false); handleLogout(); }}>
                    Logout
                  </Button>
                  <Button variant="default" asChild className="col-span-2 rounded-xl bg-white text-black hover:bg-neutral-200 flex items-center justify-center gap-2 mt-2">
                    <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                      Go to Dashboard
                    </Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="outline" asChild className="rounded-xl border-white/10 text-muted-foreground">
                    <Link to="/login" onClick={() => setMobileMenuOpen(false)}>Log in</Link>
                  </Button>
                  <Button variant="default" asChild className="rounded-xl bg-white text-black hover:bg-neutral-200">
                    <Link to="/signup" onClick={() => setMobileMenuOpen(false)}>Get Started</Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
