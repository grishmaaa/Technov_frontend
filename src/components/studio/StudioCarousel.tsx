import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { ScriptSlide } from "./slides/ScriptSlide";
import { CharactersSlide } from "./slides/CharactersSlide";
import { RenderingSlide } from "./slides/RenderingSlide";
import { VideoReadySlide } from "./slides/VideoReadySlide";

export interface SceneData {
  id: string;
  number: number;
  description: string;
  duration: string;
  shotType: string;
}

export interface CharacterData {
  id: string;
  name: string;
  imageUrl?: string;
  description: string;
  approved: boolean;
}

export interface RenderProgress {
  currentScene: number;
  totalScenes: number;
  percent: number;
  status: string;
  previewClips: { sceneId: string; url: string }[];
}

interface StudioCarouselProps {
  currentSlide: number;
  onSlideChange: (slide: number) => void;
  scenes: SceneData[];
  characters: CharacterData[];
  renderProgress: RenderProgress;
  finalVideoUrl?: string;
  projectId?: string;
  onApproveScenes: () => void;
  onRegenerateScene: (sceneId: string) => void;
  onApproveCharacter: (characterId: string) => void;
  onRegenerateCharacter: (characterId: string) => void;
  isApprovingScenes: boolean;
}

const slideLabels = ["Script", "Characters", "Rendering", "Complete"];

