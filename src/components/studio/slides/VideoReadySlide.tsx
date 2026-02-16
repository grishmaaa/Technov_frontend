import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Download, Share2, ExternalLink, Crown, Play } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { trackEvent } from "@/lib/posthog";

import { useRef, useEffect } from "react";
import Hls from "hls.js";

interface VideoReadySlideProps {
  videoUrl?: string;
  projectId?: string;
  isActive: boolean;
}

const HlsPlayer = ({ src, className, autoPlay, ...props }: any) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;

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
            console.warn('[HlsPlayer] HLS fatal error, falling back to MP4:', data);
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
          console.warn('[HlsPlayer] Native HLS error, falling back to MP4');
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
      className={className}
      controls
      playsInline
      {...props}
    />
  );
};

export function VideoReadySlide({ videoUrl, projectId, isActive }: VideoReadySlideProps) {
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleDownload = async () => {
    if (!projectId) return;
    try {
      toast({ title: "Preparing download..." });
      const res = await api.get(`/projects/${projectId}/links?action=download`);
      window.location.href = res.data.url;
      trackEvent('video_downloaded', { project_id: projectId });
      toast({ title: "Download started!" });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Download failed",
        description: "Please try again.",
      });
    }
  };

  const handleShare = async () => {
    if (!projectId) return;
    const shareUrl = `${window.location.origin}/v/${projectId}`;

    try {
      if (navigator.share && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
        await navigator.share({ title: "My AI Film", url: shareUrl });
        trackEvent('video_shared', { project_id: projectId, method: 'native_share' });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        trackEvent('video_shared', { project_id: projectId, method: 'clipboard' });
        toast({
          title: "Link copied!",
          description: "Share your masterpiece with the world.",
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Share failed",
      });
    }
  };

  if (!videoUrl) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center px-4">
        {/* Floating Icon */}
        <div className="relative mb-10">
          <div className="w-36 h-36 rounded-3xl glass-card flex items-center justify-center animate-float">
            <Crown className="h-16 w-16 text-primary" />
          </div>
          {/* Glow effect */}
          <div className="absolute inset-0 rounded-3xl bg-primary/20 blur-2xl -z-10 animate-pulse-slow" />
          <div className="absolute -top-3 -right-3 w-6 h-6 rounded-full bg-gradient-to-br from-primary to-accent animate-pulse-slow" />
        </div>

        <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">
          <span className="text-gradient">Almost</span>
          <span className="text-foreground/80"> There</span>
        </h2>
        <p className="text-muted-foreground max-w-md text-lg leading-relaxed">
          Your masterpiece will appear here once rendering completes.
        </p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col items-center justify-center">
      {/* Success Badge */}
      <div className={cn(
        "mb-6 flex items-center gap-2 px-5 py-2.5 rounded-full glass-card glow-subtle",
        isActive && "animate-scale-in"
      )}>
        <Sparkles className="h-4 w-4 text-primary" />
        <span className="text-sm font-medium text-gradient">Your Film is Ready</span>
      </div>

      {/* Video Player - Premium Kling Style */}
      <div className={cn(
        "relative w-full max-w-4xl rounded-2xl overflow-hidden",
        isActive && "animate-fade-in"
      )}>
        {/* Glow border effect */}
        <div className="absolute -inset-0.5 bg-gradient-to-r from-primary via-accent to-primary rounded-2xl blur opacity-50 animate-pulse-slow" />

        {/* Video container */}
        <div className="relative rounded-2xl overflow-hidden glass-card">
          <div className="aspect-video bg-black">
            {/* HLS Player Implementation */}
            <HlsPlayer
              src={videoUrl}
              className="w-full h-full object-contain"
              autoPlay
            />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <button
          onClick={handleDownload}
          className="btn-kling px-8 py-3 rounded-xl flex items-center gap-2 text-base"
        >
          <Download className="h-5 w-5" />
          Download
        </button>
        <button
          onClick={handleShare}
          className="px-8 py-3 rounded-xl glass-card flex items-center gap-2 text-base font-medium transition-all duration-200 hover:bg-primary/10 border border-primary/30"
        >
          <Share2 className="h-5 w-5" />
          Share
        </button>
      </div>

      {/* Social Formats */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
        {["TikTok", "Instagram", "YouTube Shorts", "YouTube 16:9"].map((format) => (
          <button
            key={format}
            className="px-4 py-2 rounded-full glass-card text-sm font-medium transition-all duration-200 hover:bg-primary/20 hover:border-primary/30"
          >
            {format}
          </button>
        ))}
      </div>

      {/* View Project Link */}
      <button
        className="mt-8 flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
        onClick={() => projectId && navigate(`/dashboard/project/${projectId}`)}
      >
        <ExternalLink className="h-4 w-4" />
        View Full Project
      </button>
    </div>
  );
}
