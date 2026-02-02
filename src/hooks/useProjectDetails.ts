import { useState, useEffect, useCallback, useRef } from 'react';
import { api } from '@/lib/api';
import { Project, GenerationStatus, computeProjectProgress } from '@/types/pipeline';

// Mock data for UI development
const MOCK_PROJECT: Project = {
  id: 'mock-project-1',
  title: 'Epic Sunrise Adventure',
  status: 'processing',
  quality: 'cinematic',
  length: 'medium',
  aspectRatio: '16:9',
  progress: 45,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  scenes: [
    {
      id: 'scene-1',
      orderIndex: 0,
      status: 'completed',
      duration: 8,
      actionDescription: 'A lone traveler walks through a misty forest at dawn, sunlight filtering through ancient trees.',
      videoUrl: 'https://example.com/scene1.mp4',
      shots: [
        {
          id: 'shot-1-1',
          orderIndex: 0,
          duration: 4,
          status: 'completed',
          selectedVariantId: 'var-1-1-2',
          promptText: 'Wide establishing shot of misty forest',
          variants: [
            { id: 'var-1-1-1', variantIndex: 0, status: 'completed', clipScore: 78, motionScore: 85, artifactScore: 92, totalScore: 85, videoUrl: 'https://example.com/v1.mp4', createdAt: new Date().toISOString() },
            { id: 'var-1-1-2', variantIndex: 1, status: 'completed', clipScore: 92, motionScore: 88, artifactScore: 95, totalScore: 92, videoUrl: 'https://example.com/v2.mp4', createdAt: new Date().toISOString() },
            { id: 'var-1-1-3', variantIndex: 2, status: 'completed', clipScore: 81, motionScore: 79, artifactScore: 88, totalScore: 83, videoUrl: 'https://example.com/v3.mp4', createdAt: new Date().toISOString() },
          ]
        },
        {
          id: 'shot-1-2',
          orderIndex: 1,
          duration: 4,
          status: 'completed',
          selectedVariantId: 'var-1-2-1',
          promptText: 'Close-up of travelers boots on forest floor',
          variants: [
            { id: 'var-1-2-1', variantIndex: 0, status: 'completed', clipScore: 88, motionScore: 92, artifactScore: 90, totalScore: 90, videoUrl: 'https://example.com/v4.mp4', createdAt: new Date().toISOString() },
            { id: 'var-1-2-2', variantIndex: 1, status: 'completed', clipScore: 75, motionScore: 82, artifactScore: 85, totalScore: 81, videoUrl: 'https://example.com/v5.mp4', createdAt: new Date().toISOString() },
            { id: 'var-1-2-3', variantIndex: 2, status: 'completed', clipScore: 82, motionScore: 78, artifactScore: 88, totalScore: 83, videoUrl: 'https://example.com/v6.mp4', createdAt: new Date().toISOString() },
          ]
        }
      ]
    },
    {
      id: 'scene-2',
      orderIndex: 1,
      status: 'processing',
      duration: 10,
      actionDescription: 'The traveler discovers an ancient stone monument covered in mysterious runes.',
      shots: [
        {
          id: 'shot-2-1',
          orderIndex: 0,
          duration: 5,
          status: 'generating',
          promptText: 'Medium shot of traveler approaching monument',
          variants: [
            { id: 'var-2-1-1', variantIndex: 0, status: 'completed', clipScore: 85, motionScore: 88, artifactScore: 91, totalScore: 88, videoUrl: 'https://example.com/v7.mp4', createdAt: new Date().toISOString() },
            { id: 'var-2-1-2', variantIndex: 1, status: 'generating', createdAt: new Date().toISOString() },
            { id: 'var-2-1-3', variantIndex: 2, status: 'pending', createdAt: new Date().toISOString() },
          ]
        },
        {
          id: 'shot-2-2',
          orderIndex: 1,
          duration: 5,
          status: 'pending',
          promptText: 'Close-up of glowing runes on stone',
          variants: []
        }
      ]
    },
    {
      id: 'scene-3',
      orderIndex: 2,
      status: 'pending',
      duration: 12,
      actionDescription: 'A burst of magical energy erupts from the monument, transforming the surrounding landscape.',
      shots: []
    }
  ]
};

