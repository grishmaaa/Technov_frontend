import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Download, Share2, ExternalLink, Crown, Play } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

interface VideoReadySlideProps {
  videoUrl?: string;
  projectId?: string;
  isActive: boolean;
}

export function VideoReadySlide({ videoUrl, projectId, isActive }: VideoReadySlideProps) {
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleDownload = async () => {
    if (!projectId) return;
    try {
      toast({ title: "Preparing download..." });
      const res = await api.get(`/projects/${projectId}/links?action=download`);
      window.location.href = res.data.url;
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
      } else {
        await navigator.clipboard.writeText(shareUrl);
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
            <video
              src={videoUrl}
              controls
              autoPlay
              playsInline
              className="w-full h-full object-contain"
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
