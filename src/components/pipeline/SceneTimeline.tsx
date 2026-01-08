import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ShotCard } from "./ShotCard";
import { Scene } from "@/types/pipeline";
import { 
  Clock, 
  ChevronRight, 
  CheckCircle2, 
  Loader2, 
  AlertCircle,
  Film,
  Play
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface SceneTimelineProps {
  scenes: Scene[];
  onRetryShot?: (sceneId: string, shotId: string) => void;
}

function getSceneProgress(scene: Scene): number {
  if (scene.status === 'completed') return 100;
  if (scene.status === 'pending') return 0;
  
  const totalShots = scene.shots.length || 1;
  const completedShots = scene.shots.filter(s => s.status === 'completed').length;
  const inProgressShots = scene.shots.filter(s => s.status === 'generating' || s.status === 'selecting').length;
  
  return Math.round(((completedShots + (inProgressShots * 0.5)) / totalShots) * 100);
}

function SceneCard({ scene, index, onRetryShot }: { 
  scene: Scene; 
  index: number;
  onRetryShot?: (shotId: string) => void;
}) {
  const [isExpanded, setIsExpanded] = useState(
    scene.status === 'processing' || scene.status === 'failed'
  );
  const progress = getSceneProgress(scene);

  const statusIcon = {
    completed: <CheckCircle2 className="h-5 w-5 text-success" />,
    processing: <Loader2 className="h-5 w-5 text-primary animate-spin" />,
    failed: <AlertCircle className="h-5 w-5 text-destructive" />,
    pending: <div className="h-5 w-5 rounded-full border-2 border-dashed border-muted-foreground/30" />
  };

  return (
    <div className={cn(
      "relative border rounded-xl overflow-hidden transition-all duration-300",
      scene.status === 'failed' ? "border-destructive/50 bg-destructive/5" :
      scene.status === 'processing' ? "border-primary/50 bg-primary/5" :
      scene.status === 'completed' ? "border-success/30 bg-success/5" :
      "border-border/50 bg-card/30"
    )}>
      {/* Scene header */}
      <div 
        className="flex items-start gap-4 p-4 cursor-pointer hover:bg-muted/10 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        {/* Timeline node */}
        <div className="flex flex-col items-center gap-2">
          <div className={cn(
            "w-10 h-10 rounded-full flex items-center justify-center border-2",
            scene.status === 'completed' ? "border-success bg-success/20" :
            scene.status === 'processing' ? "border-primary bg-primary/20" :
            scene.status === 'failed' ? "border-destructive bg-destructive/20" :
            "border-muted-foreground/30 bg-muted/20"
          )}>
            {statusIcon[scene.status]}
          </div>
          <span className="text-xs font-mono text-muted-foreground">
            S{String(index + 1).padStart(2, '0')}
          </span>
        </div>

        {/* Scene content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-semibold text-sm">Scene {index + 1}</h4>
            <Badge 
              variant={
                scene.status === 'completed' ? 'completed' :
                scene.status === 'processing' ? 'rendering' :
                scene.status === 'failed' ? 'failed' : 'queued'
              }
            >
              {scene.status === 'completed' ? 'Complete' :
               scene.status === 'processing' ? 'Processing' :
               scene.status === 'failed' ? 'Failed' : 'Queued'}
            </Badge>
          </div>
          
          <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
            {scene.actionDescription}
          </p>

          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {scene.duration}s
            </span>
            <span className="flex items-center gap-1">
              <Film className="h-3 w-3" />
              {scene.shots.length} shots
            </span>
            {scene.videoUrl && (
              <Button variant="ghost" size="sm" className="h-6 px-2" asChild>
                <a href={scene.videoUrl} target="_blank" rel="noopener noreferrer">
                  <Play className="h-3 w-3 mr-1" />
                  Preview
                </a>
              </Button>
            )}
          </div>

          {/* Progress bar for processing scenes */}
          {scene.status === 'processing' && (
            <div className="mt-3">
              <Progress 
                value={progress} 
                className="h-1.5" 
                indicatorColor="gradient" 
              />
            </div>
          )}
        </div>

        {/* Expand indicator */}
        <ChevronRight className={cn(
          "h-5 w-5 text-muted-foreground transition-transform shrink-0",
          isExpanded && "rotate-90"
        )} />
      </div>

      {/* Expanded shots section */}
      {isExpanded && scene.shots.length > 0 && (
        <div className="px-4 pb-4 pt-0 space-y-2 border-t border-border/30 bg-background/20">
          <div className="pt-3 pl-14">
            <h5 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Shots & Variants (Best of 3)
            </h5>
            <div className="space-y-2">
              {scene.shots.map((shot) => (
                <ShotCard 
                  key={shot.id} 
                  shot={shot} 
                  sceneIndex={index}
                  onRetry={onRetryShot ? () => onRetryShot(shot.id) : undefined}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function SceneTimeline({ scenes, onRetryShot }: SceneTimelineProps) {
  return (
    <div className="relative">
      {/* Vertical timeline line */}
      <div className="absolute left-[38px] top-10 bottom-10 w-0.5 bg-gradient-to-b from-primary/50 via-border to-muted/30" />
      
      {/* Scenes */}
      <div className="space-y-4">
        {scenes.map((scene, index) => (
          <SceneCard 
            key={scene.id} 
            scene={scene} 
            index={index}
            onRetryShot={onRetryShot ? (shotId) => onRetryShot(scene.id, shotId) : undefined}
          />
        ))}
      </div>
    </div>
  );
}
