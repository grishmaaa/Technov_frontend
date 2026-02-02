// Pipeline Types for Distributed Video Factory

export type ProjectStatus = 'queued' | 'processing' | 'completed' | 'failed';
export type SceneStatus = 'pending' | 'processing' | 'completed' | 'failed';
export type ShotStatus = 'pending' | 'generating' | 'selecting' | 'completed' | 'failed';
export type VariantStatus = 'pending' | 'generating' | 'completed' | 'failed';

export interface ShotVariant {
  id: string;
  variantIndex: number;
  status: VariantStatus;
  videoUrl?: string;
  thumbnailUrl?: string;
  clipScore?: number;
  motionScore?: number;
  artifactScore?: number;
  totalScore?: number;
  errorMessage?: string;
  createdAt: string;
}

export interface Shot {
  id: string;
  orderIndex: number;
  duration: number;
  status: ShotStatus;
  selectedVariantId?: string;
  variants: ShotVariant[];
  promptText?: string;
}

export interface Scene {
  id: string;
  orderIndex: number;
  status: SceneStatus;
  videoUrl?: string;
  duration: number;
  actionDescription: string;
  shots: Shot[];
}

export interface Project {
  id: string;
  title: string;
  status: ProjectStatus;
  finalVideoUrl?: string;
  previewUrl?: string;
  renderProgress?: number;
  styleSeed?: string;
  imagePrompt?: string;
  quality: 'basic' | 'cinematic';
  length: 'short' | 'medium' | 'long';
  aspectRatio: '16:9' | '9:16' | '1:1' | '4:3';
  totalTokenCost?: number;
  traceId?: string;
  errorLog?: string;
  scenes: Scene[];
  progress?: number;
  createdAt: string;
  updatedAt: string;
}

export interface GenerationStatus {
  status: ProjectStatus;
  progress: number;
  currentStage?: string;
  scenesCompleted: number;
  scenesTotal: number;
  shotsCompleted: number;
  shotsTotal: number;
  estimatedTimeRemaining?: number;
}

// Helper to compute best variant
export function getBestVariant(variants: ShotVariant[]): ShotVariant | null {
  const completed = variants.filter(v => v.status === 'completed' && v.totalScore !== undefined);
  if (completed.length === 0) return null;
  return completed.reduce((best, current) =>
    (current.totalScore || 0) > (best.totalScore || 0) ? current : best
  );
}

// Helper to compute project progress
export function computeProjectProgress(project: Project): number {
  if (project.status === 'completed') return 100;
  if (project.status === 'queued') return 0;

  const totalShots = project.scenes.reduce((acc, scene) => acc + scene.shots.length, 0);
  if (totalShots === 0) return 0;

  const completedShots = project.scenes.reduce((acc, scene) =>
    acc + scene.shots.filter(shot => shot.status === 'completed').length, 0
  );

  return Math.round((completedShots / totalShots) * 100);
}
