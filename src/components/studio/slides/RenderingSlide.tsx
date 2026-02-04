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

// Progress ring component
function ProgressRing({ percent, size = 200, strokeWidth = 8 }: { percent: number; size?: number; strokeWidth?: number }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <svg width={size} height={size} className="progress-ring">
      {/* Background circle */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="hsl(var(--muted))"
        strokeWidth={strokeWidth}
      />
      {/* Progress circle with gradient */}
      <defs>
        <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="hsl(280 85% 65%)" />
          <stop offset="100%" stopColor="hsl(320 85% 60%)" />
        </linearGradient>
      </defs>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="url(#progressGradient)"
        strokeWidth={strokeWidth}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        className="progress-ring-circle"
      />
    </svg>
  );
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
      <div className="h-full flex flex-col items-center justify-center text-center px-4">
        {/* Floating Icon */}
        <div className="relative mb-10">
          <div className="w-36 h-36 rounded-3xl glass-card flex items-center justify-center animate-float">
            <Clapperboard className="h-16 w-16 text-primary" />
          </div>
          {/* Glow effect */}
          <div className="absolute inset-0 rounded-3xl bg-primary/20 blur-2xl -z-10 animate-pulse-slow" />
          <div className="absolute -top-3 -right-3 w-6 h-6 rounded-full bg-gradient-to-br from-primary to-accent animate-pulse-slow" />
        </div>

        <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">
          <span className="text-gradient">Ready</span>
          <span className="text-foreground/80"> to Render</span>
        </h2>
        <p className="text-muted-foreground max-w-md text-lg leading-relaxed">
          Once you approve the scenes and characters, the AI will begin manufacturing your film.
        </p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col items-center justify-center">
      {/* Main Progress Ring */}
      <div className="relative mb-10">
        <ProgressRing percent={progress.percent} size={200} strokeWidth={10} />
        
        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {isComplete ? (
            <CheckCircle2 className="h-16 w-16 text-success animate-scale-in" />
          ) : (
            <>
              <span className="text-5xl font-display font-bold text-gradient">
                {progress.percent}
              </span>
              <span className="text-sm text-muted-foreground">percent</span>
            </>
          )}
        </div>

        {/* Glow effect */}
        {!isComplete && (
          <div className="absolute inset-0 rounded-full bg-primary/10 blur-2xl -z-10 animate-pulse-slow" />
        )}
      </div>

      {/* Status Text */}
      <h2 className={cn(
        "text-2xl md:text-3xl font-display font-bold mb-2 text-center",
        isComplete && "text-gradient"
      )}>
        {isComplete ? "Masterpiece Complete!" : "Manufacturing Your Vision"}
      </h2>
      <p className="text-muted-foreground mb-10 text-center max-w-md">
        {isComplete
          ? "Your cinematic creation is ready to view"
          : `Scene ${progress.currentScene} of ${progress.totalScenes} • ${progress.status}`}
      </p>

      {/* Stage Indicators */}
      <div className="flex items-center gap-4 md:gap-8">
        {stages.map((stage, index) => {
          const Icon = stage.icon;
          const isActive = !stage.complete && progress.percent > (index * 25);
          return (
            <div
              key={stage.name}
              className="flex flex-col items-center gap-2"
            >
              <div className={cn(
                "w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 glass-card",
                stage.complete && "bg-success/20 border-success/30 scale-110",
                isActive && "glow-subtle"
              )}>
                {stage.complete ? (
                  <CheckCircle2 className="h-6 w-6 text-success" />
                ) : isActive ? (
                  <Loader2 className="h-6 w-6 text-primary animate-spin" />
                ) : (
                  <Icon className="h-6 w-6 text-muted-foreground" />
                )}
              </div>
              <span className={cn(
                "text-xs font-medium",
                stage.complete ? "text-success" : isActive ? "text-primary" : "text-muted-foreground"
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
              <div key={clip.sceneId} className="aspect-video rounded-xl overflow-hidden glass-card">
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
