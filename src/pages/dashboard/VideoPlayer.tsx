import { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Play,
  Pause,
  Download,
  RefreshCw,
  Palette,
  Clock,
  Zap,
  Gem,
  Share2,
  ChevronLeft,
  Trash2,
  ArrowUp,
  ArrowDown
} from "lucide-react";

// API placeholder - video data
interface VideoData {
  id: string;
  title: string;
  duration: string;
  status: string;
  finalVideoUrl?: string;
  scenes: { id: string; number: number; duration: string; description: string }[];
  creditUsage: { fast: number; quality: number };
}

import Hls from 'hls.js';

const HlsPlayer = ({ src, poster, className, autoPlay, ...props }: any) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Check for HLS stream (either explicit extension or MIME type inference)
    // AND ensure we haven't already fallen back to MP4
    if ((src.includes('.m3u8') || src.includes('/stream')) && !src.includes('format=mp4')) {
      if (Hls.isSupported()) {
        const hls = new Hls({
          xhrSetup: (xhr, url) => {
            if (url.includes('/api/projects')) {
              const token = localStorage.getItem('accessToken');
              if (token) {
                xhr.setRequestHeader('Authorization', `Bearer ${token}`);
              }
            }
          },
          maxBufferLength: 30,
          maxMaxBufferLength: 600,
          enableWorker: true,
          lowLatencyMode: false,
          backBufferLength: 90
        });

        // ERROR HANDLING & FALLBACK
        hls.on(Hls.Events.ERROR, (event, data) => {
          if (data.fatal) {
            console.warn('[VideoPlayer] HLS fatal error, falling back to MP4:', data);
            hls.destroy();
            // Fallback: Force backend to serve MP4
            if (src.includes('?')) {
              video.src = `${src}&format=mp4`;
            } else {
              video.src = `${src}?format=mp4`;
            }
            video.play().catch(() => { });
          }
        });

        hls.loadSource(src);
        hls.attachMedia(video);
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          // console.log('[VideoPlayer] HLS manifest parsed, playing...');
          if (autoPlay) video.play().catch(() => { });
        });
        return () => hls.destroy();
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        // Native HLS support (Safari)
        video.src = src;
        if (autoPlay) {
          video.addEventListener('loadedmetadata', () => {
            video.play().catch(() => { });
          });
        }
        // Native fallback listener
        video.onerror = () => {
          console.warn('[VideoPlayer] Native HLS error, falling back to MP4');
          if (video.src.includes('?')) {
            video.src = `${video.src}&format=mp4`;
          } else {
            video.src = `${video.src}?format=mp4`;
          }
        };
      }
    } else {
      // Standard MP4 or Fallback Mode
      video.src = src;
      if (autoPlay) video.play().catch(() => { });
    }
  }, [src, autoPlay]);

  return (
    <video
      ref={videoRef}
      poster={poster}
      className={className}
      controls
      playsInline
      {...props}
    />
  );
};

