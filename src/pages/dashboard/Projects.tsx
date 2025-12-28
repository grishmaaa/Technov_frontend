import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ProjectCard, Project } from "@/components/dashboard/ProjectCard";
import { PlusCircle, Film, Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";

const mockProjects: Project[] = [
  {
    id: "1",
    title: "The Last Sunset",
    status: "completed",
    duration: "1:32",
    createdAt: "Dec 25, 2024",
  },
  {
    id: "2",
    title: "Urban Legends: Episode 1",
    status: "rendering",
    duration: "2:00",
    createdAt: "Dec 27, 2024",
  },
  {
    id: "3",
    title: "Product Launch Trailer",
    status: "scripted",
    duration: "0:45",
    createdAt: "Dec 28, 2024",
  },
  {
    id: "4",
    title: "Morning Routine Vlog",
    status: "completed",
    duration: "1:15",
    createdAt: "Dec 20, 2024",
  },
  {
    id: "5",
    title: "Tech Review: AI in 2025",
    status: "failed",
    duration: "1:00",
    createdAt: "Dec 18, 2024",
  },
];

export default function Projects() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold">My Projects</h1>
          <p className="text-muted-foreground mt-1">Manage and view your film projects</p>
        </div>
        <Button variant="hero" asChild>
          <Link to="/dashboard/create">
            <PlusCircle className="h-4 w-4" />
            Create New Film
          </Link>
        </Button>
      </div>

      {/* Create new card */}
      <Card variant="interactive" className="border-dashed border-2">
        <Link to="/dashboard/create">
          <CardContent className="p-8 flex flex-col items-center justify-center text-center">
            <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
              <Film className="h-8 w-8 text-primary" />
            </div>
            <h3 className="font-display font-semibold text-lg mb-2">Create Your First Film</h3>
            <p className="text-muted-foreground text-sm max-w-sm">
              Transform your story into a cinematic video with AI-powered scene generation
            </p>
          </CardContent>
        </Link>
      </Card>

      {/* Search and filter */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search projects..." className="pl-9" variant="glass" />
        </div>
        <Button variant="outline" size="icon">
          <Filter className="h-4 w-4" />
        </Button>
      </div>

      {/* Projects grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {mockProjects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </div>
  );
}
