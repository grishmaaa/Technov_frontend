import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ProjectCard, Project } from "@/components/dashboard/ProjectCard";
import { PlusCircle, Film, Search, Filter, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { SkeletonCard } from "@/components/ui/skeleton";
import { EmptyState, emptyStates } from "@/components/dashboard/EmptyState";
import { api } from "@/lib/api";

// Mock mode for UI preview - set to false when backend is ready
const USE_MOCK_DATA = true;

const MOCK_PROJECTS: Project[] = [
  {
    id: "1",
    title: "Summer Adventure",
    status: "completed",
    duration: "2:30",
    createdAt: "Jan 1, 2026",
    thumbnail: undefined,
    finalVideoUrl: undefined
  },
  {
    id: "2", 
    title: "City Nights",
    status: "rendering",
    duration: "Draft",
    createdAt: "Jan 3, 2026",
    thumbnail: undefined,
    finalVideoUrl: undefined
  },
  {
    id: "3",
    title: "Ocean Dreams",
    status: "draft",
    duration: "Draft", 
    createdAt: "Jan 4, 2026",
    thumbnail: undefined,
    finalVideoUrl: undefined
  }
];

const fetchProjects = async (): Promise<Project[]> => {
  // Return mock data for UI preview
  if (USE_MOCK_DATA) {
    return MOCK_PROJECTS;
  }

  try {
    const response = await api.get('/projects');
    
    // Ensure response.data is an array before mapping
    if (!response.data || !Array.isArray(response.data)) {
      return [];
    }

    // Map backend response to frontend Project type
    return response.data.map((p: any) => ({
      id: p.id,
      title: p.title,
      status: p.status,
      duration: p.finalVideoUrl ? "N/A" : "Draft",
      createdAt: new Date(p.createdAt).toLocaleDateString(),
      thumbnail: p.finalVideoUrl || undefined,
      finalVideoUrl: p.finalVideoUrl || undefined
    }));
  } catch (error) {
    console.error("Failed to fetch projects:", error);
    return [];
  }
};

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchProjects().then((data) => {
      setProjects(data);
      setIsLoading(false);
    });
  }, []);

  const filteredProjects = projects.filter((project) =>
    project.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header & Greeting */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold">
            {new Date().getHours() < 12 ? "Good morning" : new Date().getHours() < 18 ? "Good afternoon" : "Good evening"}, Producer.
          </h1>
          <p className="text-muted-foreground mt-1">Ready to create your next blockbuster?</p>
        </div>
        <Button variant="hero" asChild className="w-full sm:w-auto transition-transform hover:scale-105 active:scale-95">
          <Link to="/dashboard/create">
            <PlusCircle className="h-4 w-4" />
            Create New Film
          </Link>
        </Button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card variant="glass" className="p-4 flex items-center gap-4">
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
            <Film className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Total Productions</p>
            <p className="text-lg font-bold">{projects.length}</p>
          </div>
        </Card>
        <Card variant="glass" className="p-4 flex items-center gap-4">
          <div className="h-10 w-10 rounded-full bg-warning/10 flex items-center justify-center">
            <Loader2 className="h-5 w-5 text-warning" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">In Production</p>
            <p className="text-lg font-bold">{projects.filter(p => p.status === 'generating').length}</p>
          </div>
        </Card>
        <Card variant="glass" className="p-4 flex items-center gap-4">
          <div className="h-10 w-10 rounded-full bg-success/10 flex items-center justify-center">
            <Search className="h-5 w-5 text-success" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Completed</p>
            <p className="text-lg font-bold">{projects.filter(p => p.status === 'completed').length}</p>
          </div>
        </Card>
      </div>


      {/* Create new card */}
      <Card variant="interactive" className="border-dashed border-2 hover-lift card-glow-hover">
        <Link to="/dashboard/create" className="focus-ring rounded-xl block">
          <CardContent className="p-6 sm:p-8 flex flex-col items-center justify-center text-center">
            <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 animate-glow-pulse">
              <Film className="h-7 w-7 sm:h-8 sm:w-8 text-primary" />
            </div>
            <h3 className="font-display font-semibold text-base sm:text-lg mb-2">Create Your First Film</h3>
            <p className="text-muted-foreground text-sm max-w-sm">
              Transform your story into a cinematic video with AI-powered scene generation
            </p>
          </CardContent>
        </Link>
      </Card>

      {/* Search and filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
        <div className="relative flex-1 max-w-full sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search projects..."
            className="pl-9 focus-ring"
            variant="glass"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search projects"
          />
        </div>
        <Button variant="outline" size="icon" className="w-10 h-10 shrink-0 self-end sm:self-auto focus-ring">
          <Filter className="h-4 w-4" />
          <span className="sr-only">Filter projects</span>
        </Button>
      </div>

      {/* Projects grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : filteredProjects.length === 0 ? (
        searchQuery ? (
          <EmptyState
            title="No results found"
            description={`No projects match "${searchQuery}". Try a different search term.`}
          />
        ) : (
          <EmptyState {...emptyStates.projects} />
        )
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {filteredProjects.map((project, index) => (
            <div
              key={project.id}
              className="animate-fade-in opacity-0"
              style={{ animationDelay: `${index * 0.1}s`, animationFillMode: "forwards" }}
            >
              <ProjectCard project={project} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