const USE_MOCK_DATA = false; // Toggle for development

const mapProjectStatus = (rawStatus?: string): Project['status'] => {
  const normalized = (rawStatus || '').toUpperCase();
  if (['COMPLETED', 'COMPLETE'].includes(normalized)) return 'completed';
  if (['FAILED'].includes(normalized)) return 'failed';
  if (['QUEUED'].includes(normalized)) return 'queued';
  if (['PROCESSING', 'VIDEO_GENERATION', 'POST_PROCESSING'].includes(normalized)) return 'processing';
  return 'queued';
};

const mapVariantStatus = (rawStatus?: string): 'pending' | 'generating' | 'completed' | 'failed' => {
  const normalized = (rawStatus || '').toLowerCase();
  if (normalized === 'completed') return 'completed';
  if (normalized === 'failed') return 'failed';
  if (normalized === 'processing' || normalized === 'generating') return 'generating';
  return 'pending';
};

const mapShotStatus = (rawStatus?: string): 'pending' | 'generating' | 'selecting' | 'completed' | 'failed' => {
  const normalized = (rawStatus || '').toUpperCase();
  if (normalized === 'COMPLETED') return 'completed';
  if (normalized === 'FAILED') return 'failed';
  if (normalized === 'PROCESSING') return 'generating';
  return 'pending';
};

const inferLengthFromScenes = (scenes: Project['scenes']): Project['length'] => {
  const totalSeconds = scenes.reduce((acc, scene) => acc + (Number(scene.duration) || 0), 0);
  if (totalSeconds <= 0) return 'medium';
  if (totalSeconds <= 40) return 'short';
  if (totalSeconds <= 90) return 'medium';
  return 'long';
};

const mapProjectData = (rawProject: any, rawScenes: any[], statusPayload?: any): Project => {
  const statusSource = statusPayload?.status || statusPayload?.project?.status || rawProject?.state || rawProject?.status;
  const projectStatus = mapProjectStatus(statusSource);

  const scenes = (rawScenes || rawProject?.scenes || []).map((scene: any) => {
    const shots = (scene.shots || []).map((shot: any) => ({
      id: shot.id,
      orderIndex: shot.orderIndex,
      duration: Number(shot.duration) || 0,
      status: mapShotStatus(shot.state || shot.status),
      selectedVariantId: shot.selectedVariantId,
      promptText: shot.prompt,
      variants: (shot.variants || []).map((variant: any) => ({
        id: variant.id,
        variantIndex: variant.variantIndex,
        status: mapVariantStatus(variant.status),
        videoUrl: variant.videoUrl,
        thumbnailUrl: variant.thumbnailUrl,
        clipScore: variant.clipScore,
        motionScore: variant.motionScore,
        artifactScore: variant.artifactScore,
        totalScore: variant.totalScore,
        errorMessage: variant.errorMessage,
        createdAt: variant.createdAt
      }))
    }));

    const sceneStatusSource = scene.state || scene.status;
    const sceneStatus = (() => {
      const normalized = (sceneStatusSource || '').toUpperCase();
      if (normalized === 'FAILED') return 'failed';
      if (scene.videoUrl) return 'completed';
      if (shots.length > 0 && shots.every((shot) => shot.status === 'completed')) return 'completed';
      if (shots.some((shot) => ['generating', 'selecting'].includes(shot.status))) return 'processing';
      if (projectStatus === 'processing') return 'processing';
      return 'pending';
    })();

    return {
      id: scene.id,
      orderIndex: scene.orderIndex,
      status: sceneStatus,
      videoUrl: scene.videoUrl,
      duration: Number(scene.duration) || 0,
      actionDescription: scene.actionDescription || scene.promptText || '',
      shots
    };
  });

  const normalizedQuality = (rawProject?.qualityTier || rawProject?.quality || 'cinematic').toString().toLowerCase();
  const quality = normalizedQuality === 'basic' ? 'basic' : 'cinematic';
  const aspectRatio = (rawProject?.aspectRatio || '16:9') as Project['aspectRatio'];

  const mappedProject: Project = {
    id: rawProject.id,
    title: rawProject.title,
    status: projectStatus,
    quality,
    length: inferLengthFromScenes(scenes),
    aspectRatio,
    finalVideoUrl: rawProject.finalVideoUrl,
    previewUrl: rawProject.previewUrl,
    renderProgress: rawProject.renderProgress || statusPayload?.percent || statusPayload?.progress,
    styleSeed: rawProject.styleSeed,
    imagePrompt: rawProject.imagePrompt,
    totalTokenCost: rawProject.totalTokenCost,
    traceId: rawProject.traceId,
    errorLog: rawProject.errorLog,
    scenes,
    progress: statusPayload?.progress,
    createdAt: rawProject.createdAt,
    updatedAt: rawProject.updatedAt
  };

  return mappedProject;
};

