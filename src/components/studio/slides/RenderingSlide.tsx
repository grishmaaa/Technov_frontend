import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Clapperboard, Loader2, CheckCircle2, Play } from "lucide-react";
import { cn } from "@/lib/utils";

export interface RenderProgress {
  currentScene: number;
  totalScenes: number;
  percent: number;
  status: string;
  previewClips: { sceneId: string; url: string }[];
}

interface RenderingSlideProps {
  progress: RenderProgress;
  isActive: boolean;
}

export function RenderingSlide({ progress, isActive }: RenderingSlideProps) {
  const isComplete = progress.percent >= 100;
  const stages = [
    { name: "Scene Generation", complete: progress.percent > 30 },
    { name: "Visual Effects", complete: progress.percent > 60 },
    { name: "Audio Mixing", complete: progress.percent > 80 },
    { name: "Final Assembly", complete: progress.percent >= 100 },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-4">
          {isComplete ? (
            <CheckCircle2 className="h-10 w-10 text-success animate-scale-in" />
          ) : (
            <Clapperboard className="h-10 w-10 text-primary animate-pulse-slow" />
          )}
        </div>
        <h3 className="text-xl font-display font-bold">
          {isComplete ? "Rendering Complete!" : "Manufacturing Your Film"}
        </h3>
        <p className="text-sm text-muted-foreground mt-2">
          {isComplete
            ? "Your cinematic masterpiece is ready"
            : `Processing scene ${progress.currentScene} of ${progress.totalScenes}`}
        </p>
      </div>

      {/* Main Progress */}
      <Card className="bg-card/50 border-border">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium">Overall Progress</span>
            <span className="text-sm font-bold text-primary">{progress.percent}%</span>
          </div>
          <Progress value={progress.percent} className="h-3" />
          <p className="text-xs text-muted-foreground mt-2 text-center">
            {progress.status}
          </p>
        </CardContent>
      </Card>

      {/* Stage Indicators */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {stages.map((stage, index) => (
          <Card
            key={stage.name}
            className={cn(
              "transition-all duration-300",
              stage.complete
                ? "bg-success/10 border-success/30"
                : "bg-card/30 border-border"
            )}
          >
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center mb-2">
                {stage.complete ? (
                  <CheckCircle2 className="h-5 w-5 text-success" />
                ) : (
                  <Loader2 className="h-5 w-5 text-muted-foreground animate-spin" />
                )}
              </div>
              <p className="text-xs font-medium">{stage.name}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Preview Clips */}
      {progress.previewClips.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-medium flex items-center gap-2">
            <Play className="h-4 w-4 text-primary" />
            Preview Clips
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {progress.previewClips.map((clip) => (
              <Card key={clip.sceneId} className="overflow-hidden">
                <video
                  src={clip.url}
                  className="w-full aspect-video object-cover"
                  muted
                  autoPlay
                  loop
                  playsInline
                />
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
