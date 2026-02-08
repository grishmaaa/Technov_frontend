import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";
import { Menu, X, Sparkles, Film, User, DraftingCompass, Image } from "lucide-react";
import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuTrigger,
  NavigationMenuContent,
} from "@/components/ui/navigation-menu";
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
      "Not satisfied? Regenerate images instantly, upload your custom character in 9:16 format, or keep the AI-generated original.",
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
          "group block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none",
          "transition-all duration-200 ease-out",
          "hover:bg-accent hover:text-accent-foreground hover:scale-[1.02] hover:shadow-md",
          "focus:bg-accent focus:text-accent-foreground",
          "cursor-pointer",
          className
        )}
      >
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-primary transition-transform duration-200 group-hover:scale-110" />
          <div className="text-sm font-medium leading-none">{title}</div>
        </div>
        <p className="text-sm leading-snug text-muted-foreground mt-2 transition-colors duration-200 group-hover:text-muted-foreground/80">
          {children}
        </p>
      </div>
    </li>
  );
};

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <div className="absolute inset-0 bg-background/80 backdrop-blur-xl border-b border-border/50" />
      <nav className="container relative px-4 h-16 flex items-center justify-between">
        <Logo />

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-8">
          <NavigationMenu>
            <NavigationMenuList>
              <NavigationMenuItem>
                <NavigationMenuTrigger className="bg-transparent text-sm text-muted-foreground hover:text-foreground data-[state=open]:text-foreground">
                  Features
                </NavigationMenuTrigger>
                <NavigationMenuContent className="absolute left-1/2 -translate-x-1/2">
                  <ul className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px] bg-popover border border-border rounded-md shadow-lg">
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
                </NavigationMenuContent>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
          <a
            href="#pricing"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Pricing
          </a>
        </div>

        <div className="hidden md:flex items-center gap-4">
          <Button variant="ghost" asChild>
            <Link to="/login">Log in</Link>
          </Button>
          <Button variant="default" asChild>
            <Link to="/signup">Get Started</Link>
          </Button>
        </div>

        {/* Mobile menu button */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X /> : <Menu />}
        </Button>
      </nav>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-16 left-0 right-0 bg-background border-b border-border p-4 animate-fade-in">
          <div className="flex flex-col gap-4">
            <a
              href="#features"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors py-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              Features
            </a>
            <a
              href="#pricing"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors py-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              Pricing
            </a>
            <div className="flex flex-col gap-2 pt-4 border-t border-border">
              <Button variant="ghost" asChild className="w-full justify-center">
                <Link to="/login">Log in</Link>
              </Button>
              <Button variant="default" asChild className="w-full justify-center">
                <Link to="/signup">Get Started</Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
