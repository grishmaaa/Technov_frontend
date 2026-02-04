import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, FileText, Users, Clapperboard, Sparkles } from "lucide-react";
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

const slides = [
  { id: 0, label: "Script", icon: FileText },
  { id: 1, label: "Characters", icon: Users },
  { id: 2, label: "Rendering", icon: Clapperboard },
  { id: 3, label: "Video Ready", icon: Sparkles },
];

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
  const canNavigateBack = currentSlide > 0;
  const canNavigateForward = currentSlide < 3 && (
    (currentSlide === 0 && scenes.length > 0) ||
    (currentSlide === 1 && characters.every(c => c.approved)) ||
    (currentSlide === 2 && finalVideoUrl)
  );

  // Check if we can skip characters slide (no characters detected)
  const hasCharacters = characters.length > 0;

  const handleNext = () => {
    if (currentSlide === 0) {
      onApproveScenes();
    } else if (canNavigateForward) {
      onSlideChange(currentSlide + 1);
    }
  };

  const handlePrev = () => {
    if (canNavigateBack) {
      onSlideChange(currentSlide - 1);
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Slide Indicators */}
      <div className="px-6 py-4 border-b border-border">
        <div className="flex items-center justify-between gap-2">
          {slides.map((slide, index) => {
            const Icon = slide.icon;
            const isActive = currentSlide === slide.id;
            const isCompleted = currentSlide > slide.id;
            const isClickable = slide.id < currentSlide;

            // Skip characters indicator if no characters
            if (slide.id === 1 && !hasCharacters && currentSlide !== 1) {
              return null;
            }

            return (
              <button
                key={slide.id}
                onClick={() => isClickable && onSlideChange(slide.id)}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg transition-all text-sm",
                  isActive && "bg-primary text-primary-foreground",
                  isCompleted && "bg-success/20 text-success",
                  !isActive && !isCompleted && "bg-secondary/50 text-muted-foreground",
                  isClickable && "cursor-pointer hover:opacity-80"
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{slide.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Slide Content */}
      <div className="flex-1 overflow-hidden relative">
        <div
          className="absolute inset-0 flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        >
          {/* Slide 0: Script */}
          <div className="w-full h-full flex-shrink-0 overflow-y-auto">
            <ScriptSlide
              scenes={scenes}
              onRegenerateScene={onRegenerateScene}
              isActive={currentSlide === 0}
            />
          </div>

          {/* Slide 1: Characters */}
          <div className="w-full h-full flex-shrink-0 overflow-y-auto">
            <CharactersSlide
              characters={characters}
              onApprove={onApproveCharacter}
              onRegenerate={onRegenerateCharacter}
              isActive={currentSlide === 1}
            />
          </div>

          {/* Slide 2: Rendering */}
          <div className="w-full h-full flex-shrink-0 overflow-y-auto">
            <RenderingSlide
              progress={renderProgress}
              isActive={currentSlide === 2}
            />
          </div>

          {/* Slide 3: Video Ready */}
          <div className="w-full h-full flex-shrink-0 overflow-y-auto">
            <VideoReadySlide
              videoUrl={finalVideoUrl}
              projectId={projectId}
              isActive={currentSlide === 3}
            />
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="px-6 py-4 border-t border-border flex items-center justify-between">
        <Button
          variant="outline"
          size="sm"
          onClick={handlePrev}
          disabled={!canNavigateBack}
          className="gap-2"
        >
          <ChevronLeft className="h-4 w-4" />
          Back
        </Button>

        <div className="flex items-center gap-2">
          {slides.map((slide) => (
            <div
              key={slide.id}
              className={cn(
                "w-2 h-2 rounded-full transition-all",
                currentSlide === slide.id ? "bg-primary w-6" : "bg-muted"
              )}
            />
          ))}
        </div>

        {currentSlide === 0 && scenes.length > 0 && (
          <Button
            variant="hero"
            size="sm"
            onClick={handleNext}
            disabled={isApprovingScenes}
            className="gap-2"
          >
            {isApprovingScenes ? "Processing..." : "Approve & Next"}
            <ChevronRight className="h-4 w-4" />
          </Button>
        )}

        {currentSlide === 1 && (
          <Button
            variant="hero"
            size="sm"
            onClick={handleNext}
            disabled={!characters.every(c => c.approved)}
            className="gap-2"
          >
            Start Render
            <ChevronRight className="h-4 w-4" />
          </Button>
        )}

        {currentSlide >= 2 && (
          <div className="w-20" /> // Spacer for alignment
        )}
      </div>
    </div>
  );
}
