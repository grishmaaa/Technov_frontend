import { useState } from "react";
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
import { ArrowLeft, ArrowRight, Sparkles, GripVertical, Trash2, Check, Loader2, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";

type Step = "story" | "scenes" | "rendering";

interface Scene {
  id: string;
  number: number;
  duration: string;
  shotType: string;
  description: string;
}

const mockScenes: Scene[] = [
  { id: "1", number: 1, duration: "8s", shotType: "Wide", description: "Establishing shot of the city skyline at dusk, golden hour lighting casting long shadows across the urban landscape." },
  { id: "2", number: 2, duration: "6s", shotType: "Medium", description: "The protagonist walks through a busy street market, crowds parting around them as they move with purpose." },
  { id: "3", number: 3, duration: "10s", shotType: "Close-up", description: "A weathered hand reaches for an old photograph on a cluttered desk, revealing fragments of a forgotten past." },
  { id: "4", number: 4, duration: "12s", shotType: "Tracking", description: "Following the character through winding alleyways, tension building with each turn as shadows grow deeper." },
  { id: "5", number: 5, duration: "8s", shotType: "Wide", description: "Final confrontation in an abandoned warehouse, dust particles floating in shafts of light from broken windows." },
];

export default function CreateFilm() {
  const [currentStep, setCurrentStep] = useState<Step>("story");
  const [story, setStory] = useState("");
  const [style, setStyle] = useState("cinematic");
  const [duration, setDuration] = useState("90");
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [isGeneratingScenes, setIsGeneratingScenes] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);
  const navigate = useNavigate();

  const wordCount = story.trim().split(/\s+/).filter(Boolean).length;

  const handleGenerateScenes = async () => {
    setIsGeneratingScenes(true);
    await new Promise((r) => setTimeout(r, 2000));
    setScenes(mockScenes);
    setIsGeneratingScenes(false);
    setCurrentStep("scenes");
  };

  const handleStartRendering = async () => {
    setCurrentStep("rendering");
    // Simulate rendering progress
    for (let i = 0; i <= 100; i += 5) {
      await new Promise((r) => setTimeout(r, 300));
      setRenderProgress(i);
    }
    navigate("/dashboard/video/new");
  };

  const removeScene = (id: string) => {
    setScenes(scenes.filter((s) => s.id !== id));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header with steps */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold">Create New Film</h1>
          <p className="text-muted-foreground mt-1">Transform your story into a cinematic video</p>
        </div>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2">
        {[
          { key: "story", label: "Story Input" },
          { key: "scenes", label: "Scene Breakdown" },
          { key: "rendering", label: "Rendering" },
        ].map((step, index) => (
          <div key={step.key} className="flex items-center">
            <div
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                currentStep === step.key
                  ? "bg-primary text-primary-foreground"
                  : scenes.length > 0 && index < ["story", "scenes", "rendering"].indexOf(currentStep)
                  ? "bg-success/20 text-success"
                  : "bg-secondary text-muted-foreground"
              }`}
            >
              <span className="w-5 h-5 rounded-full border flex items-center justify-center text-xs">
                {scenes.length > 0 && index < ["story", "scenes", "rendering"].indexOf(currentStep) ? (
                  <Check className="h-3 w-3" />
                ) : (
                  index + 1
                )}
              </span>
              <span className="text-sm font-medium">{step.label}</span>
            </div>
            {index < 2 && <div className="w-8 h-px bg-border mx-2" />}
          </div>
        ))}
      </div>

      {/* Step 1: Story Input */}
      {currentStep === "story" && (
        <Card variant="glass">
          <CardHeader>
            <CardTitle>Your Story</CardTitle>
            <CardDescription>
              Paste your narrative, script, or story. Our AI Director will analyze it and break it into scenes.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Story Content</Label>
                <span className="text-xs text-muted-foreground">{wordCount} words</span>
              </div>
              <Textarea
                variant="glass"
                placeholder="The sun sets over the ancient city, casting long shadows across cobblestone streets. Our protagonist emerges from the shadows, their silhouette framed against the dying light..."
                className="min-h-[300px] resize-none"
                value={story}
                onChange={(e) => setStory(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Visual Style</Label>
                <Select value={style} onValueChange={setStyle}>
                  <SelectTrigger>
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
                <Label>Target Duration</Label>
                <Select value={duration} onValueChange={setDuration}>
                  <SelectTrigger>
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
                disabled={wordCount < 10 || isGeneratingScenes}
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
        <Card variant="glass">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Scene Breakdown</CardTitle>
                <CardDescription>
                  Review and edit your scenes before rendering. Drag to reorder, or remove scenes you don't need.
                </CardDescription>
              </div>
              <Badge variant="secondary">{scenes.length} scenes • ~{scenes.reduce((acc, s) => acc + parseInt(s.duration), 0)}s total</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {scenes.map((scene, index) => (
              <div
                key={scene.id}
                className="flex items-start gap-4 p-4 rounded-lg bg-secondary/30 border border-border group hover:border-primary/30 transition-colors"
              >
                <div className="cursor-grab opacity-50 group-hover:opacity-100 transition-opacity">
                  <GripVertical className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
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
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive"
                  onClick={() => removeScene(scene.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}

            <div className="flex items-center justify-between pt-4 border-t border-border">
              <Button variant="ghost" onClick={() => setCurrentStep("story")}>
                <ArrowLeft className="h-4 w-4" />
                Back to Story
              </Button>
              <Button variant="hero" size="lg" onClick={handleStartRendering}>
                <Sparkles className="h-4 w-4" />
                Approve & Generate
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Rendering */}
      {currentStep === "rendering" && (
        <Card variant="glass">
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
                  <div key={scene.id} className="flex items-center gap-4 p-3 rounded-lg bg-secondary/30">
                    <div className="w-20 text-sm font-medium">Scene {index + 1}</div>
                    <div className="flex-1">
                      <Progress value={sceneProgress} progressSize="sm" indicatorColor={status === "done" ? "success" : "default"} />
                    </div>
                    <Badge variant={status === "done" ? "completed" : status === "rendering" ? "rendering" : "queued"}>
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
