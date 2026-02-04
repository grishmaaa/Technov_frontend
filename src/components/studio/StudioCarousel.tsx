import { useState, useRef } from "react";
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
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartX = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const canGoNext = currentSlide < 3;
  const canGoPrev = currentSlide > 0;

  // Touch handlers for swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true);
    dragStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    const currentX = e.touches[0].clientX;
    const diff = currentX - dragStartX.current;
    
    // Limit drag at edges
    if ((currentSlide === 0 && diff > 0) || (currentSlide === 3 && diff < 0)) {
      setDragOffset(diff * 0.3); // Rubber band effect
    } else {
      setDragOffset(diff);
    }
  };

  const handleTouchEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);

    const containerWidth = containerRef.current?.offsetWidth || 400;
    const threshold = containerWidth * 0.2; // 20% of container width

    if (dragOffset > threshold && canGoPrev) {
      onSlideChange(currentSlide - 1);
    } else if (dragOffset < -threshold && canGoNext) {
      onSlideChange(currentSlide + 1);
    }

    setDragOffset(0);
  };

  // Mouse handlers for desktop drag
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragStartX.current = e.clientX;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const diff = e.clientX - dragStartX.current;
    
    if ((currentSlide === 0 && diff > 0) || (currentSlide === 3 && diff < 0)) {
      setDragOffset(diff * 0.3);
    } else {
      setDragOffset(diff);
    }
  };

  const handleMouseUp = () => {
    if (!isDragging) return;
    setIsDragging(false);

    const containerWidth = containerRef.current?.offsetWidth || 400;
    const threshold = containerWidth * 0.15;

    if (dragOffset > threshold && canGoPrev) {
      onSlideChange(currentSlide - 1);
    } else if (dragOffset < -threshold && canGoNext) {
      onSlideChange(currentSlide + 1);
    }

    setDragOffset(0);
  };

  // Calculate transform with drag offset
  const getTransform = () => {
    const baseOffset = currentSlide * 100;
    const dragPercent = containerRef.current 
      ? (dragOffset / containerRef.current.offsetWidth) * 100 
      : 0;
    return `translateX(calc(-${baseOffset}% + ${dragPercent}%))`;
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
        ref={containerRef}
        className="flex-1 relative select-none touch-pan-y"
        style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {/* Slides Container */}
        <div
          className={cn(
            "absolute inset-0 flex",
            !isDragging && "transition-transform duration-500 ease-out"
          )}
          style={{ transform: getTransform() }}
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

        {/* Navigation Arrows - Hidden on mobile, visible on desktop */}
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            "absolute left-4 top-1/2 -translate-y-1/2 z-10 h-12 w-12 rounded-full glass border-0 transition-all duration-300",
            "hidden md:flex", // Hide on mobile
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
            "hidden md:flex", // Hide on mobile
            canGoNext ? "opacity-100 hover:scale-110 hover:bg-primary/20" : "opacity-0 pointer-events-none"
          )}
          onClick={() => canGoNext && onSlideChange(currentSlide + 1)}
        >
          <ChevronRight className="h-6 w-6" />
        </Button>

        {/* Swipe Hint - Mobile only, fades after first interaction */}
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 md:hidden pointer-events-none">
          <div className="flex items-center gap-2 text-muted-foreground/50 text-xs animate-pulse">
            <ChevronLeft className="h-4 w-4" />
            <span>Swipe to navigate</span>
            <ChevronRight className="h-4 w-4" />
          </div>
        </div>
      </div>

      {/* Bottom Navigation Bar */}
      <div className="relative z-10 px-6 py-5 flex items-center justify-between">
        {/* Progress Dots - All Clickable */}
        <div className="flex items-center gap-3">
          {[0, 1, 2, 3].map((i) => (
            <button
              key={i}
              onClick={() => onSlideChange(i)}
              className={cn(
                "relative h-2 rounded-full transition-all duration-500 ease-out cursor-pointer",
                currentSlide === i ? "w-8 bg-primary" : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50"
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

        {/* Action Button - Only shows when relevant */}
        <div className="flex items-center gap-3">
          {currentSlide === 0 && scenes.length > 0 && (
            <Button
              variant="hero"
              size="sm"
              onClick={onApproveScenes}
              disabled={isApprovingScenes}
              className="gap-2 px-6 glow"
            >
              {isApprovingScenes ? "Processing..." : "Approve Scenes"}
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
        </div>
      </div>
    </div>
  );
}
