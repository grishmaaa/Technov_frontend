import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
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
  onRegenerateCharacter: (characterId: string, prompt: string) => void;
  onUploadCharacter: (characterId: string, file: File) => void;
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
  onUploadCharacter,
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

    // Limit drag at edges with rubber band effect
    if ((currentSlide === 0 && diff > 0) || (currentSlide === 3 && diff < 0)) {
      setDragOffset(diff * 0.3);
    } else {
      setDragOffset(diff);
    }
  };

  const handleTouchEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);

    const containerWidth = containerRef.current?.offsetWidth || 400;
    const threshold = containerWidth * 0.2;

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
        <div className="absolute -top-1/2 -right-1/4 w-1/2 h-full bg-gradient-radial from-primary/15 via-transparent to-transparent opacity-60 animate-pulse-slow" />
        <div
          className="absolute -bottom-1/2 -left-1/4 w-1/2 h-full bg-gradient-radial from-accent/10 via-transparent to-transparent opacity-40 animate-pulse-slow"
          style={{ animationDelay: "1.5s" }}
        />
        {/* Grid pattern overlay */}
        <div
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `linear-gradient(hsl(var(--foreground)) 1px, transparent 1px),
                              linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)`,
            backgroundSize: "50px 50px",
          }}
        />
      </div>

      {/* Slide Counter - Floating Glass (Compact) */}
      <div className="absolute top-4 right-4 z-20">
        <div className="glass-card px-3 py-1.5 rounded-lg flex items-center gap-1.5">
          <span className="text-sm font-semibold text-primary">
            {String(currentSlide + 1).padStart(2, "0")}
          </span>
          <span className="text-muted-foreground/40 text-xs">/</span>
          <span className="text-xs text-muted-foreground/60">04</span>
        </div>
      </div>

      {/* Slide Label - Floating */}
      <div className="absolute top-6 left-6 z-20">
        <div className="glass-card px-4 py-2 rounded-xl">
          <span className="text-xs font-medium text-muted-foreground tracking-widest uppercase">
            {slideLabels[currentSlide]}
          </span>
        </div>
      </div>

      {/* Main Slide Area */}
      <div
        ref={containerRef}
        className="flex-1 relative select-none touch-pan-y pt-20"
        style={{ cursor: isDragging ? "grabbing" : "grab" }}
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
          <div className="w-full h-full flex-shrink-0 p-6 lg:p-10 pt-4">
            <ScriptSlide
              scenes={scenes}
              onRegenerateScene={onRegenerateScene}
              isActive={currentSlide === 0}
            />
          </div>

          {/* Slide 2: Characters */}
          <div className="w-full h-full flex-shrink-0 p-6 lg:p-10 pt-4">
            <CharactersSlide
              characters={characters}
              onApprove={onApproveCharacter}
              onRegenerate={onRegenerateCharacter}
              onUpload={onUploadCharacter}
              isActive={currentSlide === 1}
            />
          </div>

          {/* Slide 3: Rendering */}
          <div className="w-full h-full flex-shrink-0 p-6 lg:p-10 pt-4">
            <RenderingSlide
              progress={renderProgress}
              isActive={currentSlide === 2}
            />
          </div>

          {/* Slide 4: Video Ready */}
          <div className="w-full h-full flex-shrink-0 p-6 lg:p-10 pt-4">
            <VideoReadySlide
              videoUrl={finalVideoUrl}
              projectId={projectId}
              isActive={currentSlide === 3}
            />
          </div>
        </div>

        {/* Navigation Arrows - Glass Style */}
        <button
          className={cn(
            "absolute left-4 top-1/2 -translate-y-1/2 z-10 h-14 w-14 rounded-full glass-arrow flex items-center justify-center",
            "hidden md:flex",
            canGoPrev
              ? "opacity-100"
              : "opacity-0 pointer-events-none"
          )}
          onClick={() => canGoPrev && onSlideChange(currentSlide - 1)}
        >
          <ChevronLeft className="h-6 w-6" />
        </button>

        <button
          className={cn(
            "absolute right-4 top-1/2 -translate-y-1/2 z-10 h-14 w-14 rounded-full glass-arrow flex items-center justify-center",
            "hidden md:flex",
            canGoNext
              ? "opacity-100"
              : "opacity-0 pointer-events-none"
          )}
          onClick={() => canGoNext && onSlideChange(currentSlide + 1)}
        >
          <ChevronRight className="h-6 w-6" />
        </button>

        {/* Swipe Hint - Mobile only */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 md:hidden pointer-events-none">
          <div className="flex items-center gap-2 text-muted-foreground/40 text-xs">
            <ChevronLeft className="h-4 w-4 animate-pulse" />
            <span>Swipe</span>
            <ChevronRight className="h-4 w-4 animate-pulse" />
          </div>
        </div>
      </div>

      {/* Bottom Navigation Bar */}
      <div className="relative z-10 px-6 py-5 flex items-center justify-center border-t border-border/30 bg-gradient-to-t from-background/80 to-transparent backdrop-blur-sm">
        {/* Progress Dots - Centered */}
        <div className="flex items-center gap-3">
          {[0, 1, 2, 3].map((i) => (
            <button
              key={i}
              onClick={() => onSlideChange(i)}
              className={cn(
                "relative h-2 rounded-full transition-all duration-500 ease-out cursor-pointer",
                currentSlide === i
                  ? "w-8 bg-gradient-to-r from-primary to-accent"
                  : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50"
              )}
            >
              {currentSlide === i && (
                <span className="absolute inset-0 rounded-full bg-primary/50 animate-pulse-slow blur-sm" />
              )}
            </button>
          ))}
        </div>

        {/* Action Button - Absolute positioned to the right */}
        <div className="absolute right-6 flex items-center gap-3">
          {currentSlide === 0 && scenes.length > 0 && (
            <button
              onClick={onApproveScenes}
              disabled={isApprovingScenes}
              className="btn-kling px-6 py-3 rounded-xl flex items-center gap-2 text-sm"
            >
              {isApprovingScenes ? (
                "Processing..."
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Approve Scenes
                  <ChevronRight className="h-4 w-4" />
                </>
              )}
            </button>
          )}
          {currentSlide === 1 && characters.length > 0 && (
            <button
              disabled={!characters.every((c) => c.approved)}
              className={cn(
                "btn-kling px-6 py-3 rounded-xl flex items-center gap-2 text-sm",
                !characters.every((c) => c.approved) && "opacity-50 cursor-not-allowed"
              )}
            >
              <Sparkles className="h-4 w-4" />
              Start Render
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