export function StudioCarousel({
  currentSlide,
  onSlideChange,
  scenes,
  characters,
  renderProgress,
  finalVideoUrl,
  projectId,
  onApproveScenes,
  onRegenerateScene,
  onApproveCharacter,
  onRegenerateCharacter,
  isApprovingScenes,
}: StudioCarouselProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState(0);

  const hasCharacters = characters.length > 0;
  const canGoNext = currentSlide < 3 && (
    (currentSlide === 0 && scenes.length > 0) ||
    (currentSlide === 1 && characters.every(c => c.approved)) ||
    (currentSlide === 2 && finalVideoUrl)
  );
  const canGoPrev = currentSlide > 0;

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart(e.clientX);
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setIsDragging(false);
    const diff = e.clientX - dragStart;
    if (diff > 100 && canGoPrev) {
      onSlideChange(currentSlide - 1);
    } else if (diff < -100 && canGoNext) {
      if (currentSlide === 0) onApproveScenes();
      else onSlideChange(currentSlide + 1);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true);
    setDragStart(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!isDragging) return;
    setIsDragging(false);
    const diff = e.changedTouches[0].clientX - dragStart;
    if (diff > 80 && canGoPrev) {
      onSlideChange(currentSlide - 1);
    } else if (diff < -80 && canGoNext) {
      if (currentSlide === 0) onApproveScenes();
      else onSlideChange(currentSlide + 1);
    }
  };

  return (
    <div className="h-full flex flex-col relative overflow-hidden bg-gradient-to-br from-background via-background to-primary/5">
      {/* Ambient Glow Effects */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-1/2 -right-1/2 w-full h-full bg-gradient-radial from-primary/10 via-transparent to-transparent opacity-50 animate-pulse-slow" />
        <div className="absolute -bottom-1/2 -left-1/2 w-full h-full bg-gradient-radial from-accent/10 via-transparent to-transparent opacity-30 animate-pulse-slow" style={{ animationDelay: "1s" }} />
      </div>

      {/* Slide Counter - Floating */}
      <div className="absolute top-6 right-6 z-20">
        <div className="glass px-4 py-2 rounded-full flex items-center gap-3">
          <span className="text-2xl font-display font-bold text-primary">{String(currentSlide + 1).padStart(2, '0')}</span>
          <span className="text-muted-foreground">/</span>
          <span className="text-sm text-muted-foreground">04</span>
        </div>
      </div>

      {/* Main Slide Area */}
      <div
        className="flex-1 relative cursor-grab active:cursor-grabbing select-none"
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => setIsDragging(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Slides Container */}
        <div
          className="absolute inset-0 flex transition-transform duration-700 ease-out"
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        >
          {/* Slide 1: Script */}
          <div className="w-full h-full flex-shrink-0 p-6 lg:p-10">
            <ScriptSlide
              scenes={scenes}
              onRegenerateScene={onRegenerateScene}
              isActive={currentSlide === 0}
            />
          </div>

          {/* Slide 2: Characters */}
          <div className="w-full h-full flex-shrink-0 p-6 lg:p-10">
            <CharactersSlide
              characters={characters}
              onApprove={onApproveCharacter}
              onRegenerate={onRegenerateCharacter}
              isActive={currentSlide === 1}
            />
          </div>

          {/* Slide 3: Rendering */}
          <div className="w-full h-full flex-shrink-0 p-6 lg:p-10">
            <RenderingSlide
              progress={renderProgress}
              isActive={currentSlide === 2}
            />
          </div>

          {/* Slide 4: Video Ready */}
          <div className="w-full h-full flex-shrink-0 p-6 lg:p-10">
            <VideoReadySlide
              videoUrl={finalVideoUrl}
              projectId={projectId}
              isActive={currentSlide === 3}
            />
          </div>
        </div>

        {/* Navigation Arrows - Floating */}
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            "absolute left-4 top-1/2 -translate-y-1/2 z-10 h-12 w-12 rounded-full glass border-0 transition-all duration-300",
            canGoPrev ? "opacity-100 hover:scale-110 hover:bg-primary/20" : "opacity-0 pointer-events-none"
          )}
          onClick={() => canGoPrev && onSlideChange(currentSlide - 1)}
        >
          <ChevronLeft className="h-6 w-6" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className={cn(
            "absolute right-4 top-1/2 -translate-y-1/2 z-10 h-12 w-12 rounded-full glass border-0 transition-all duration-300",
            (canGoNext || (currentSlide === 0 && scenes.length > 0)) ? "opacity-100 hover:scale-110 hover:bg-primary/20" : "opacity-0 pointer-events-none"
          )}
          onClick={() => {
            if (currentSlide === 0 && scenes.length > 0) onApproveScenes();
            else if (canGoNext) onSlideChange(currentSlide + 1);
          }}
        >
          <ChevronRight className="h-6 w-6" />
        </Button>
      </div>

      {/* Bottom Navigation Bar */}
      <div className="relative z-10 px-6 py-5 flex items-center justify-between">
        {/* Progress Dots */}
        <div className="flex items-center gap-3">
          {[0, 1, 2, 3].map((i) => (
            <button
              key={i}
              onClick={() => i < currentSlide && onSlideChange(i)}
              className={cn(
                "relative h-2 rounded-full transition-all duration-500 ease-out",
                currentSlide === i ? "w-8 bg-primary" : "w-2 bg-muted-foreground/30",
                i < currentSlide && "cursor-pointer hover:bg-muted-foreground/50"
              )}
            >
              {currentSlide === i && (
                <span className="absolute inset-0 rounded-full bg-primary animate-pulse-slow opacity-50" />
              )}
            </button>
          ))}
        </div>

        {/* Slide Label */}
        <div className="absolute left-1/2 -translate-x-1/2">
          <span className="text-sm font-medium text-muted-foreground tracking-wide uppercase">
            {slideLabels[currentSlide]}
          </span>
        </div>

        {/* Action Button */}
        <div className="flex items-center gap-3">
          {currentSlide === 0 && scenes.length > 0 && (
            <Button
              variant="hero"
              size="sm"
              onClick={onApproveScenes}
              disabled={isApprovingScenes}
              className="gap-2 px-6 glow"
            >
              {isApprovingScenes ? "Processing..." : "Continue"}
              <ChevronRight className="h-4 w-4" />
            </Button>
          )}
          {currentSlide === 1 && characters.length > 0 && (
            <Button
              variant="hero"
              size="sm"
              disabled={!characters.every(c => c.approved)}
              className="gap-2 px-6 glow"
            >
              Start Render
              <ChevronRight className="h-4 w-4" />
            </Button>
          )}
          {currentSlide < 2 && scenes.length === 0 && (
            <p className="text-xs text-muted-foreground italic">
              Swipe or use arrows to navigate
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
