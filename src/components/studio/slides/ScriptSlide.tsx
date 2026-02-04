import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollText, RefreshCw, Clock, Camera } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SceneData {
  id: string;
  number: number;
  description: string;
  duration: string;
  shotType: string;
}

interface ScriptSlideProps {
  scenes: SceneData[];
  onRegenerateScene: (sceneId: string) => void;
  isActive: boolean;
}

export function ScriptSlide({ scenes, onRegenerateScene, isActive }: ScriptSlideProps) {
  if (scenes.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center">
        <ScrollText className="h-16 w-16 text-muted-foreground/30 mb-4" />
        <h3 className="text-lg font-semibold text-muted-foreground">No Script Yet</h3>
        <p className="text-sm text-muted-foreground/70 mt-2 max-w-sm">
          Configure your settings on the left and click "Generate Film" to create your AI-powered script.
        </p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-display font-bold flex items-center gap-2">
            <ScrollText className="h-5 w-5 text-primary" />
            Scene Breakdown
          </h3>
          <p className="text-sm text-muted-foreground">
            Review and edit your {scenes.length} scenes before rendering
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {scenes.map((scene, index) => (
          <Card
            key={scene.id}
            className={cn(
              "group relative overflow-hidden transition-all duration-300 hover:border-primary/50",
              "bg-card/50 border-border"
            )}
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-4">
                {/* Scene Number */}
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <span className="text-sm font-bold text-primary">{scene.number}</span>
                </div>

                {/* Scene Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline" className="text-xs">
                      <Camera className="h-3 w-3 mr-1" />
                      {scene.shotType}
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      <Clock className="h-3 w-3 mr-1" />
                      {scene.duration}
                    </Badge>
                  </div>
                  <p className="text-sm text-foreground/80 leading-relaxed">
                    {scene.description}
                  </p>
                </div>

                {/* Actions */}
                <Button
                  variant="ghost"
                  size="icon"
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => onRegenerateScene(scene.id)}
                >
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
