import { useState, useEffect, useRef } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { ToolsPanel, StudioSettings } from "@/components/studio/ToolsPanel";
import { StudioCarousel, SceneData, CharacterData, RenderProgress } from "@/components/studio/StudioCarousel";
import { useToast } from "@/hooks/use-toast";
import { useSocket } from "@/contexts/SocketContext";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

type DashboardContext = {
  sidebarCollapsed: boolean;
};

const defaultSettings: StudioSettings = {
  story: "",
  duration: "8s",
  aspectRatio: "16:9",
  quality: "basic",
  artisticAtmosphere: "photorealistic",
  productionStyle: "standard-clean",
  contentFocus: "pure-visuals",
  visualMood: "neutral-auto",
  audioMode: "MIX",
  textMode: "TEXT_ONLY",
  musicEnabled: true,
  hookEnabled: false,
  formatsEnabled: true,
};

const defaultProgress: RenderProgress = {
  currentScene: 0,
  totalScenes: 0,
  percent: 0,
  status: "Initializing...",
  previewClips: [],
};

export default function GenerateStudio() {
  const { sidebarCollapsed } = useOutletContext<DashboardContext>();
  const [settings, setSettings] = useState<StudioSettings>(defaultSettings);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isApprovingScenes, setIsApprovingScenes] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Data for slides
  const [scenes, setScenes] = useState<SceneData[]>([]);
  const [characters, setCharacters] = useState<CharacterData[]>([]);
  const [renderProgress, setRenderProgress] = useState<RenderProgress>(defaultProgress);
  const [finalVideoUrl, setFinalVideoUrl] = useState<string | undefined>();
  const [projectId, setProjectId] = useState<string | undefined>();

  const pollingRef = useRef<NodeJS.Timeout | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { socket } = useSocket();

  // Cleanup polling
  useEffect(() => {
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, []);

  // WebSocket listeners for real-time updates
  useEffect(() => {
    if (!socket || !projectId) return;

    const handleProgress = (data: any) => {
      if (data.projectId !== projectId) return;
      setRenderProgress((prev) => ({
        ...prev,
        percent: data.percent || prev.percent,
        status: data.status || prev.status,
        currentScene: data.currentScene || prev.currentScene,
      }));
    };

    const handlePreview = (data: any) => {
      if (data.projectId !== projectId) return;
      setRenderProgress((prev) => ({
        ...prev,
        previewClips: [...prev.previewClips, { sceneId: data.sceneId, url: data.url }],
      }));
    };

    const handleComplete = (data: any) => {
      if (data.projectId !== projectId) return;
      setFinalVideoUrl(data.finalUrl);
      setRenderProgress((prev) => ({ ...prev, percent: 100, status: "Complete!" }));
      setCurrentSlide(3);
      toast({ title: "🎬 Your film is ready!", description: "Time to share your masterpiece." });
    };

    const handleError = (data: any) => {
      if (data.projectId !== projectId) return;
      setRenderProgress((prev) => ({ ...prev, status: "FAILED" }));
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: data.error || "An unexpected error occurred during rendering."
      });
    };

    socket.on("render-progress", handleProgress);
    socket.on("preview-ready", handlePreview);
    socket.on("final-ready", handleComplete);
    socket.on("render-error", handleError);

    return () => {
      socket.off("render-progress", handleProgress);
      socket.off("preview-ready", handlePreview);
      socket.off("final-ready", handleComplete);
      socket.off("render-error", handleError);
    };
  }, [socket, projectId, toast]);

  // Generate handler
  const handleGenerate = async () => {
    const wordCount = settings.story.trim().split(/\s+/).filter(Boolean).length;
    if (wordCount < 10) {
      setError("Please enter at least 10 words to generate scenes.");
      return;
    }

    setError(null);
    setIsGenerating(true);
    try {
      const response = await api.post("/generate-script", {
        story: settings.story,
        title: `Film ${new Date().toLocaleDateString()}`,
        quality: settings.quality,
        length: settings.duration,
        aspectRatio: settings.aspectRatio,
        artisticAtmosphere: settings.artisticAtmosphere,
        productionStyle: settings.productionStyle,
        contentFocus: settings.contentFocus,
        visualMood: settings.visualMood,
        audioMode: settings.audioMode,
        textMode: settings.textMode,
        musicEnabled: settings.musicEnabled,
        hookEnabled: settings.hookEnabled,
        formatsEnabled: settings.formatsEnabled,
      });

      const { scenes: apiScenes, project } = response.data;
      setProjectId(project.id);

      // Map scenes to slide format
      const mappedScenes: SceneData[] = apiScenes.map((s: any) => ({
        id: s.id,
        number: s.orderIndex,
        duration: s.duration + "s",
        shotType: s.promptText?.split(",")[0] || "Wide Shot",
        description: s.actionDescription,
      }));

      setScenes(mappedScenes);
      setRenderProgress((prev) => ({ ...prev, totalScenes: mappedScenes.length }));

      // Start review process
      await api.post(`/projects/${project.id}/review/start`);

      toast({
        title: "Script generated!",
        description: `${mappedScenes.length} scenes created.`,
      });
    } catch (error: any) {
      console.error("Generation failed:", error);
      setError(error.response?.data?.error || error.message || "Failed to generate. Please try again.");
      toast({
        variant: "destructive",
        title: "Generation failed",
        description: error.response?.data?.error || error.message || "Please try again.",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  // Approve scenes and check for characters
  const handleApproveScenes = async () => {
    if (!projectId) return;
    setIsApprovingScenes(true);

    try {
      await api.post(`/projects/${projectId}/review/approve`);

      // Check if visual identity requires hero assets
      const decision = await api.post(`/projects/${projectId}/visual-identity/decide`);

      if (decision.data?.requiresHeroAssets && decision.data?.characters) {
        // Has characters - show character slide
        const chars: CharacterData[] = decision.data.characters.map((c: any) => ({
          id: c.id,
          name: c.name,
          imageUrl: c.imageUrl,
          description: c.description,
          approved: false,
        }));
        setCharacters(chars);
        setCurrentSlide(1);
      } else {
        // No characters - skip to rendering
        setCharacters([]);
        await startRendering();
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Approval failed",
        description: error.response?.data?.error || "Please try again.",
      });
    } finally {
      setIsApprovingScenes(false);
    }
  };

  // Start the actual rendering
  const startRendering = async () => {
    if (!projectId) return;

    try {
      await api.post(`/projects/${projectId}/generate`, {
        qualityTier: settings.quality,
        aspectRatio: settings.aspectRatio,
      });

      setCurrentSlide(2);
      setRenderProgress((prev) => ({ ...prev, percent: 5, status: "Queued for rendering..." }));

      // Start polling for status
      pollingRef.current = setInterval(async () => {
        try {
          const res = await api.get(`/projects/${projectId}/status`);
          const { status, progress } = res.data;

          setRenderProgress((prev) => ({
            ...prev,
            percent: progress || prev.percent,
            status: status || prev.status,
          }));

          if (status === "COMPLETE" || status === "COMPLETED") {
            if (pollingRef.current) clearInterval(pollingRef.current);
            // Fetch final video URL
            const projectRes = await api.get(`/projects/${projectId}`);
            setFinalVideoUrl(projectRes.data.finalVideoUrl);
            setCurrentSlide(3);
          }
        } catch (err) {
          console.error("Polling error:", err);
        }
      }, 3000);

      toast({
        title: "Rendering started!",
        description: "AI is crafting your cinematic masterpiece...",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Render failed",
        description: error.response?.data?.error || "Please try again.",
      });
    }
  };

  // Regenerate a single scene
  const handleRegenerateScene = async (sceneId: string) => {
    toast({ title: "Regenerating scene...", description: "This may take a moment." });
    // API call would go here
  };

  // Approve a character
  const handleApproveCharacter = (characterId: string) => {
    setCharacters((prev) =>
      prev.map((c) => (c.id === characterId ? { ...c, approved: true } : c))
    );
  };

  // Regenerate a character image
  const handleRegenerateCharacter = async (characterId: string, userInstructions: string) => {
    if (!projectId) return;
    toast({ title: "Regenerating character...", description: "Creating new hero image." });
    try {
      const response = await api.post(`/projects/${projectId}/hero-assets/generate`, {
        regenerate: true,
        characterId: characterId,
        userPrompt: userInstructions
      });

      const newAsset = response.data.asset;
      setCharacters(prev => prev.map(c =>
        c.id === characterId ? { ...c, imageUrl: newAsset.url, approved: false } : c
      ));

      toast({ title: "Character updated!" });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Regeneration failed",
        description: error.response?.data?.error || "Please try again."
      });
    }
  };

  // Upload a character reference image
  const handleUploadCharacter = async (characterId: string, file: File) => {
    if (!projectId) return;

    toast({ title: "Uploading...", description: "Preparing your character reference." });

    try {
      // 1. Get Presigned URL
      const extension = file.name.split('.').pop() || 'png';
      const presignResponse = await api.post('/storage/presign', {
        extension,
        contentType: file.type,
        prefix: 'character-references'
      });

      const { uploadUrl, objectKey } = presignResponse.data;

      // 2. Upload to Storage
      await fetch(uploadUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type
        }
      });

      // 3. Update Project Asset in DB
      const imageUrl = uploadUrl.split('?')[0]; // The public URL (before query params)
      const saveResponse = await api.post(`/projects/${projectId}/hero-assets/generate`, {
        characterId,
        imageUrl
      });

      const newAsset = saveResponse.data.asset || { url: imageUrl };

      setCharacters(prev => prev.map(c =>
        c.id === characterId ? { ...c, imageUrl: newAsset.url, approved: false } : c
      ));

      toast({ title: "Upload successful!", description: "Character reference updated." });
    } catch (error: any) {
      console.error("Upload failed:", error);
      toast({
        variant: "destructive",
        title: "Upload failed",
        description: error.response?.data?.error || "Check your internet connection and try again."
      });
    }
  };

  // When all characters approved, auto-advance
  useEffect(() => {
    if (currentSlide === 1 && characters.length > 0 && characters.every((c) => c.approved)) {
      const timer = setTimeout(() => {
        startRendering();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [characters, currentSlide]);

  return (
    <div className={cn(
      "fixed inset-0 top-16 flex animate-fade-in overflow-hidden z-10 transition-all duration-300",
      sidebarCollapsed ? "lg:left-16" : "lg:left-64"
    )}>
      {/* Left: Tools Panel - Fixed width, never shrinks */}
      <aside className="hidden lg:flex w-[320px] xl:w-[380px] 2xl:w-[420px] shrink-0 h-full border-r border-border/50 bg-card/95 backdrop-blur-xl">
        <div className="h-full w-full overflow-hidden">
          <ToolsPanel
            settings={settings}
            onSettingsChange={setSettings}
            onGenerate={handleGenerate}
            isGenerating={isGenerating}
            currentSlide={currentSlide}
            error={error}
          />
        </div>
      </aside>

      {/* Mobile: Tools Panel - Show at top */}
      <div className="lg:hidden fixed inset-x-0 top-16 h-[45vh] z-20 border-b border-border/50 bg-card/95 backdrop-blur-xl overflow-hidden">
        <ToolsPanel
          settings={settings}
          onSettingsChange={setSettings}
          onGenerate={handleGenerate}
          isGenerating={isGenerating}
          currentSlide={currentSlide}
          error={error}
        />
      </div>

      {/* Right: Carousel - Fills all remaining space */}
      <main className="flex-1 min-w-0 h-full lg:mt-0 mt-[45vh] overflow-hidden bg-background">
        <StudioCarousel
          currentSlide={currentSlide}
          onSlideChange={setCurrentSlide}
          scenes={scenes}
          characters={characters}
          renderProgress={renderProgress}
          finalVideoUrl={finalVideoUrl}
          projectId={projectId}
          onApproveScenes={handleApproveScenes}
          onRegenerateScene={handleRegenerateScene}
          onApproveCharacter={handleApproveCharacter}
          onRegenerateCharacter={handleRegenerateCharacter}
          onUploadCharacter={handleUploadCharacter}
          isApprovingScenes={isApprovingScenes}
        />
      </main>
    </div>
  );
}
