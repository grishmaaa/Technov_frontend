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

const mockScenes = [
  { number: 1, duration: "8s", description: "Establishing shot of the city skyline" },
  { number: 2, duration: "6s", description: "Protagonist walking through market" },
  { number: 3, duration: "10s", description: "Close-up of weathered hand" },
  { number: 4, duration: "12s", description: "Tracking through alleyways" },
  { number: 5, duration: "8s", description: "Final confrontation scene" },
];

export default function VideoPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Back button */}
      <Button variant="ghost" asChild>
        <Link to="/dashboard">
          <ChevronLeft className="h-4 w-4" />
          Back to Projects
        </Link>
      </Button>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Video player */}
        <div className="lg:col-span-2 space-y-4">
          <Card variant="glass" className="overflow-hidden">
            <div className="relative aspect-video bg-muted">
              {/* Placeholder for video */}
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-card to-background">
                <div className="text-center">
                  <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                    {isPlaying ? (
                      <Pause className="h-8 w-8 text-primary" />
                    ) : (
                      <Play className="h-8 w-8 text-primary ml-1" />
                    )}
                  </div>
                  <p className="text-muted-foreground">Video preview</p>
                </div>
              </div>

              {/* Play button overlay */}
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="absolute inset-0 flex items-center justify-center group"
              >
                <div className="w-20 h-20 rounded-full bg-primary/20 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  {isPlaying ? (
                    <Pause className="h-8 w-8 text-primary" />
                  ) : (
                    <Play className="h-8 w-8 text-primary ml-1" />
                  )}
                </div>
              </button>

              {/* Progress bar */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-secondary">
                <div className="h-full w-1/3 bg-primary" />
              </div>
            </div>
          </Card>

          {/* Video info and actions */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-display font-bold">The Last Sunset</h1>
              <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  1:32
                </span>
                <Badge variant="completed">Completed</Badge>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline">
                <Share2 className="h-4 w-4" />
                Share
              </Button>
              <Button variant="hero">
                <Download className="h-4 w-4" />
                Download
              </Button>
            </div>
          </div>

          {/* Edit options */}
          <div className="grid grid-cols-3 gap-4">
            <Card variant="interactive" className="p-4 text-center">
              <RefreshCw className="h-5 w-5 mx-auto mb-2 text-primary" />
              <div className="font-medium text-sm">Re-edit Pacing</div>
              <div className="text-xs text-muted-foreground mt-1">Adjust timing</div>
            </Card>
            <Card variant="interactive" className="p-4 text-center">
              <Palette className="h-5 w-5 mx-auto mb-2 text-primary" />
              <div className="font-medium text-sm">Change Style</div>
              <div className="text-xs text-muted-foreground mt-1">Try different looks</div>
            </Card>
            <Card variant="interactive" className="p-4 text-center">
              <RefreshCw className="h-5 w-5 mx-auto mb-2 text-primary" />
              <div className="font-medium text-sm">Generate Again</div>
              <div className="text-xs text-muted-foreground mt-1">New variation</div>
            </Card>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Credit usage */}
          <Card variant="glass">
            <CardHeader>
              <CardTitle className="text-lg">Credit Usage</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/30">
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-warning" />
                  <span className="text-sm">Fast Seconds</span>
                </div>
                <span className="font-semibold">45s</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/30">
                <div className="flex items-center gap-2">
                  <Gem className="h-4 w-4 text-info" />
                  <span className="text-sm">Quality Seconds</span>
                </div>
                <span className="font-semibold">47s</span>
              </div>
            </CardContent>
          </Card>

          {/* Scene breakdown */}
          <Card variant="glass">
            <CardHeader>
              <CardTitle className="text-lg">Scene Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {mockScenes.map((scene) => (
                <div
                  key={scene.number}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary/30 transition-colors cursor-pointer"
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
