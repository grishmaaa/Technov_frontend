import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Sparkles, GripVertical, Trash2, Check, Loader2, Clock, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

type Step = "story" | "scenes" | "rendering";

interface Scene {
  id: string;
  number: number;
  duration: string;
  shotType: string;
  description: string;
}

// API placeholder - scene generation
const generateScenes = async (story: string): Promise<Scene[]> => {
  await new Promise((r) => setTimeout(r, 2000));
  return [
    { id: "1", number: 1, duration: "8s", shotType: "Wide", description: "Establishing shot of the city skyline at dusk, golden hour lighting casting long shadows across the urban landscape." },
    { id: "2", number: 2, duration: "6s", shotType: "Medium", description: "The protagonist walks through a busy street market, crowds parting around them as they move with purpose." },
    { id: "3", number: 3, duration: "10s", shotType: "Close-up", description: "A weathered hand reaches for an old photograph on a cluttered desk, revealing fragments of a forgotten past." },
    { id: "4", number: 4, duration: "12s", shotType: "Tracking", description: "Following the character through winding alleyways, tension building with each turn as shadows grow deeper." },
    { id: "5", number: 5, duration: "8s", shotType: "Wide", description: "Final confrontation in an abandoned warehouse, dust particles floating in shafts of light from broken windows." },
  ];
};

