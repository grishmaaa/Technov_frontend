import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { GenerationStatus, ProjectStatus } from "@/types/pipeline";
import { 
  Factory, 
  Cog, 
  CheckCircle2, 
  AlertTriangle,
  Clock,
  Film,
  Sparkles
} from "lucide-react";
import { cn } from "@/lib/utils";

interface PipelineProgressProps {
  status: ProjectStatus;
  generationStatus: GenerationStatus | null;
  className?: string;
}

const statusConfig: Record<ProjectStatus, {
  label: string;
  color: string;
  icon: typeof Factory;
  bgColor: string;
}> = {
  queued: {
    label: 'Queued',
    color: 'text-muted-foreground',
    icon: Clock,
    bgColor: 'bg-muted/30'
  },
  processing: {
    label: 'Manufacturing',
    color: 'text-primary',
    icon: Factory,
    bgColor: 'bg-primary/10'
  },
  completed: {
    label: 'Completed',
    color: 'text-success',
    icon: CheckCircle2,
    bgColor: 'bg-success/10'
  },
  failed: {
    label: 'Failed',
    color: 'text-destructive',
    icon: AlertTriangle,
    bgColor: 'bg-destructive/10'
  }
};

export function PipelineProgress({ status, generationStatus, className }: PipelineProgressProps) {
  const config = statusConfig[status];
  const Icon = config.icon;
  const progress = generationStatus?.progress || 0;

  return (
    <div className={cn("rounded-xl border bg-card/50 p-4 space-y-4", className)}>
      {/* Header with status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={cn(
            "w-10 h-10 rounded-lg flex items-center justify-center",
            config.bgColor
          )}>
            <Icon className={cn("h-5 w-5", config.color)} />
          </div>
          <div>
            <h3 className="font-semibold text-sm">Pipeline Status</h3>
            <Badge 
              variant={
                status === 'completed' ? 'completed' :
                status === 'processing' ? 'rendering' :
                status === 'failed' ? 'failed' : 'queued'
              }
            >
              {config.label}
            </Badge>
          </div>
        </div>
        
        {status === 'processing' && generationStatus?.estimatedTimeRemaining && (
          <div className="text-right">
            <span className="text-xs text-muted-foreground">ETA</span>
            <div className="text-sm font-medium">
              ~{Math.ceil(generationStatus.estimatedTimeRemaining / 60)} min
            </div>
          </div>
        )}
      </div>

      {/* Progress bar */}
      {status === 'processing' && (
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{generationStatus?.currentStage || 'Processing...'}</span>
            <span>{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" indicatorColor="gradient" />
        </div>
      )}

      {/* Stats row */}
      {generationStatus && (
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-lg bg-muted/20 p-2.5 text-center">
            <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground mb-1">
              <Film className="h-3 w-3" />
              Scenes
            </div>
            <div className="text-sm font-semibold">
              {generationStatus.scenesCompleted}/{generationStatus.scenesTotal}
            </div>
          </div>
          <div className="rounded-lg bg-muted/20 p-2.5 text-center">
            <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground mb-1">
              <Cog className="h-3 w-3" />
              Shots
            </div>
            <div className="text-sm font-semibold">
              {generationStatus.shotsCompleted}/{generationStatus.shotsTotal}
            </div>
          </div>
          <div className="rounded-lg bg-muted/20 p-2.5 text-center">
            <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground mb-1">
              <Sparkles className="h-3 w-3" />
              Quality
            </div>
            <div className="text-sm font-semibold">
              Best of 3
            </div>
          </div>
        </div>
      )}

      {/* Pipeline stages visualization */}
      {status === 'processing' && (
        <div className="flex items-center justify-between pt-2 border-t border-border/50">
          {['Script', 'Shots', 'Variants', 'Score', 'Assembly'].map((stage, i) => {
            const stageProgress = progress / 20; // 5 stages, so each is 20%
            const isActive = stageProgress >= i && stageProgress < i + 1;
            const isComplete = stageProgress > i + 1;
            
            return (
              <div key={stage} className="flex flex-col items-center gap-1">
                <div className={cn(
                  "w-6 h-6 rounded-full flex items-center justify-center text-xs border-2 transition-all",
                  isComplete ? "bg-success border-success text-success-foreground" :
                  isActive ? "bg-primary border-primary text-primary-foreground animate-pulse" :
                  "bg-muted/30 border-muted-foreground/30 text-muted-foreground"
                )}>
                  {isComplete ? '✓' : i + 1}
                </div>
                <span className={cn(
                  "text-[9px] font-medium",
                  isComplete ? "text-success" :
                  isActive ? "text-primary" : "text-muted-foreground"
                )}>
                  {stage}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