const buildGenerationStatus = (project: Project, statusPayload?: any): GenerationStatus => {
  const scenesTotal = project.scenes.length;
  const scenesCompleted = project.scenes.filter((scene) => scene.status === 'completed').length;
  const shotsTotal = project.scenes.reduce((acc, scene) => acc + scene.shots.length, 0);
  const shotsCompleted = project.scenes.reduce(
    (acc, scene) => acc + scene.shots.filter((shot) => shot.status === 'completed').length,
    0
  );
  const progress = Number.isFinite(statusPayload?.progress)
    ? Number(statusPayload.progress)
    : computeProjectProgress(project);

  return {
    status: project.status,
    progress,
    currentStage: project.status === 'processing' ? 'Rendering video' : undefined,
    scenesCompleted,
    scenesTotal,
    shotsCompleted,
    shotsTotal
  };
};

interface UseProjectDetailsResult {
  project: Project | null;
  isLoading: boolean;
  error: string | null;
  generationStatus: GenerationStatus | null;
  refetch: () => Promise<void>;
}

export function useProjectDetails(projectId: string | undefined): UseProjectDetailsResult {
  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [generationStatus, setGenerationStatus] = useState<GenerationStatus | null>(null);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  const fetchProject = useCallback(async () => {
    if (!projectId) return;

    try {
      if (USE_MOCK_DATA) {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 500));
        setProject(MOCK_PROJECT);
        setGenerationStatus({
          status: MOCK_PROJECT.status,
          progress: computeProjectProgress(MOCK_PROJECT),
          currentStage: 'Generating shot variants',
          scenesCompleted: 1,
          scenesTotal: 3,
          shotsCompleted: 2,
          shotsTotal: 4,
          estimatedTimeRemaining: 180
        });
        return;
      }

      const [factoryResponse, statusResponse] = await Promise.all([
        api.get(`/projects/${projectId}/factory`),
        api.get(`/projects/${projectId}/status`)
      ]);

      const rawProject = factoryResponse.data.project || factoryResponse.data;
      const rawScenes = factoryResponse.data.scenes || rawProject.scenes || [];
      const mappedProject = mapProjectData(rawProject, rawScenes, statusResponse.data);

      setProject(mappedProject);
      setGenerationStatus(buildGenerationStatus(mappedProject, statusResponse.data));
    } catch (err: any) {
      console.error('Failed to fetch project:', err);
      setError(err.response?.data?.error || err.message || 'Failed to load project');
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  // Initial fetch and polling setup
  useEffect(() => {
    fetchProject();
  }, [fetchProject]);

  useEffect(() => {
    if (pollingRef.current) clearInterval(pollingRef.current);

    if (project?.status === 'processing' || project?.status === 'queued') {
      pollingRef.current = setInterval(() => {
        fetchProject();
      }, 5000);
    }

    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [fetchProject, project?.status]);

  return {
    project,
    isLoading,
    error,
    generationStatus,
    refetch: fetchProject
  };
}
