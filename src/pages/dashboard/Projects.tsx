import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ProjectCard, Project } from "@/components/dashboard/ProjectCard";
import { PlusCircle, Film, Search, Filter, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Link, useNavigate } from "react-router-dom";
import { SkeletonCard } from "@/components/ui/skeleton";
import { EmptyState, emptyStates } from "@/components/dashboard/EmptyState";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const mapStatus = (state: string | undefined): Project["status"] => {
  switch (state) {
    case "COMPLETE":
      return "completed";
    case "VIDEO_GENERATION":
    case "POST_PROCESSING":
      return "rendering";
    case "FAILED":
      return "failed";
    case "SCENES_GENERATED":
    case "USER_REVIEW":
    case "VISUAL_IDENTITY_DECISION":
    case "ASSETS_READY":
      return "generating";
    case "CREATED":
    default:
      return "draft";
  }
};

const fetchProjects = async (): Promise<Project[]> => {
  try {
    const response = await api.get('/projects');
    if (!response.data || !Array.isArray(response.data)) {
      console.warn("Projects API did not return an array:", response.data);
      return [];
    }

    return response.data.map((p: any) => ({
      id: p.id,
      title: p.title,
      status: mapStatus(p.state || p.status),
      duration: p.finalVideoUrl ? "Ready" : "In progress",
      createdAt: p.createdAt ? new Date(p.createdAt).toLocaleDateString() : "Unknown",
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
  const [isCreating, setIsCreating] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleCreateProject = async () => {
    setIsCreating(true);
    try {
      const title = `Project ${new Date().toLocaleDateString()}`;
      const response = await api.post('/projects', { title, description: "New project" });
      navigate(`/dashboard/studio/${response.data.id}`);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Failed to create project",
        description: "Please try again.",
      });
      setIsCreating(false);
    }
  };

  useEffect(() => {
    fetchProjects().then((data) => {
      setProjects(data);
      setIsLoading(false);
    });
  }, []);

  const filteredProjects = projects.filter((project) =>
    project.status === "completed" &&
    project.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold">My Projects</h1>
          <p className="text-muted-foreground mt-1">Manage and view your film projects</p>
        </div>
        <Button
          variant="hero"
          onClick={handleCreateProject}
          disabled={isCreating}
          className="w-full sm:w-auto transition-transform hover:scale-105 active:scale-95"
        >
          {isCreating ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <PlusCircle className="h-4 w-4 mr-2" />
          )}
          Create New Film
        </Button>
      </div>

      {/* Create new card */}
      <Card
        onClick={handleCreateProject}
        variant="interactive"
        className="border-dashed border-2 hover-lift card-glow-hover cursor-pointer"
      >
        <div className="focus-ring rounded-xl block h-full disabled:opacity-50" style={{ pointerEvents: isCreating ? 'none' : 'auto' }}>
          <CardContent className="p-6 sm:p-8 flex flex-col items-center justify-center text-center h-full relative">
            {isCreating ? (
              <div className="absolute inset-0 flex items-center justify-center bg-background/50 backdrop-blur-sm rounded-xl">
                <Loader2 className="h-8 w-8 text-primary animate-spin" />
              </div>
            ) : null}
            <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 animate-glow-pulse">
              <Film className="h-7 w-7 sm:h-8 sm:w-8 text-primary" />
            </div>
            <h3 className="font-display font-semibold text-base sm:text-lg mb-2">Create Your First Film</h3>
            <p className="text-muted-foreground text-sm max-w-sm">
              Transform your story into a cinematic video with AI-powered scene generation
            </p>
          </CardContent>
        </div>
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
      {
        isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : filteredProjects.length === 0 ? (
          searchQuery ? (
            <EmptyState
              title="No results found"
              description={`No completed videos match "${searchQuery}".`}
            />
          ) : (
            <EmptyState
              title="Your Video Gallery"
              description="Completed videos will appear here. Create your first film to get started."
              icon={Film}
            />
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
        )
      }
    </div >
  );
}