export default function VideoPlayer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoData, setVideoData] = useState<VideoData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorDetails, setErrorDetails] = useState<any>(null);

  const fetchProject = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const response = await api.get(`/projects/${id}`);
      const data = response.data;

      // Map backend data to frontend interface
      setVideoData({
        id: data.id,
        title: data.title,
        duration: `${data.scenes?.length || 0} scenes`,
        status: data.state,
        finalVideoUrl: data.finalVideoUrl || undefined,
        scenes: (data.scenes || []).map((s: any, idx: number) => ({
          id: s.id,
          number: s.orderIndex + 1,
          duration: s.duration + "s",
          description: s.promptText
        })),
        creditUsage: { fast: 0, quality: 0 }
      });
    } catch (error: any) {
      console.error("Failed to load project", error);
      if (error.response && error.response.data) {
        setErrorDetails(error.response.data);
      } else {
        setErrorDetails({ message: error.message });
      }
      toast({
        title: "Error",
        description: "Failed to load project details.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProject();
  }, [id]);

  const handleDeleteProject = async () => {
    if (!confirm("Are you sure you want to delete this project? This cannot be undone.")) return;

    try {
      await api.delete(`/projects/${id}`);
      toast({ title: "Project deleted", description: "The project has been permanently removed." });
      navigate("/dashboard");
    } catch (error) {
      console.error("Delete failed", error);
      toast({ title: "Delete failed", description: "Could not delete project.", variant: "destructive" });
    }
  };

  const handleDeleteScene = async (sceneId: string) => {
    if (!confirm("Delete this scene?")) return;

    try {
      await api.delete(`/scenes/${sceneId}`);
      toast({ title: "Scene deleted" });
      fetchProject(); // Refresh list
    } catch (error) {
      console.error("Delete scene failed", error);
      toast({ title: "Delete failed", description: "Could not delete scene.", variant: "destructive" });
    }
  };

  const handleMoveScene = async (index: number, direction: 'up' | 'down') => {
    if (!videoData) return;
    const newScenes = [...videoData.scenes];

    if (direction === 'up' && index > 0) {
      [newScenes[index], newScenes[index - 1]] = [newScenes[index - 1], newScenes[index]];
    } else if (direction === 'down' && index < newScenes.length - 1) {
      [newScenes[index], newScenes[index + 1]] = [newScenes[index + 1], newScenes[index]];
    } else {
      return;
    }

    // Optimistically update UI
    setVideoData({ ...videoData, scenes: newScenes });

    // Send new order to backend by updating each scene's orderIndex
    try {
      for (let i = 0; i < newScenes.length; i++) {
        await api.put(`/scenes/${newScenes[i].id}`, { orderIndex: i });
      }
    } catch (error) {
      console.error("Reorder failed", error);
      toast({ title: "Reorder failed", variant: "destructive" });
      fetchProject(); // Revert
    }
  };

  const handleDownload = async () => {
    if (!id) return;

    try {
      toast({ title: "Preparing download..." });

      // Request the special "attachment" link from backend
      const res = await api.get(`/projects/${id}/links?action=download`);
      const link = document.createElement('a');
      link.href = res.data.url;
      link.setAttribute('download', '');
      document.body.appendChild(link);
      link.click();
      link.remove();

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
    if (!id) return;
    const shareUrl = `${window.location.origin}/v/${id}`;

    // Show immediate feedback
    toast({ title: "Generating link..." });

    try {
      // Only use native share on mobile devices where it's reliably supported
      if (navigator.share && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
        await navigator.share({
          title: videoData?.title || 'Check out my AI Film!',
          text: 'I directed this with TechNovAI',
          url: shareUrl,
        });
      } else {
        throw new Error("Use clipboard fallback");
      }
    } catch (error) {
      // Fallback to clipboard for desktop or if share cancelled
      try {
        await navigator.clipboard.writeText(shareUrl);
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

  const handleResumeGeneration = async () => {
    if (!id) return;

    try {
      toast({
        title: "Resuming generation...",
        description: "Starting video generation for remaining scenes.",
      });

      await api.post(`/projects/${id}/generate`);

      toast({
        title: "Generation started!",
        description: "Your videos are being generated. This may take several minutes.",
      });

      // Navigate back to dashboard
      navigate("/dashboard");
    } catch (error: any) {
      console.error("Resume generation failed", error);
      toast({
        title: "Generation failed",
        description: error.response?.data?.error || "Could not start generation",
        variant: "destructive",
      });
    }
  };

  const handleGenerateAgain = async () => {
    if (!id || !confirm("This will restart video generation for all scenes. Continue?")) return;

    try {
      await handleResumeGeneration();
    } catch (error) {
      console.error("Generate again failed", error);
    }
  };

  const handleReEditPacing = () => {
    toast({
      title: "Coming soon",
      description: "Scene pacing editor will be available in the next update.",
    });
  };

  if (isLoading) return <div className="p-8 text-center animate-pulse">Loading project...</div>;
  if (!videoData) {
    return (
      <div className="p-8 text-center text-muted-foreground flex flex-col items-center">
        <h2 className="text-2xl font-bold text-destructive mb-4">Project Load Failed</h2>
        <p className="mb-4">We could not find the project you are looking for.</p>

        {errorDetails && (
          <div className="bg-slate-900 text-slate-50 p-6 rounded-lg font-mono text-sm max-w-lg w-full text-left">
            <p className="font-bold border-b border-slate-700 pb-2 mb-2">Debug Information</p>
            <div className="space-y-1">
              <p><span className="text-slate-400">URL Parameter ID:</span> <span className="text-yellow-400">"{id}"</span></p>
              <p><span className="text-slate-400">Backend Error:</span> <span className="text-red-400">"{errorDetails.error}"</span></p>
              {errorDetails.debug_id !== undefined && <p><span className="text-slate-400">Backend Received ID:</span> <span className="text-blue-400">"{errorDetails.debug_id}"</span></p>}
              {errorDetails.debug_user !== undefined && <p><span className="text-slate-400">Current User ID:</span> <span className="text-blue-400">"{errorDetails.debug_user}"</span></p>}
              {errorDetails.debug_count !== undefined && <p><span className="text-slate-400">DB Match Count:</span> <span className="text-blue-400">{errorDetails.debug_count}</span></p>}
            </div>
            <p className="mt-4 text-xs text-slate-500 italic">Please share this screenshot with support.</p>
          </div>
        )}

        <Button asChild className="mt-8">
          <Link to="/dashboard">Back to Dashboard</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6 animate-fade-in">
      {/* Back button */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" asChild className="focus-ring">
          <Link to="/dashboard">
            <ChevronLeft className="h-4 w-4" />
            Back to Projects
          </Link>
        </Button>
        <Button variant="destructive" size="sm" onClick={handleDeleteProject}>
          <Trash2 className="h-4 w-4 mr-2" />
          Delete Project
        </Button>
      </div>

      <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Video player */}
        <div className="lg:col-span-2 space-y-4">
          <Card variant="glass" className="overflow-hidden">
            <div className="relative aspect-video bg-muted group">
              {/* Video Player */}
              {isPlaying && id ? (
                <HlsPlayer
                  src={`/api/projects/${id}/stream?token=${localStorage.getItem('accessToken')}`}
                  poster="/placeholder.png"
                  autoPlay
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : (
                <>
                  {/* Placeholder for video */}
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    {['VIDEO_GENERATION', 'POST_PROCESSING', 'QUEUED'].includes(videoData.status) ? (
                      <div className="flex flex-col items-center justify-center animate-pulse">
                        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-primary/20 flex items-center justify-center mb-4">
                          <RefreshCw className="h-6 w-6 sm:h-8 sm:w-8 text-primary animate-spin" />
                        </div>
                        <p className="text-primary text-sm font-medium">
                          Generating Video...
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">This may take a few minutes</p>
                      </div>
                    ) : (
                      <button
                        onClick={() => setIsPlaying(true)}
                        className="group/btn flex flex-col items-center justify-center focus:outline-none"
                        aria-label="Play video"
                      >
                        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-primary/20 backdrop-blur-sm flex items-center justify-center mb-4 transition-all duration-300 group-hover/btn:scale-110 group-hover/btn:bg-primary/30 group-focus-visible/btn:ring-2 group-focus-visible/btn:ring-primary">
                          <Play className="h-6 w-6 sm:h-8 sm:w-8 text-primary ml-1" />
                        </div>
                        <p className="text-white text-sm font-medium transition-colors group-hover/btn:text-primary">
                          Preview Project
                        </p>
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </Card>

          {/* Video info and actions */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-display font-bold">{videoData.title}</h1>
              <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {videoData.duration}
                </span>
                <Badge variant="completed">Completed</Badge>
                <Badge variant="destructive" className="ml-2">Debug V2</Badge>
              </div>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Button variant="outline" onClick={handleShare} className="flex-1 sm:flex-none focus-ring transition-transform hover:scale-105">
                <Share2 className="h-4 w-4" />
                <span className="sm:inline">Share</span>
              </Button>
              <Button
                variant="hero"
                className="flex-1 sm:flex-none transition-transform hover:scale-105"
                onClick={handleDownload}
                disabled={!videoData.finalVideoUrl}
              >
                <Download className="h-4 w-4" />
                <span className="sm:inline">Download</span>
              </Button>
            </div>
          </div>

          {/* Edit options */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4">
            {[
              {
                icon: RefreshCw,
                label: "Re-edit Pacing",
                sub: "Adjust timing",
                onClick: handleReEditPacing
              },
              {
                icon: Play,
                label: "Resume Generation",
                sub: "Continue where left off",
                onClick: handleResumeGeneration
              },
              {
                icon: RefreshCw,
                label: "Generate Again",
                sub: "New variation",
                onClick: handleGenerateAgain
              },
            ].map((item, index) => (
              <Card
                key={index}
                variant="interactive"
                className="p-3 sm:p-4 text-center hover-lift card-glow-hover cursor-pointer focus-ring"
                tabIndex={0}
                role="button"
                aria-label={item.label}
                onClick={item.onClick}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    item.onClick();
                  }
                }}
              >
                <item.icon className="h-4 w-4 sm:h-5 sm:w-5 mx-auto mb-2 text-primary" />
                <div className="font-medium text-xs sm:text-sm">{item.label}</div>
                <div className="text-xs text-muted-foreground mt-1 hidden sm:block">{item.sub}</div>
              </Card>
            ))}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4 sm:space-y-6">
          {/* Credit usage */}
          <Card variant="glass">
            <CardHeader>
              <CardTitle className="text-lg">Credit Usage</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 transition-colors hover:bg-secondary/50">
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-warning" />
                  <span className="text-sm">Fast Seconds</span>
                </div>
                <span className="font-semibold">{videoData.creditUsage.fast}s</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 transition-colors hover:bg-secondary/50">
                <div className="flex items-center gap-2">
                  <Gem className="h-4 w-4 text-info" />
                  <span className="text-sm">Quality Seconds</span>
                </div>
                <span className="font-semibold">{videoData.creditUsage.quality}s</span>
              </div>
            </CardContent>
          </Card>

          {/* Scene breakdown */}
          <Card variant="glass">
            <CardHeader>
              <CardTitle className="text-lg">Scene Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {videoData.scenes.map((scene, index) => (
                <div
                  key={scene.id}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary/30 transition-colors group"
                >
                  <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" className="h-4 w-4" onClick={() => handleMoveScene(index, 'up')}>
                      <ArrowUp className="h-3 w-3" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-4 w-4" onClick={() => handleMoveScene(index, 'down')}>
                      <ArrowDown className="h-3 w-3" />
                    </Button>
                  </div>
                  <Badge variant="outline" className="shrink-0">
                    {index + 1}
                  </Badge>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm truncate">{scene.description}</div>
                    <div className="text-xs text-muted-foreground">{scene.duration}</div>
                  </div>
                  <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive" onClick={() => handleDeleteScene(scene.id)}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
