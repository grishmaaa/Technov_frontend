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

const USE_MOCK_DATA = true; // Toggle for development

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

      const response = await api.get(`/projects/${projectId}`);
      setProject(response.data);
      
      // Also fetch generation status
      try {
        const statusResponse = await api.get(`/projects/${projectId}/generation-status`);
        setGenerationStatus(statusResponse.data);
      } catch {
        // Status endpoint may not exist
        setGenerationStatus({
          status: response.data.status,
          progress: response.data.progress || computeProjectProgress(response.data),
          scenesCompleted: 0,
          scenesTotal: response.data.scenes?.length || 0,
          shotsCompleted: 0,
          shotsTotal: 0
        });
      }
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

    // Start polling if project is in progress
    const startPolling = () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
      
      pollingRef.current = setInterval(async () => {
        if (project?.status === 'processing' || project?.status === 'queued') {
          await fetchProject();
        } else {
          // Stop polling if completed or failed
          if (pollingRef.current) clearInterval(pollingRef.current);
        }
      }, 5000); // Poll every 5 seconds
    };

    startPolling();

    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [projectId]);

  // Update polling based on status changes
  useEffect(() => {
    if (project?.status === 'completed' || project?.status === 'failed') {
      if (pollingRef.current) clearInterval(pollingRef.current);
    }
  }, [project?.status]);

  return {
    project,
    isLoading,
    error,
    generationStatus,
    refetch: fetchProject
  };
}
