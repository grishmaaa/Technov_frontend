import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Download, Share2, ExternalLink, Play, Crown } from "lucide-react";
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
      <div className="h-full flex flex-col items-center justify-center text-center">
        {/* Floating Icon */}
        <div className="relative mb-8">
          <div className="w-32 h-32 rounded-3xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center animate-float">
            <Crown className="h-16 w-16 text-primary/60" />
          </div>
        </div>

        <h2 className="text-3xl md:text-4xl font-display font-bold mb-4 bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">
          Almost There
        </h2>
        <p className="text-muted-foreground max-w-md text-lg">
          Your masterpiece will appear here once rendering completes.
        </p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col items-center justify-center">
      {/* Success Badge */}
      <div className={cn(
        "mb-6 flex items-center gap-2 px-4 py-2 rounded-full",
        "bg-gradient-to-r from-primary/20 to-accent/20",
        "border border-primary/30",
        isActive && "animate-scale-in"
      )}>
        <Sparkles className="h-4 w-4 text-primary" />
        <span className="text-sm font-medium">Your Film is Ready</span>
      </div>

      {/* Video Player - Premium */}
      <div className={cn(
        "relative w-full max-w-4xl rounded-2xl overflow-hidden",
        "bg-black shadow-2xl shadow-primary/10",
        "ring-2 ring-primary/20",
        isActive && "animate-fade-in"
      )}>
        <div className="aspect-video">
          <video
            src={videoUrl}
            controls
            autoPlay
            playsInline
            className="w-full h-full object-contain"
          />
        </div>

        {/* Glow Effect */}
        <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20 rounded-2xl blur-xl -z-10 opacity-50" />
      </div>

      {/* Action Buttons */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <Button
          variant="hero"
          size="lg"
          onClick={handleDownload}
          className="gap-2 px-8 glow"
        >
          <Download className="h-5 w-5" />
          Download
        </Button>
        <Button
          variant="outline"
          size="lg"
          onClick={handleShare}
          className="gap-2 px-8 glass border-primary/30 hover:bg-primary/10"
        >
          <Share2 className="h-5 w-5" />
          Share
        </Button>
      </div>

      {/* Social Formats */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
        {["TikTok", "Instagram", "YouTube Shorts", "YouTube 16:9"].map((format) => (
          <Badge
            key={format}
            variant="secondary"
            className="cursor-pointer px-4 py-1.5 hover:bg-primary/20 transition-colors"
          >
            {format}
          </Badge>
        ))}
      </div>

      {/* View Project Link */}
      <Button
        variant="link"
        className="mt-6 text-muted-foreground hover:text-primary"
        onClick={() => projectId && navigate(`/dashboard/project/${projectId}`)}
      >
        <ExternalLink className="h-4 w-4 mr-2" />
        View Full Project
      </Button>
    </div>
  );
}
