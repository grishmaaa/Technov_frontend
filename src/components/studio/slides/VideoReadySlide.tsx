import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Download, Share2, Play, ExternalLink } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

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
        description: "Failed to download the video.",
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
          description: "Anyone with this link can watch your film.",
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Share failed",
        description: "Please copy the URL from your browser.",
      });
    }
  };

  const handleViewProject = () => {
    if (projectId) {
      navigate(`/dashboard/project/${projectId}`);
    }
  };

  if (!videoUrl) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center">
        <Sparkles className="h-16 w-16 text-muted-foreground/30 mb-4" />
        <h3 className="text-lg font-semibold text-muted-foreground">Video Processing</h3>
        <p className="text-sm text-muted-foreground/70 mt-2">
          Your video will appear here once rendering is complete.
        </p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Success Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent mb-4 animate-glow-pulse">
          <Sparkles className="h-8 w-8 text-white" />
        </div>
        <h3 className="text-xl font-display font-bold">Your Film is Ready!</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Cinematic AI magic, complete.
        </p>
      </div>

      {/* Video Player */}
      <Card className="overflow-hidden border-2 border-primary/20 glow">
        <div className="relative aspect-video bg-black">
          <video
            src={videoUrl}
            controls
            autoPlay
            playsInline
            className="w-full h-full object-contain"
          />
        </div>
      </Card>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <Button variant="hero" size="lg" onClick={handleDownload} className="gap-2">
          <Download className="h-4 w-4" />
          Download
        </Button>
        <Button variant="outline" size="lg" onClick={handleShare} className="gap-2">
          <Share2 className="h-4 w-4" />
          Share
        </Button>
      </div>

      {/* Social Formats */}
      <Card className="bg-card/50">
        <CardContent className="p-4">
          <h4 className="text-sm font-medium mb-3">Download for Social</h4>
          <div className="flex gap-2 flex-wrap">
            <Badge variant="secondary" className="cursor-pointer hover:bg-primary/20 transition-colors">
              TikTok 9:16
            </Badge>
            <Badge variant="secondary" className="cursor-pointer hover:bg-primary/20 transition-colors">
              Instagram Reels
            </Badge>
            <Badge variant="secondary" className="cursor-pointer hover:bg-primary/20 transition-colors">
              YouTube Shorts
            </Badge>
            <Badge variant="secondary" className="cursor-pointer hover:bg-primary/20 transition-colors">
              YouTube 16:9
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* View Full Project */}
      <Button
        variant="ghost"
        className="w-full gap-2 text-muted-foreground"
        onClick={handleViewProject}
      >
        <ExternalLink className="h-4 w-4" />
        View Full Project Details
      </Button>
    </div>
  );
}
