import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Clapperboard, Loader2, CheckCircle2, Play, Sparkles, Cpu, Music, Film } from "lucide-react";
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
    { name: "Scene Gen", icon: Film, complete: progress.percent > 30 },
    { name: "VFX", icon: Sparkles, complete: progress.percent > 60 },
    { name: "Audio", icon: Music, complete: progress.percent > 80 },
    { name: "Assembly", icon: Cpu, complete: progress.percent >= 100 },
  ];

  if (progress.percent === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center">
        {/* Floating Icon */}
        <div className="relative mb-8">
          <div className="w-32 h-32 rounded-3xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center animate-float">
            <Clapperboard className="h-16 w-16 text-primary/60" />
          </div>
          <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-primary/30 animate-pulse-slow" />
        </div>

        <h2 className="text-3xl md:text-4xl font-display font-bold mb-4 bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">
          Ready to Render
        </h2>
        <p className="text-muted-foreground max-w-md text-lg leading-relaxed">
          Once you approve the scenes and characters, the AI will begin manufacturing your film.
        </p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col items-center justify-center">
      {/* Main Progress Circle */}
      <div className="relative mb-10">
        <div className={cn(
          "w-48 h-48 rounded-full flex items-center justify-center",
          "bg-gradient-to-br from-primary/10 to-accent/10",
          "border-4 border-primary/20",
          isComplete && "animate-glow-pulse"
        )}>
          {/* Inner Circle */}
          <div className="w-36 h-36 rounded-full bg-card/80 backdrop-blur-sm flex flex-col items-center justify-center">
            {isComplete ? (
              <CheckCircle2 className="h-16 w-16 text-success animate-scale-in" />
            ) : (
              <>
                <span className="text-5xl font-display font-bold text-primary">
                  {progress.percent}
                </span>
                <span className="text-sm text-muted-foreground">percent</span>
              </>
            )}
          </div>
        </div>

        {/* Orbiting Dots */}
        {!isComplete && (
          <>
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-primary animate-pulse" />
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-3 h-3 rounded-full bg-accent/50 animate-pulse" style={{ animationDelay: "0.5s" }} />
          </>
        )}
      </div>

      {/* Status Text */}
      <h2 className={cn(
        "text-2xl md:text-3xl font-display font-bold mb-2 text-center",
        isComplete && "bg-gradient-to-r from-success to-primary bg-clip-text text-transparent"
      )}>
        {isComplete ? "Masterpiece Complete!" : "Manufacturing Your Vision"}
      </h2>
      <p className="text-muted-foreground mb-10 text-center">
        {isComplete
          ? "Your cinematic creation is ready to view"
          : `Scene ${progress.currentScene} of ${progress.totalScenes} • ${progress.status}`}
      </p>

      {/* Stage Indicators */}
      <div className="flex items-center gap-6">
        {stages.map((stage, index) => {
          const Icon = stage.icon;
          return (
            <div
              key={stage.name}
              className={cn(
                "flex flex-col items-center gap-2 transition-all duration-500",
                isActive && "animate-fade-in"
              )}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className={cn(
                "w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500",
                stage.complete
                  ? "bg-success/20 text-success scale-110"
                  : "bg-muted/30 text-muted-foreground"
              )}>
                {stage.complete ? (
                  <CheckCircle2 className="h-6 w-6" />
                ) : progress.percent > (index * 25) ? (
                  <Loader2 className="h-6 w-6 animate-spin" />
                ) : (
                  <Icon className="h-6 w-6" />
                )}
              </div>
              <span className={cn(
                "text-xs font-medium",
                stage.complete ? "text-success" : "text-muted-foreground"
              )}>
                {stage.name}
              </span>
            </div>
          );
        })}
      </div>

      {/* Preview Clips */}
      {progress.previewClips.length > 0 && (
        <div className="mt-10 w-full max-w-2xl">
          <h4 className="text-sm font-medium mb-4 flex items-center gap-2 justify-center">
            <Play className="h-4 w-4 text-primary" />
            Live Previews
          </h4>
          <div className="grid grid-cols-3 gap-3">
            {progress.previewClips.slice(0, 3).map((clip) => (
              <div key={clip.sceneId} className="aspect-video rounded-xl overflow-hidden bg-muted/30">
                <video
                  src={clip.url}
                  className="w-full h-full object-cover"
                  muted
                  autoPlay
                  loop
                  playsInline
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
