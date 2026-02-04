import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollText, RefreshCw, Clock, Camera, Sparkles, Film, Edit3 } from "lucide-react";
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
      <div className="h-full flex flex-col items-center justify-center text-center px-4">
        {/* Floating Icon with glow */}
        <div className="relative mb-10">
          <div className="w-36 h-36 rounded-3xl glass-card flex items-center justify-center animate-float">
            <Film className="h-16 w-16 text-primary" />
          </div>
          {/* Glow effect */}
          <div className="absolute inset-0 rounded-3xl bg-primary/20 blur-2xl -z-10 animate-pulse-slow" />
          {/* Floating particles */}
          <div className="absolute -top-3 -right-3 w-6 h-6 rounded-full bg-gradient-to-br from-primary to-accent animate-pulse-slow" />
          <div className="absolute -bottom-4 -left-4 w-4 h-4 rounded-full bg-accent/60 animate-pulse-slow" style={{ animationDelay: "0.7s" }} />
          <div className="absolute top-1/2 -left-6 w-3 h-3 rounded-full bg-primary/40 animate-pulse-slow" style={{ animationDelay: "1.2s" }} />
        </div>

        <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">
          <span className="text-gradient">Your Story</span>
          <span className="text-foreground/80"> Awaits</span>
        </h2>
        <p className="text-muted-foreground max-w-md text-lg leading-relaxed">
          Enter your concept on the left and watch as AI transforms it into cinematic scenes.
        </p>

        {/* Decorative line */}
        <div className="mt-12 flex items-center gap-4 text-muted-foreground/40">
          <div className="w-20 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
          <Sparkles className="h-5 w-5 text-primary/50" />
          <div className="w-20 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="mb-6 lg:mb-8">
        <div className="flex items-center gap-4 mb-2">
          <div className="w-12 h-12 rounded-2xl glass-card flex items-center justify-center glow-subtle">
            <ScrollText className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h2 className="text-2xl lg:text-3xl font-display font-bold">
              <span className="text-gradient">Script</span> Generated
            </h2>
            <p className="text-sm text-muted-foreground">{scenes.length} cinematic scenes ready</p>
          </div>
        </div>
      </div>

      {/* Scenes List - Scrollable */}
      <div className="flex-1 overflow-y-auto pr-2 -mr-2 space-y-3">
        {scenes.map((scene, index) => (
          <div
            key={scene.id}
            className={cn(
              "group relative p-5 rounded-2xl transition-all duration-300",
              "glass-card-hover",
              isActive && "animate-fade-in"
            )}
            style={{ animationDelay: `${index * 80}ms` }}
          >
            <div className="flex items-start gap-4">
              {/* Scene Number - Kling Style */}
              <div className="flex-shrink-0 w-14 h-14 rounded-xl bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center border border-primary/20">
                <span className="text-xl font-display font-bold text-gradient">
                  {String(scene.number).padStart(2, '0')}
                </span>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2.5">
                  <Badge className="text-xs bg-primary/20 text-primary border-primary/30 hover:bg-primary/30">
                    <Camera className="h-3 w-3 mr-1" />
                    {scene.shotType}
                  </Badge>
                  <Badge variant="outline" className="text-xs border-border/50">
                    <Clock className="h-3 w-3 mr-1" />
                    {scene.duration}
                  </Badge>
                </div>
                <p className="text-sm text-foreground/80 leading-relaxed line-clamp-2">
                  {scene.description}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 hover:bg-muted/50"
                >
                  <Edit3 className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 hover:bg-primary/20 hover:text-primary"
                  onClick={() => onRegenerateScene(scene.id)}
                >
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
