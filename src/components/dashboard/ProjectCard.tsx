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

export interface Project {
  id: string;
  title: string;
  status: "scripted" | "rendering" | "completed" | "failed";
  duration: string;
  createdAt: string;
  thumbnail?: string;
}

interface ProjectCardProps {
  project: Project;
}

const statusConfig = {
  scripted: { label: "Scripted", variant: "queued" as const },
  rendering: { label: "Rendering", variant: "rendering" as const },
  completed: { label: "Completed", variant: "completed" as const },
  failed: { label: "Failed", variant: "failed" as const },
};

export function ProjectCard({ project }: ProjectCardProps) {
  const status = statusConfig[project.status];

  return (
    <Card variant="interactive" className="overflow-hidden group">
      {/* Thumbnail */}
      <div className="relative aspect-video bg-muted overflow-hidden">
        {project.thumbnail ? (
          <img src={project.thumbnail} alt={project.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-muted to-secondary flex items-center justify-center">
            <Play className="h-8 w-8 text-muted-foreground/50" />
          </div>
        )}
        {project.status === "completed" && (
          <div className="absolute inset-0 bg-background/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <Button size="sm" variant="secondary" asChild>
              <Link to={`/dashboard/video/${project.id}`}>
                <Play className="h-4 w-4 mr-1" />
                View
              </Link>
            </Button>
            <Button size="sm" variant="outline">
              <Download className="h-4 w-4" />
            </Button>
          </div>
        )}
        <Badge variant={status.variant} className="absolute top-2 right-2">
          {status.label}
        </Badge>
      </div>

      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold truncate">{project.title}</h3>
            <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {project.duration}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {project.createdAt}
              </span>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>
                <Play className="h-4 w-4 mr-2" />
                View
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Edit className="h-4 w-4 mr-2" />
                Re-edit
              </DropdownMenuItem>
              <DropdownMenuItem>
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
