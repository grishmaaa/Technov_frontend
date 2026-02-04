import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollText, RefreshCw, Clock, Camera, Sparkles, Film } from "lucide-react";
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
      <div className="h-full flex flex-col items-center justify-center text-center">
        {/* Floating Icon */}
        <div className="relative mb-8">
          <div className="w-32 h-32 rounded-3xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center animate-float">
            <Film className="h-16 w-16 text-primary/60" />
          </div>
          <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-primary/30 animate-pulse-slow" />
          <div className="absolute -bottom-3 -left-3 w-6 h-6 rounded-full bg-accent/30 animate-pulse-slow" style={{ animationDelay: "0.5s" }} />
        </div>

        <h2 className="text-3xl md:text-4xl font-display font-bold mb-4 bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">
          Your Story Awaits
        </h2>
        <p className="text-muted-foreground max-w-md text-lg leading-relaxed">
          Enter your concept on the left and watch as AI transforms it into cinematic scenes.
        </p>

        {/* Decorative Elements */}
        <div className="mt-12 flex items-center gap-4 text-muted-foreground/40">
          <div className="w-16 h-px bg-gradient-to-r from-transparent to-muted-foreground/30" />
          <Sparkles className="h-4 w-4" />
          <div className="w-16 h-px bg-gradient-to-l from-transparent to-muted-foreground/30" />
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="mb-6 lg:mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <ScrollText className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-2xl lg:text-3xl font-display font-bold">Scene Breakdown</h2>
            <p className="text-sm text-muted-foreground">{scenes.length} scenes generated</p>
          </div>
        </div>
      </div>

      {/* Scenes Grid - Scrollable */}
      <div className="flex-1 overflow-y-auto pr-2 -mr-2">
        <div className="grid gap-4">
          {scenes.map((scene, index) => (
            <div
              key={scene.id}
              className={cn(
                "group relative p-5 rounded-2xl transition-all duration-500",
                "bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-sm",
                "border border-border/50 hover:border-primary/30",
                "hover:shadow-lg hover:shadow-primary/5",
                isActive && "animate-fade-in"
              )}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-start gap-4">
                {/* Scene Number - Large */}
                <div className="flex-shrink-0 w-14 h-14 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                  <span className="text-xl font-display font-bold text-primary">
                    {String(scene.number).padStart(2, '0')}
                  </span>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary" className="text-xs bg-muted/50">
                      <Camera className="h-3 w-3 mr-1" />
                      {scene.shotType}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      <Clock className="h-3 w-3 mr-1" />
                      {scene.duration}
                    </Badge>
                  </div>
                  <p className="text-sm text-foreground/80 leading-relaxed line-clamp-2">
                    {scene.description}
                  </p>
                </div>

                {/* Regenerate Button */}
                <Button
                  variant="ghost"
                  size="icon"
                  className="opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-primary/10"
                  onClick={() => onRegenerateScene(scene.id)}
                >
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
