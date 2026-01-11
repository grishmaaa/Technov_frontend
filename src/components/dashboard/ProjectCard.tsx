import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Play, Download, Edit, MoreHorizontal, Clock, Calendar } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

export interface Project {
  id: string;
  title: string;
  status: "draft" | "scripted" | "rendering" | "completed" | "failed" | "generating";
  duration: string;
  createdAt: string;
  thumbnail?: string;
  finalVideoUrl?: string;
}

interface ProjectCardProps {
  project: Project;
}

const statusConfig = {
  draft: { label: "Draft", variant: "queued" as const },
  scripted: { label: "Scripted", variant: "queued" as const },
  rendering: { label: "Rendering", variant: "rendering" as const },
  generating: { label: "Generating", variant: "rendering" as const },
  completed: { label: "Completed", variant: "completed" as const },
  failed: { label: "Failed", variant: "failed" as const },
};

export function ProjectCard({ project }: ProjectCardProps) {
  const status = statusConfig[project.status] ?? { label: "In Progress", variant: "rendering" as const };
  const { toast } = useToast();

  const handleDownload = async () => {
    if (!project.finalVideoUrl) {
      toast({
        variant: "destructive",
        title: "Download unavailable",
        description: "No video file available for this project.",
      });
      return;
    }

    try {
      // Create a temporary anchor element to trigger download
      const link = document.createElement('a');
      link.href = project.finalVideoUrl;
      link.download = `${project.title.replace(/[^a-z0-9]/gi, '_')}.mp4`;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast({
        title: "Download started",
        description: "Your video is being downloaded.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Download failed",
        description: "Failed to download the video. Please try again.",
      });
    }
  };

  return (
    <Card variant="interactive" className="overflow-hidden group hover-lift card-glow-hover">
      {/* Thumbnail */}
      <div className="relative aspect-video bg-muted overflow-hidden">
        {project.thumbnail ? (
          <img
            src={project.thumbnail}
            alt={project.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-muted to-secondary flex items-center justify-center transition-all duration-300 group-hover:from-muted/80 group-hover:to-secondary/80">
            <Play className="h-8 w-8 text-muted-foreground/50 transition-transform group-hover:scale-110" />
          </div>
        )}
        {project.status === "completed" && (
          <div className="absolute inset-0 bg-background/60 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              asChild
              className="transition-transform hover:scale-105"
            >
              <Link to={`/dashboard/video/${project.id}`}>
                <Play className="h-4 w-4 mr-1" />
                View
              </Link>
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="transition-transform hover:scale-105"
              aria-label="Download video"
              onClick={handleDownload}
            >
              <Download className="h-4 w-4" />
            </Button>
          </div>
        )}
        {project.status === "rendering" && (
          <div className="absolute inset-0 bg-background/40 flex items-center justify-center">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-background/80 backdrop-blur-sm">
              <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              <span className="text-xs font-medium">Rendering...</span>
            </div>
          </div>
        )}
        <Badge variant={status.variant} className="absolute top-2 right-2">
          {status.label}
        </Badge>
      </div>

      <CardContent className="p-3 sm:p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm sm:text-base truncate">
              {project.title}
            </h3>
            <div className="flex items-center gap-3 sm:gap-4 mt-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {project.duration}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                <span className="hidden sm:inline">{project.createdAt}</span>
                <span className="sm:hidden">{project.createdAt.split(",")[0]}</span>
              </span>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 focus-ring shrink-0"
                aria-label="More options"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild className="cursor-pointer">
                <Link to={`/dashboard/video/${project.id}`}>
                  <Play className="h-4 w-4 mr-2" />
                  View
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="cursor-pointer">
                <Link to={`/dashboard/video/${project.id}`}>
                  <Edit className="h-4 w-4 mr-2" />
                  Re-edit
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem 
                className="cursor-pointer"
                onClick={handleDownload}
                disabled={!project.finalVideoUrl}
              >
                <Download className="h-4 w-4 mr-2" />
                Download
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardContent>
    </Card>
  );
}
