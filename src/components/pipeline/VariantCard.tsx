import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ScoreGroup } from "./ScoreBadge";
import { ShotVariant } from "@/types/pipeline";
import { Play, Loader2, AlertCircle, Crown } from "lucide-react";

interface VariantCardProps {
  variant: ShotVariant;
  isSelected: boolean;
  onSelect?: () => void;
}

export function VariantCard({ variant, isSelected, onSelect }: VariantCardProps) {
  const isCompleted = variant.status === 'completed';
  const isGenerating = variant.status === 'generating';
  const isFailed = variant.status === 'failed';
  const isPending = variant.status === 'pending';

  return (
    <div
      onClick={isCompleted && onSelect ? onSelect : undefined}
      className={cn(
        "relative group rounded-lg overflow-hidden border-2 transition-all duration-200",
        isSelected 
          ? "border-warning ring-2 ring-warning/30 shadow-lg shadow-warning/10" 
          : "border-border/50 hover:border-primary/50",
        isCompleted && onSelect && "cursor-pointer",
        "bg-card/50"
      )}
    >
      {/* Selected indicator */}
      {isSelected && (
        <div className="absolute top-1 right-1 z-10">
          <div className="bg-warning text-warning-foreground rounded-full p-1">
            <Crown className="h-3 w-3" />
          </div>
        </div>
      )}

      {/* Variant index badge */}
      <div className="absolute top-1 left-1 z-10">
        <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
          V{variant.variantIndex + 1}
        </Badge>
      </div>

      {/* Thumbnail / Status area */}
      <div className="aspect-video bg-muted/30 flex items-center justify-center relative">
        {isCompleted && variant.videoUrl ? (
          <>
            {variant.thumbnailUrl ? (
              <img 
                src={variant.thumbnailUrl} 
                alt={`Variant ${variant.variantIndex + 1}`}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                <Play className="h-6 w-6 text-primary/50" />
              </div>
            )}
            {/* Hover play overlay */}
            <div className="absolute inset-0 bg-background/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <div className="bg-primary rounded-full p-2">
                <Play className="h-4 w-4 text-primary-foreground" />
              </div>
            </div>
          </>
        ) : isGenerating ? (
          <div className="flex flex-col items-center gap-1 text-primary">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span className="text-[10px]">Generating...</span>
          </div>
        ) : isFailed ? (
          <div className="flex flex-col items-center gap-1 text-destructive">
            <AlertCircle className="h-5 w-5" />
            <span className="text-[10px] text-center px-1">{variant.errorMessage || 'Failed'}</span>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1 text-muted-foreground">
            <div className="h-5 w-5 rounded-full border-2 border-dashed border-muted-foreground/30" />
            <span className="text-[10px]">Pending</span>
          </div>
        )}
      </div>

      {/* Scores footer */}
      {isCompleted && (
        <div className="p-1.5 border-t border-border/30 bg-background/30">
          <ScoreGroup 
            clipScore={variant.clipScore}
            motionScore={variant.motionScore}
            artifactScore={variant.artifactScore}
            totalScore={variant.totalScore}
            size="sm"
            showAll={false}
          />
        </div>
      )}
    </div>
  );
}