export default function CreateFilm() {
  const [currentStep, setCurrentStep] = useState<Step>("story");
  const [story, setStory] = useState("");
  const [style, setStyle] = useState("cinematic");
  const [duration, setDuration] = useState("90");
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [isGeneratingScenes, setIsGeneratingScenes] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [projectId, setProjectId] = useState<string | null>(null);
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  const wordCount = story.trim().split(/\s+/).filter(Boolean).length;
  const minWords = 10;

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, []);

  const handleGenerateScenes = async () => {
    if (wordCount < minWords) {
      setError(`Please enter at least ${minWords} words to generate scenes.`);
      return;
    }
    setError(null);
    setIsGeneratingScenes(true);
    try {
      const generatedScenes = await generateScenes(story);
      setScenes(generatedScenes);
      setCurrentStep("scenes");
      toast({
        title: "Scenes generated",
        description: `${generatedScenes.length} scenes created from your story.`,
      });
    } catch (e) {
      setError("Failed to generate scenes. Please try again.");
    } finally {
      setIsGeneratingScenes(false);
    }
  };

  const pollJobStatus = async (id: string) => {
    try {
      const response = await api.get(`/projects/${id}/status`);
      const { status, progress } = response.data;

      setRenderProgress(progress || 0);

      if (status === "completed") {
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
        }
        toast({
          title: "Rendering complete!",
          description: "Your film is ready to view.",
        });
        navigate(`/dashboard/video/${id}`);
      } else if (status === "failed") {
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
        }
        toast({
          variant: "destructive",
          title: "Rendering failed",
          description: "There was an error rendering your video.",
        });
        setCurrentStep("scenes");
      }
    } catch (error) {
      console.error("Failed to poll status:", error);
    }
  };

  const handleStartRendering = async () => {
    setCurrentStep("rendering");
    setRenderProgress(0);

    try {
      // 1. Create Project
      const projectRes = await api.post('/projects', {
        title: `Project ${new Date().toLocaleDateString()}`,
        description: story.substring(0, 200) // First 200 chars as description
      });

      const newProjectId = projectRes.data.id;
      setProjectId(newProjectId);

      // 2. Add Scenes
      for (const scene of scenes) {
        await api.post(`/api/projects/${newProjectId}/scenes`, {
          promptText: scene.description,
          duration: parseInt(scene.duration.replace(/\D/g, '')) || 5,
          orderIndex: scene.number - 1
        });
      }

      // 3. Start polling for render status
      setRenderProgress(10); // Initial progress after scenes added
      
      pollingIntervalRef.current = setInterval(() => {
        pollJobStatus(newProjectId);
      }, 3000); // Poll every 3 seconds

      toast({
        title: "Project created!",
        description: "Rendering has started. This may take a few minutes.",
      });

    } catch (error: any) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Creation failed",
        description: error.response?.data?.error || "Failed to save project"
      });
      setCurrentStep("scenes"); // Go back
    }
  };

  const removeScene = (id: string) => {
    setScenes(scenes.filter((s) => s.id !== id));
    toast({
      title: "Scene removed",
      description: "The scene has been removed from your breakdown.",
    });
  };

  const steps = [
    { key: "story", label: "Story Input" },
    { key: "scenes", label: "Scene Breakdown" },
    { key: "rendering", label: "Rendering" },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header with steps */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-display font-bold">Create New Film</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">Transform your story into a cinematic video</p>
        </div>
      </div>

      {/* Step indicator */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 overflow-x-auto pb-2">
        {steps.map((step, index) => {
          const stepIndex = steps.findIndex((s) => s.key === currentStep);
          const isCompleted = index < stepIndex;
          const isCurrent = step.key === currentStep;

          return (
            <div key={step.key} className="flex items-center flex-1 sm:flex-none">
              <div
                className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg transition-all duration-300 flex-1 sm:flex-none ${isCurrent
                  ? "bg-primary text-primary-foreground"
                  : isCompleted
                    ? "bg-success/20 text-success"
                    : "bg-secondary text-muted-foreground"
                  }`}
              >
                <span className={`w-5 h-5 rounded-full border flex items-center justify-center text-xs shrink-0 ${isCurrent ? "border-primary-foreground" : isCompleted ? "border-success" : "border-muted-foreground"
                  }`}>
                  {isCompleted ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    index + 1
                  )}
                </span>
                <span className="text-sm font-medium whitespace-nowrap">{step.label}</span>
              </div>
              {index < 2 && <div className="hidden sm:block w-4 sm:w-8 h-px bg-border mx-2" />}
            </div>
          );
        })}
      </div>

      {/* Step 1: Story Input */}
      {currentStep === "story" && (
        <Card variant="glass" className="animate-scale-in">
          <CardHeader>
            <CardTitle>Your Story</CardTitle>
            <CardDescription>
              Paste your narrative, script, or story. Our AI Director will analyze it and break it into scenes.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="story">Story Content</Label>
                <span className={`text-xs ${wordCount < minWords ? "text-destructive" : "text-muted-foreground"}`}>
                  {wordCount} words {wordCount < minWords && `(min ${minWords})`}
                </span>
              </div>
              <Textarea
                id="story"
                variant="glass"
                placeholder="The sun sets over the ancient city, casting long shadows across cobblestone streets. Our protagonist emerges from the shadows, their silhouette framed against the dying light..."
                className="min-h-[200px] sm:min-h-[300px] resize-none focus-ring transition-all focus:border-primary"
                value={story}
                onChange={(e) => {
                  setStory(e.target.value);
                  setError(null);
                }}
                aria-describedby={error ? "story-error" : undefined}
              />
              {error && (
                <p id="story-error" className="text-sm text-destructive flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {error}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="style">Visual Style</Label>
                <Select value={style} onValueChange={setStyle}>
                  <SelectTrigger id="style" className="focus-ring">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cinematic">Cinematic</SelectItem>
                    <SelectItem value="documentary">Documentary</SelectItem>
                    <SelectItem value="vlog">Vlog</SelectItem>
                    <SelectItem value="trailer">Trailer</SelectItem>
                    <SelectItem value="noir">Film Noir</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="duration">Target Duration</Label>
                <Select value={duration} onValueChange={setDuration}>
                  <SelectTrigger id="duration" className="focus-ring">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="60">60 seconds</SelectItem>
                    <SelectItem value="90">90 seconds</SelectItem>
                    <SelectItem value="120">120 seconds</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                variant="hero"
                size="lg"
                onClick={handleGenerateScenes}
                disabled={wordCount < minWords || isGeneratingScenes}
                className="w-full sm:w-auto transition-transform active:scale-95"
              >
                {isGeneratingScenes ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Analyzing Story...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Generate Scene Breakdown
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Scene Breakdown */}
      {currentStep === "scenes" && (
        <Card variant="glass" className="animate-scale-in">
          <CardHeader>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <CardTitle>Scene Breakdown</CardTitle>
                <CardDescription>
                  Review and edit your scenes before rendering. Drag to reorder, or remove scenes you don't need.
                </CardDescription>
              </div>
              <Badge variant="secondary" className="shrink-0">
                {scenes.length} scenes • ~{scenes.reduce((acc, s) => acc + parseInt(s.duration), 0)}s total
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {scenes.map((scene, index) => (
              <div
                key={scene.id}
                className="flex items-start gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg bg-secondary/30 border border-border group hover:border-primary/30 transition-all duration-200 animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="cursor-grab opacity-50 group-hover:opacity-100 transition-opacity hidden sm:block">
                  <GripVertical className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="flex-1 space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline">Scene {index + 1}</Badge>
                    <Badge variant="secondary">{scene.shotType}</Badge>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {scene.duration}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{scene.description}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive shrink-0 focus-ring"
                  onClick={() => removeScene(scene.id)}
                  aria-label={`Remove scene ${index + 1}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between pt-4 border-t border-border gap-3">
              <Button variant="ghost" onClick={() => setCurrentStep("story")} className="focus-ring">
                <ArrowLeft className="h-4 w-4" />
                Back to Story
              </Button>
              <Button
                variant="hero"
                size="lg"
                onClick={handleStartRendering}
                disabled={scenes.length === 0}
                className="transition-transform active:scale-95"
              >
                <Sparkles className="h-4 w-4" />
                Approve & Generate
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Rendering */}
      {currentStep === "rendering" && (
        <Card variant="glass" className="animate-scale-in">
          <CardHeader className="text-center">
            <CardTitle>Rendering Your Film</CardTitle>
            <CardDescription>
              This may take several minutes. Quality takes time — sit back and let the AI Director work its magic.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* Overall progress */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Overall Progress</span>
                <span className="text-primary font-medium">{renderProgress}%</span>
              </div>
              <Progress value={renderProgress} indicatorColor="gradient" className="h-3" />
            </div>

            {/* Scene progress */}
            <div className="space-y-3">
              {scenes.map((scene, index) => {
                const sceneProgress = Math.min(100, Math.max(0, (renderProgress - index * 20) * 5));
                const status = sceneProgress >= 100 ? "done" : sceneProgress > 0 ? "rendering" : "queued";

                return (
                  <div
                    key={scene.id}
                    className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 p-3 rounded-lg bg-secondary/30 transition-colors"
                  >
                    <div className="w-full sm:w-20 text-sm font-medium">Scene {index + 1}</div>
                    <div className="flex-1 w-full">
                      <Progress
                        value={sceneProgress}
                        progressSize="sm"
                        indicatorColor={status === "done" ? "success" : "default"}
                      />
                    </div>
                    <Badge
                      variant={status === "done" ? "completed" : status === "rendering" ? "rendering" : "queued"}
                      className="shrink-0"
                    >
                      {status === "done" ? "Done" : status === "rendering" ? "Rendering..." : "Queued"}
                    </Badge>
                  </div>
                );
              })}
            </div>

            <div className="text-center text-sm text-muted-foreground">
              Estimated time remaining: ~{Math.max(1, Math.ceil((100 - renderProgress) / 10))} minutes
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
