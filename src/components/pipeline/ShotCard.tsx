import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { VariantCard } from "./VariantCard";
import { Shot, getBestVariant } from "@/types/pipeline";
import { Clock, Film, ChevronDown, ChevronUp, RefreshCw } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface ShotCardProps {
  shot: Shot;
  sceneIndex: number;
  onRetry?: () => void;
}

function getStatusBadgeVariant(status: Shot['status']) {
  switch (status) {
    case 'completed': return 'completed';
    case 'generating': return 'rendering';
    case 'selecting': return 'info';
    case 'failed': return 'failed';
    default: return 'queued';
  }
}

function getStatusLabel(status: Shot['status']) {
  switch (status) {
    case 'completed': return 'Complete';
    case 'generating': return 'Generating';
    case 'selecting': return 'Selecting Best';
    case 'failed': return 'Failed';
    default: return 'Queued';
  }
}

export function ShotCard({ shot, sceneIndex, onRetry }: ShotCardProps) {
  const [isExpanded, setIsExpanded] = useState(shot.status === 'generating' || shot.status === 'failed');
  const bestVariant = getBestVariant(shot.variants);
  const selectedVariant = shot.variants.find(v => v.id === shot.selectedVariantId) || bestVariant;
  
  const completedCount = shot.variants.filter(v => v.status === 'completed').length;
  const totalVariants = shot.variants.length || 3; // Default to 3 variants expected

  return (
    <div className={cn(
      "rounded-lg border bg-card/30 transition-all duration-200",
      shot.status === 'failed' ? "border-destructive/50" : "border-border/50",
      isExpanded && "shadow-md"
    )}>
      {/* Shot header */}
      <div 
        className="flex items-center gap-3 p-3 cursor-pointer hover:bg-muted/20 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        {/* Shot indicator */}
        <div className="flex items-center gap-2 min-w-0">
          <div className={cn(
            "w-8 h-8 rounded-md flex items-center justify-center shrink-0",
            shot.status === 'completed' ? "bg-success/20" : 
            shot.status === 'generating' ? "bg-primary/20" : 
            shot.status === 'failed' ? "bg-destructive/20" : "bg-muted/30"
          )}>
            <Film className={cn(
              "h-4 w-4",
              shot.status === 'completed' ? "text-success" :
              shot.status === 'generating' ? "text-primary" :
              shot.status === 'failed' ? "text-destructive" : "text-muted-foreground"
            )} />
          </div>
          
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-medium text-sm">Shot {shot.orderIndex + 1}</span>
              <Badge variant={getStatusBadgeVariant(shot.status)} className="text-[10px]">
                {getStatusLabel(shot.status)}
              </Badge>
            </div>
            {shot.promptText && (
              <p className="text-xs text-muted-foreground truncate max-w-[200px]">
                {shot.promptText}
              </p>
            )}
          </div>
        </div>

        {/* Right side info */}
        <div className="ml-auto flex items-center gap-3">
          {/* Duration */}
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            {shot.duration}s
          </div>

          {/* Variant count */}
          <div className="text-xs text-muted-foreground">
            {completedCount}/{totalVariants} variants
          </div>

          {/* Expand icon */}
          {isExpanded ? (
            <ChevronUp className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          )}
        </div>
      </div>

      {/* Expanded variants section */}
      {isExpanded && (
        <div className="px-3 pb-3 pt-1 border-t border-border/30">
          {shot.variants.length > 0 ? (
            <div className="grid grid-cols-3 gap-2">
              {shot.variants.map((variant) => (
                <VariantCard
                  key={variant.id}
                  variant={variant}
                  isSelected={variant.id === (shot.selectedVariantId || bestVariant?.id)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-4 text-sm text-muted-foreground">
              Variants will appear here once generation starts
            </div>
          )}

          {/* Retry button for failed shots */}
          {shot.status === 'failed' && onRetry && (
            <div className="mt-3 flex justify-center">
              <Button variant="outline" size="sm" onClick={onRetry}>
                <RefreshCw className="h-3 w-3 mr-1" />
                Retry Shot
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
