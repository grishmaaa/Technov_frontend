import { useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useProjectDetails } from "@/hooks/useProjectDetails";
import { SceneTimeline } from "@/components/pipeline/SceneTimeline";
import { PipelineProgress } from "@/components/pipeline/PipelineProgress";
import { api } from "@/lib/api";
import { useSocket } from "@/contexts/SocketContext";
import { useQueryClient } from "@tanstack/react-query";
import { trackEvent } from "@/lib/posthog";
import {
  ChevronLeft,
  Download,
  Share2,
  Play,
  RefreshCw,
  Trash2,
  AlertCircle,
  Settings2,
  Loader2
} from "lucide-react";

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { project, isLoading, error, generationStatus, refetch } = useProjectDetails(id);
  const { socket } = useSocket();
  const queryClient = useQueryClient();

  // Real-time updates
  useEffect(() => {
    if (!socket || !id) return;

    const handleProgress = (data: any) => {
      if (data.projectId !== id) return;
      queryClient.setQueryData(['project', id], (old: any) => ({
        ...old,
        renderProgress: data.percent,
        status: data.status
      }));
    };

    const handlePreview = (data: any) => {
      if (data.projectId !== id) return;
      queryClient.setQueryData(['project', id], (old: any) => ({
        ...old,
        previewUrl: data.previewUrl,
        status: 'PREVIEW_READY' // Or keep 'rendering' if final is still going
      }));
      toast({ title: "Preview Ready", description: "You can now watch the preview while the final render completes." });
    };

    const handleFinal = (data: any) => {
      if (data.projectId !== id) return;
      queryClient.setQueryData(['project', id], (old: any) => ({
        ...old,
        finalVideoUrl: data.finalUrl,
        status: 'completed',
        renderProgress: 100
      }));
      trackEvent('video_generation_completed', {
        project_id: id,
      });
      toast({ title: "Render Complete", description: "Your final video is ready!" });
    };

    const handleError = (data: any) => {
      if (data.projectId !== id) return;
      queryClient.setQueryData(['project', id], (old: any) => ({
        ...old,
        status: 'failed',
        errorLog: data.error
      }));
    };

    socket.on('render-progress', handleProgress);
    socket.on('preview-ready', handlePreview);
    socket.on('final-ready', handleFinal);
    socket.on('render-error', handleError);

    return () => {
      socket.off('render-progress', handleProgress);
      socket.off('preview-ready', handlePreview);
      socket.off('final-ready', handleFinal);
      socket.off('render-error', handleError);
    };
  }, [socket, id, queryClient, toast]);

  const handleDownload = async () => {
    if (!id) return;

    try {
      toast({ title: "Preparing download..." });

      // Request the special "attachment" link from backend
      const res = await api.get(`/projects/${id}/links?action=download`);

      // Use direct navigation instead of simulated click
      // This is more reliable on mobile browsers (Chrome, Safari)
      window.location.href = res.data.url;

      trackEvent('video_downloaded', {
        project_id: id,
      });

      toast({ title: "Download started!" });
    } catch (error) {
      console.error("Download failed", error);
      toast({
        variant: "destructive",
        title: "Download failed",
        description: "Failed to download the video. Please try again.",
      });
    }
  };

  // Bulletproof share handler - works on both mobile and desktop
  const handleShare = async () => {
    if (!project) return;
    const shareUrl = `${window.location.origin}/v/${project.id}`;

    // Show immediate feedback so user knows button was clicked
    toast({ title: "Generating link..." });

    try {
      // Only use native share on mobile devices where it's reliably supported
      if (navigator.share && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
        await navigator.share({
          title: project.title,
          url: shareUrl,
        });
        trackEvent('video_shared', {
          project_id: project.id,
          method: 'native_share',
        });
      } else {
        throw new Error("Use clipboard fallback");
      }
    } catch (error) {
      // Fallback to clipboard for desktop or if share cancelled
      try {
        await navigator.clipboard.writeText(shareUrl);
        trackEvent('video_shared', {
          project_id: project.id,
          method: 'clipboard',
        });
        toast({
          title: "Link copied to clipboard!",
          description: "Anyone with this link can watch your film."
        });
      } catch (clipError) {
        toast({
          variant: "destructive",
          title: "Share failed",
          description: "Please copy the URL from your browser address bar."
        });
      }
    }
  };

  const handleRetry = async () => {
    if (!id) return;

    try {
      await api.post(`/projects/${id}/generate`);
      toast({
        title: "Generation restarted",
        description: "The pipeline is running again.",
      });
      refetch();
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Retry failed",
        description: err.response?.data?.error || "Could not restart generation.",
      });
    }
  };

  const handleRetryShot = async (sceneId: string, shotId: string) => {
    try {
      await api.post(`/scenes/${sceneId}/shots/${shotId}/retry`);
      toast({
        title: "Shot retry started",
        description: "Regenerating variants for this shot.",
      });
      refetch();
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Retry failed",
        description: err.response?.data?.error || "Could not retry shot.",
      });
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this project? This cannot be undone.")) return;

    try {
      await api.delete(`/projects/${id}`);
      toast({ title: "Project deleted" });
      navigate("/dashboard");
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Delete failed",
        description: "Could not delete project.",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 text-primary animate-spin" />
          <p className="text-muted-foreground">Loading project details...</p>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <AlertCircle className="h-12 w-12 text-destructive" />
        <h2 className="text-xl font-semibold">Failed to load project</h2>
        <p className="text-muted-foreground">{error || "Project not found"}</p>
        <Button asChild>
          <Link to="/dashboard">Back to Dashboard</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link to="/dashboard">
              <ChevronLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-display font-bold">{project.title}</h1>
            <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
              <Badge variant="outline">{project.quality}</Badge>
              <Badge variant="outline">{project.aspectRatio}</Badge>
              <Badge variant="outline">{project.length}</Badge>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {project.status === 'completed' && (
            <Button variant="outline" onClick={handleShare}>
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Button>
          )}
          {project.status === 'failed' && (
            <Button variant="outline" onClick={handleRetry}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>
          )}
          <Button variant="ghost" size="icon" onClick={handleDelete}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main content - Timeline */}
        <div className="lg:col-span-2 space-y-6">
          {/* Video Player (Preview or Final) */}
          {(project.finalVideoUrl || project.previewUrl) && (
            <Card variant="glass" className="overflow-hidden">
              <div className="relative aspect-video bg-black">
                <video
                  key={project.finalVideoUrl || project.previewUrl}
                  controls
                  autoPlay
                  className="w-full h-full object-contain"
                  playsInline
                  preload="auto"
                >
                  {/* Pass token in URL since browsers can't send headers with video tags */}
                  <source src={project.finalVideoUrl || project.previewUrl} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
                {/* Preview Badge */}
                {!project.finalVideoUrl && project.previewUrl && (
                  <div className="absolute top-4 right-4 bg-yellow-500/90 text-black px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-lg backdrop-blur-sm z-10">
                    Preview Mode (720p)
                  </div>
                )}
              </div>
              <CardContent className="py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold flex items-center gap-2">
                      {project.finalVideoUrl ? "Final Video" : "Preview Video"}
                      {!project.finalVideoUrl && <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {project.scenes.length} scenes assembled
                      {!project.finalVideoUrl && " • Final render processing..."}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={handleShare} disabled={!project.finalVideoUrl}>
                      <Share2 className="h-4 w-4 mr-2" />
                      Share
                    </Button>
                    <Button variant="hero" size="sm" onClick={handleDownload} disabled={!project.finalVideoUrl}>
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Scene Timeline */}
          <div>
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Settings2 className="h-5 w-5 text-primary" />
              Manufacturing Pipeline
            </h2>
            <SceneTimeline
              scenes={project.scenes}
              onRetryShot={handleRetryShot}
            />
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Pipeline Progress */}
          <PipelineProgress
            status={project.status}
            generationStatus={generationStatus}
          />

          {/* Error log (if failed) */}
          {project.status === 'failed' && project.errorLog && (
            <Card variant="glass" className="border-destructive/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2 text-destructive">
                  <AlertCircle className="h-4 w-4" />
                  Error Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground font-mono bg-muted/30 p-3 rounded-lg overflow-auto max-h-32">
                  {project.errorLog}
                </p>
                <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                  <p>• Try simplifying your prompt</p>
                  <p>• Use "Basic" quality for faster processing</p>
                  <p>• Contact support if the issue persists</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Project settings summary */}
          <Card variant="glass">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Project Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Quality</span>
                <span className="font-medium capitalize">{project.quality}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Length</span>
                <span className="font-medium capitalize">{project.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Aspect Ratio</span>
                <span className="font-medium">{project.aspectRatio}</span>
              </div>
              {project.styleSeed && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Style Seed</span>
                  <span className="font-mono text-xs">{project.styleSeed.slice(0, 8)}...</span>
                </div>
              )}
              {project.totalTokenCost !== undefined && (
                <div className="flex justify-between text-sm border-t border-border/50 pt-3">
                  <span className="text-muted-foreground">Token Cost</span>
                  <span className="font-semibold text-primary">{project.totalTokenCost}</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
