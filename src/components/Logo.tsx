import { Clapperboard } from "lucide-react";
import { Link } from "react-router-dom";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
}

export function Logo({ size = "md", showText = true }: LogoProps) {
  const iconSizes = {
    sm: "h-5 w-5",
    md: "h-6 w-6",
    lg: "h-8 w-8",
  };

  const textSizes = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-2xl",
  };

  return (
    <Link to="/" className="flex items-center gap-2 group">
      <div className="relative">
        <Clapperboard className={`${iconSizes[size]} text-primary transition-transform duration-300 group-hover:scale-110`} />
        <div className="absolute inset-0 bg-primary/20 blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>
      {showText && (
        <span className={`font-display font-bold ${textSizes[size]} tracking-tight`}>
          TechNov<span className="text-primary">AI</span>
        </span>
      )}
    </Link>
  );
}
