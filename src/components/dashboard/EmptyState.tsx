import { Film, FolderOpen, CreditCard, BarChart3, LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon: Icon = FolderOpen,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center animate-fade-in">
      <div className="h-20 w-20 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 animate-float">
        <Icon className="h-10 w-10 text-primary" />
      </div>
      <h3 className="font-display font-semibold text-xl mb-2">{title}</h3>
      <p className="text-muted-foreground max-w-sm mb-6">{description}</p>
      {actionLabel && (actionHref || onAction) && (
        actionHref ? (
          <Button variant="hero" asChild>
            <Link to={actionHref}>{actionLabel}</Link>
          </Button>
        ) : (
          <Button variant="hero" onClick={onAction}>
            {actionLabel}
          </Button>
        )
      )}
    </div>
  );
}

export const emptyStates = {
  projects: {
    icon: Film,
    title: "No projects yet",
    description: "Create your first film to get started with AI-powered video generation.",
    actionLabel: "Create New Film",
    actionHref: "/dashboard/create",
  },
  credits: {
    icon: BarChart3,
    title: "No usage history",
    description: "Your credit usage will appear here after you generate your first video.",
  },
  subscription: {
    icon: CreditCard,
    title: "No active subscription",
    description: "Subscribe to a plan to start creating amazing AI-generated films.",
    actionLabel: "View Plans",
    actionHref: "/dashboard/subscription",
  },
};
