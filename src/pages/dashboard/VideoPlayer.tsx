import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
} from "lucide-react";
import { Link } from "react-router-dom";

// API placeholder - video data
interface VideoData {
  id: string;
  title: string;
  duration: string;
  status: string;
  scenes: { number: number; duration: string; description: string }[];
  creditUsage: { fast: number; quality: number };
}

const mockVideoData: VideoData = {
  id: "new",
  title: "The Last Sunset",
  duration: "1:32",
  status: "completed",
  scenes: [
    { number: 1, duration: "8s", description: "Establishing shot of the city skyline" },
    { number: 2, duration: "6s", description: "Protagonist walking through market" },
    { number: 3, duration: "10s", description: "Close-up of weathered hand" },
    { number: 4, duration: "12s", description: "Tracking through alleyways" },
    { number: 5, duration: "8s", description: "Final confrontation scene" },
  ],
  creditUsage: { fast: 45, quality: 47 },
};

export default function VideoPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoData] = useState<VideoData>(mockVideoData);

  return (
    <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6 animate-fade-in">
      {/* Back button */}
      <Button variant="ghost" asChild className="focus-ring">
        <Link to="/dashboard">
          <ChevronLeft className="h-4 w-4" />
          Back to Projects
        </Link>
      </Button>

      <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Video player */}
        <div className="lg:col-span-2 space-y-4">
          <Card variant="glass" className="overflow-hidden">
            <div className="relative aspect-video bg-muted">
              {/* Placeholder for video */}
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-card to-background">
                <div className="text-center">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4 transition-transform hover:scale-110">
                    {isPlaying ? (
                      <Pause className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                    ) : (
                      <Play className="h-6 w-6 sm:h-8 sm:w-8 text-primary ml-1" />
                    )}
                  </div>
                  <p className="text-muted-foreground text-sm">Video preview</p>
                </div>
              </div>

              {/* Play button overlay */}
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="absolute inset-0 flex items-center justify-center group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                aria-label={isPlaying ? "Pause video" : "Play video"}
              >
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-primary/20 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:scale-110">
                  {isPlaying ? (
                    <Pause className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  ) : (
                    <Play className="h-6 w-6 sm:h-8 sm:w-8 text-primary ml-1" />
                  )}
                </div>
              </button>

              {/* Progress bar */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-secondary">
                <div className="h-full w-1/3 bg-primary transition-all duration-300" />
              </div>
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
              </div>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Button variant="outline" className="flex-1 sm:flex-none focus-ring transition-transform hover:scale-105">
                <Share2 className="h-4 w-4" />
                <span className="sm:inline">Share</span>
              </Button>
              <Button variant="hero" className="flex-1 sm:flex-none transition-transform hover:scale-105">
                <Download className="h-4 w-4" />
                <span className="sm:inline">Download</span>
              </Button>
            </div>
          </div>

          {/* Edit options */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4">
            {[
              { icon: RefreshCw, label: "Re-edit Pacing", sub: "Adjust timing" },
              { icon: Palette, label: "Change Style", sub: "Try different looks" },
              { icon: RefreshCw, label: "Generate Again", sub: "New variation" },
            ].map((item, index) => (
              <Card 
                key={index}
                variant="interactive" 
                className="p-3 sm:p-4 text-center hover-lift card-glow-hover cursor-pointer focus-ring"
                tabIndex={0}
                role="button"
                aria-label={item.label}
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
              {videoData.scenes.map((scene) => (
                <div
                  key={scene.number}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary/30 transition-colors cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`Scene ${scene.number}: ${scene.description}`}
                >
                  <Badge variant="outline" className="shrink-0">
                    {scene.number}
                  </Badge>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm truncate">{scene.description}</div>
                    <div className="text-xs text-muted-foreground">{scene.duration}</div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
