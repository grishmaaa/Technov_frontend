import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";
import { Menu, X, Sparkles, Film, User, DraftingCompass, Image, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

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
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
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
            {/* Features Dropdown via Native CSS Hover */}
            <div className="relative group/nav">
              <button className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-2 py-4 flex items-center gap-1 outline-none">
                Features
                <ChevronDown className="h-3 w-3 opacity-50 group-hover/nav:rotate-180 transition-transform duration-300" />
              </button>

              <div className="absolute top-full mt-0 left-1/2 -translate-x-1/2 pt-2 opacity-0 -translate-y-2 pointer-events-none group-hover/nav:opacity-100 group-hover/nav:translate-y-0 group-hover/nav:pointer-events-auto transition-all duration-300 ease-out">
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

          <div className="hidden md:flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild className="rounded-full text-muted-foreground hover:text-foreground">
              <Link to="/login">Log in</Link>
            </Button>
            <Button variant="default" size="sm" asChild className="rounded-full bg-white text-black hover:bg-neutral-200 shadow-glow">
              <Link to="/signup">Get Started</Link>
            </Button>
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
            <a href="#features" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-4 py-3 bg-secondary/20 rounded-xl" onClick={() => setMobileMenuOpen(false)}>
              Features
            </a>
            <a href="#pipeline" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-4 py-3 bg-secondary/20 rounded-xl" onClick={() => setMobileMenuOpen(false)}>
              Pipeline
            </a>
            <a href="#pricing" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-4 py-3 bg-secondary/20 rounded-xl" onClick={() => setMobileMenuOpen(false)}>
              Pricing
            </a>
            <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-border/30">
              <Button variant="outline" asChild className="rounded-xl border-white/10 text-muted-foreground">
                <Link to="/login">Log in</Link>
              </Button>
              <Button variant="default" asChild className="rounded-xl bg-white text-black hover:bg-neutral-200">
                <Link to="/signup">Get Started</Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
