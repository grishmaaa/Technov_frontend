import { cn } from "@/lib/utils";
import { Sparkles, Activity, AlertTriangle, Trophy } from "lucide-react";

interface ScoreBadgeProps {
  type: 'clip' | 'motion' | 'artifact' | 'total';
  score: number | undefined;
  size?: 'sm' | 'md';
  showLabel?: boolean;
}

const scoreConfig = {
  clip: {
    label: 'CLIP',
    icon: Sparkles,
    description: 'Semantic alignment'
  },
  motion: {
    label: 'Motion',
    icon: Activity,
    description: 'Movement quality'
  },
  artifact: {
    label: 'Artifact',
    icon: AlertTriangle,
    description: 'Visual fidelity'
  },
  total: {
    label: 'Total',
    icon: Trophy,
    description: 'Combined score'
  }
};

function getScoreColor(score: number): string {
  if (score >= 90) return 'text-success bg-success/10 border-success/30';
  if (score >= 75) return 'text-info bg-info/10 border-info/30';
  if (score >= 60) return 'text-warning bg-warning/10 border-warning/30';
  return 'text-destructive bg-destructive/10 border-destructive/30';
}

export function ScoreBadge({ type, score, size = 'sm', showLabel = true }: ScoreBadgeProps) {
  const config = scoreConfig[type];
  const Icon = config.icon;
  
  if (score === undefined) {
    return (
      <div className={cn(
        "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-muted-foreground bg-muted/30 border-border/50",
        size === 'sm' ? 'text-[10px]' : 'text-xs'
      )}>
        <Icon className={size === 'sm' ? 'h-2.5 w-2.5' : 'h-3 w-3'} />
        {showLabel && <span>{config.label}</span>}
        <span>—</span>
      </div>
    );
  }

  return (
    <div 
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 font-medium",
        getScoreColor(score),
        size === 'sm' ? 'text-[10px]' : 'text-xs'
      )}
      title={`${config.description}: ${score}/100`}
    >
      <Icon className={size === 'sm' ? 'h-2.5 w-2.5' : 'h-3 w-3'} />
      {showLabel && <span>{config.label}</span>}
      <span>{score}</span>
    </div>
  );
}

interface ScoreGroupProps {
  clipScore?: number;
  motionScore?: number;
  artifactScore?: number;
  totalScore?: number;
  size?: 'sm' | 'md';
  showAll?: boolean;
}

export function ScoreGroup({ 
  clipScore, 
  motionScore, 
  artifactScore, 
  totalScore, 
  size = 'sm',
  showAll = false
}: ScoreGroupProps) {
  // If showAll is false, only show total score
  if (!showAll && totalScore !== undefined) {
    return (
      <div className="flex items-center gap-1">
        <ScoreBadge type="total" score={totalScore} size={size} />
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1">
      <ScoreBadge type="clip" score={clipScore} size={size} showLabel={false} />
      <ScoreBadge type="motion" score={motionScore} size={size} showLabel={false} />
      <ScoreBadge type="artifact" score={artifactScore} size={size} showLabel={false} />
      {totalScore !== undefined && (
        <ScoreBadge type="total" score={totalScore} size={size} />
      )}
    </div>
  );
}
