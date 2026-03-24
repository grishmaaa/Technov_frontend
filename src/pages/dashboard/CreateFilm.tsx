import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Sparkles, GripVertical, Trash2, Check, Loader2, Clock, AlertCircle, Lock, RefreshCw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { trackEvent } from "@/lib/posthog";

type Step = "story" | "scenes" | "assets" | "rendering";

interface Scene {
  id: string;
  number: number;
  duration: string;
  shotType: string;
  description: string;
}

export default function CreateFilm() {
  const [currentStep, setCurrentStep] = useState<Step>("story");
  const [story, setStory] = useState("");
  const [artisticAtmosphere, setArtisticAtmosphere] = useState("photorealistic");
  const [quality, setQuality] = useState<"basic" | "standard" | "ultra-cinema">("basic");
  const [length, setLength] = useState<"8s" | "30s" | "60s">("8s");
  const [aspectRatio, setAspectRatio] = useState<"16:9" | "9:16" | "1:1" | "4:3">("16:9");
  const [productionStyle, setProductionStyle] = useState<"social-vlog" | "standard-clean" | "cinematic-epic" | "performance-pro">("standard-clean");
  const [contentFocus, setContentFocus] = useState<"pure-visuals" | "balanced-narrative" | "performance-driven">("pure-visuals");
  const [visualMood, setVisualMood] = useState<"neutral-auto" | "raw-gritty" | "golden-ethereal" | "high-contrast-noir" | "hyper-saturated">("neutral-auto");
  const [audioMode, setAudioMode] = useState<"NO_DIALOGUE" | "DIALOGUE_ONLY" | "MIX">("MIX");
  const [textMode, setTextMode] = useState<"NO_TEXT" | "TEXT_ONLY" | "TEXT_PLUS_VO">("TEXT_ONLY");

  const [credits, setCredits] = useState(0);
  const [userPlan, setUserPlan] = useState<"free" | "base" | "pro" | "elite" | "custom" | null>(null);
  const [isPlanLoading, setIsPlanLoading] = useState(true);
  const isProUser = userPlan === 'pro' || userPlan === 'elite' || userPlan === 'custom';
  const isEliteUser = userPlan === 'elite' || userPlan === 'custom';
  const isBaseUser = userPlan === 'pro' || userPlan === 'elite' || userPlan === 'custom';
  const [scenes, setScenes] = useState<Scene[]>([]);

  // Check user's plan on component mount
  useEffect(() => {
    const checkUserPlan = async () => {
      try {
        setIsPlanLoading(true);
        const response = await api.get('/auth/me');
        const plan = response.data.plan || "base";
        setUserPlan(plan);
        setCredits(response.data.credits || 0);
        // Set default length based on plan
        if (plan === 'base') {
          setLength("8s");
        }
      } catch (error) {
        console.error("Failed to check user plan:", error);
        setUserPlan("base");
      } finally {
        setIsPlanLoading(false);
      }
    };

    checkUserPlan();
  }, []);
  const [isGeneratingScenes, setIsGeneratingScenes] = useState(false);
  const [isGeneratingAssets, setIsGeneratingAssets] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [heroAsset, setHeroAsset] = useState<{ url: string, id: string } | null>(null);
  const [heroRefinement, setHeroRefinement] = useState("");
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  const wordCount = story.trim().split(/\s+/).filter(Boolean).length;
  const minWords = 10;

  // Fetch project state and navigate to correct step
  useEffect(() => {
    const checkProjectState = async () => {
      if (!projectId) return;
      try {
        const response = await api.get(`/projects/${projectId}`);
        const state = response.data?.state;

        // Find hero asset if available
        if (response.data.assets && response.data.assets.length > 0) {
          const hero = response.data.assets.find((a: any) => a.type === 'HERO_IMAGE');
          if (hero) setHeroAsset(hero);
        }

        // Navigate to correct step based on backend state
        if (state === 'VIDEO_GENERATION' || state === 'POST_PROCESSING') {
          setCurrentStep('rendering');
        } else if (state === 'VISUAL_IDENTITY_DECISION' || state === 'ASSETS_READY') {
          setCurrentStep('assets');
        } else if (state === 'SCENES_GENERATED' || state === 'USER_REVIEW') {
          setCurrentStep('scenes');
        }
      } catch (error) {
        console.error('Failed to fetch project state:', error);
      }
    };

    checkProjectState();
  }, [projectId]);

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, []);

  const buildGenerationPayload = () => ({
    qualityTier: quality,
    aspectRatio
  });

  const handleGenerateScenes = async () => {
    if ((userPlan === 'free' as any || userPlan === 'base') && credits <= 0) {
      toast({
        variant: "destructive",
        title: "Credits Required",
        description: "You've used up your free generations. Please upgrade or top-up."
      });
      navigate('/dashboard/subscription');
      return;
    }

    if (wordCount < minWords) {
      setError(`Please enter at least ${minWords} words to generate scenes.`);
      return;
    }
    setError(null);
    setIsGeneratingScenes(true);
    try {
      const response = await api.post('/generate-script', {
        story,
        title: `Film ${new Date().toLocaleDateString()}`,
        quality,
        length,
        aspectRatio,
        artisticAtmosphere,
        productionStyle,
        contentFocus,
        visualMood,
        audioMode, // Pass new mode
        textMode   // Pass new mode
      });

      const { scenes: apiScenes, project } = response.data;
      setProjectId(project.id);

      const mappedScenes = apiScenes.map((s: any) => ({
        id: s.id,
        number: s.orderIndex,
        duration: s.duration + 's',
        shotType: s.promptText.split(',')[0],
        description: s.actionDescription
      }));

      setScenes(mappedScenes);
      setCurrentStep("scenes");
      await api.post(`/projects/${project.id}/review/start`);

      trackEvent('project_created', {
        project_id: project.id,
        scene_count: mappedScenes.length,
        quality,
        length,
        aspect_ratio: aspectRatio,
        production_style: productionStyle,
        artistic_atmosphere: artisticAtmosphere,
        content_focus: contentFocus,
        visual_mood: visualMood,
        audio_mode: audioMode,
        text_mode: textMode,
        plan: userPlan,
      });

      toast({
        title: "Scenes generated",
        description: `${mappedScenes.length} scenes created from your story.`,
      });
    } catch (e: any) {
      console.error(e);
      setError(e.response?.data?.error || e.message || "Failed to generate scenes. Please try again.");
    } finally {
      setIsGeneratingScenes(false);
    }
  };

  const pollJobStatus = async (id: string) => {
    try {
      const response = await api.get(`/projects/${id}/status`);
      const { status, progress } = response.data;

      setRenderProgress(progress || 0);

      if (status === "COMPLETE" || status === "COMPLETED") {
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
        }

        trackEvent('video_generation_completed', {
          project_id: id,
          quality,
          length,
        });

        toast({
          title: "Rendering complete!",
          description: "Your film is ready to view.",
        });
        // Navigate to new ProjectDetail page instead of VideoPlayer
        navigate(`/dashboard/project/${id}`);
      } else if (status === "FAILED" || status === "CANCELLED") {
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
        }
        toast({
          variant: status === "CANCELLED" ? "default" : "destructive",
          title: status === "CANCELLED" ? "Generation Stopped" : "Rendering failed",
          description: status === "CANCELLED" ? "You successfully aborted the generation to save credits." : "There was an error rendering your video.",
        });
        setCurrentStep("scenes");
      }
    } catch (error) {
      console.error("Failed to poll status:", error);
    }
  };

  const handleStartRendering = async () => {
    try {
      if (!projectId) {
        throw new Error("Project ID is missing. Please regenerate scenes.");
      }

      setRenderProgress(0);
      await api.post(`/projects/${projectId}/review/approve`);
      const decision = await api.post(`/projects/${projectId}/visual-identity/decide`);
      if (decision.data?.requiresHeroAssets) {
        toast({
          title: "Hero assets required",
          description: decision.data?.reason || "Hero images are required before rendering.",
        });
        setCurrentStep("assets");
        return;
      }

      await api.post(`/projects/${projectId}/generate`, buildGenerationPayload());
      setCurrentStep("rendering");

      trackEvent('video_generation_started', {
        project_id: projectId,
        scene_count: scenes.length,
        quality,
        length,
        aspect_ratio: aspectRatio,
        plan: userPlan,
      });

      // 3. Start polling for render status
      setRenderProgress(10); // Initial progress

      pollingIntervalRef.current = setInterval(() => {
        pollJobStatus(projectId);
      }, 3000); // Poll every 3 seconds

      toast({
        title: "Rendering Started",
        description: "The AI Director is filming your scenes...",
      });

    } catch (error: any) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Creation failed",
        description: error.response?.data?.error || error.message || "Failed to start rendering"
      });
      setCurrentStep("scenes");
    }
  };

  const handleCancel = async () => {
    if (!projectId) return;
    try {
      await api.post(`/projects/${projectId}/cancel`);
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
      toast({
        title: "Stopping Generation...",
        description: "The AI Director is aborting current tasks.",
      });
      // The pollJobStatus will catch the CANCELLED state and move back to scenes
    } catch (e: any) {
      toast({
        variant: "destructive",
        title: "Stop failed",
        description: e.response?.data?.error || "Could not stop generation."
      });
    }
  };

  const removeScene = (id: string) => {
    setScenes(scenes.filter((s) => s.id !== id));
    toast({
      title: "Scene removed",
      description: "The scene has been removed from your breakdown.",
    });
  };

  const steps = [
    { key: "story", label: "Story Input" },
    { key: "scenes", label: "Scene Breakdown" },
    { key: "assets", label: "Hero Assets" },
    { key: "rendering", label: "Rendering" },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header with steps */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-display font-bold">Create New Film</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">Transform your story into a cinematic video</p>
        </div>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {steps.map((step, index) => {
          const stepIndex = steps.findIndex((s) => s.key === currentStep);
          const isCompleted = index < stepIndex;
          const isCurrent = step.key === currentStep;

          return (
            <div key={step.key} className="flex items-center shrink-0">
              <div
                className={`flex items-center gap-2.5 px-4 py-2.5 rounded-lg transition-all duration-300 ${isCurrent
                  ? "bg-primary text-primary-foreground shadow-md"
                  : isCompleted
                    ? "bg-success/20 text-success"
                    : "bg-secondary text-muted-foreground"
                  }`}
              >
                <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center text-xs font-medium shrink-0 ${isCurrent ? "border-primary-foreground bg-primary-foreground/20" : isCompleted ? "border-success bg-success/20" : "border-muted-foreground/50"
                  }`}>
                  {isCompleted ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    index + 1
                  )}
                </span>
                <span className="text-sm font-medium">{step.label}</span>
              </div>
              {index < steps.length - 1 && (
                <div className="w-8 md:w-12 h-px bg-border mx-2 shrink-0" />
              )}
            </div>
          );
        })}
      </div>

      {/* Step 1: Story Input */}
      {currentStep === "story" && (
        <Card variant="glass" className="animate-scale-in">
          <CardHeader>
            <CardTitle>Your Story</CardTitle>
            <CardDescription>
              Paste your narrative, script, or story. Our AI Director will analyze it and break it into scenes.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="story">Story Content</Label>
                <span className={`text-xs ${wordCount < minWords ? "text-destructive" : "text-muted-foreground"}`}>
                  {wordCount} words {wordCount < minWords && `(min ${minWords})`}
                </span>
              </div>
              <Textarea
                id="story"
                variant="glass"
                placeholder="The sun sets over the ancient city, casting long shadows across cobblestone streets. Our protagonist emerges from the shadows, their silhouette framed against the dying light..."
                className="min-h-[200px] sm:min-h-[300px] resize-none focus-ring transition-all focus:border-primary"
                value={story}
                onChange={(e) => {
                  setStory(e.target.value);
                  setError(null);
                }}
                aria-describedby={error ? "story-error" : undefined}
              />
              {error && (
                <p id="story-error" className="text-sm text-destructive flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {error}
                </p>
              )}
            </div>

            {/* Production Style Toggle Group */}
            <div className="space-y-3">
              <Label>Production Style</Label>
              <ToggleGroup
                type="single"
                value={productionStyle}
                onValueChange={(value) => {
                  if (value) {
                    // Only allow Pro-locked options if user is Pro
                    if ((value === "cinematic-epic" || value === "performance-pro") && !isProUser) {
                      return;
                    }
                    setProductionStyle(value as typeof productionStyle);
                  }
                }}
                className="flex flex-wrap gap-2 justify-start"
              >
                <ToggleGroupItem
                  value="social-vlog"
                  className="flex-1 min-w-[140px] data-[state=on]:bg-primary data-[state=on]:text-primary-foreground px-4 py-2 rounded-lg border border-border transition-all"
                >
                  Social Vlog
                </ToggleGroupItem>
                <ToggleGroupItem
                  value="standard-clean"
                  className="flex-1 min-w-[140px] data-[state=on]:bg-primary data-[state=on]:text-primary-foreground px-4 py-2 rounded-lg border border-border transition-all"
                >
                  Standard Clean
                </ToggleGroupItem>
                <ToggleGroupItem
                  value="cinematic-epic"
                  disabled={!isProUser}
                  className="flex-1 min-w-[140px] data-[state=on]:bg-primary data-[state=on]:text-primary-foreground px-4 py-2 rounded-lg border border-border transition-all disabled:opacity-60 disabled:cursor-not-allowed relative"
                >
                  <span className="flex items-center gap-2">
                    Cinematic Epic
                    {!isProUser && (
                      <Badge variant="secondary" className="text-[10px] px-1.5 py-0.5 bg-primary/20 text-primary">
                        <Lock className="h-2.5 w-2.5 mr-0.5" />
                        STANDARD
                      </Badge>
                    )}
                  </span>
                </ToggleGroupItem>
                <ToggleGroupItem
                  value="performance-pro"
                  disabled={!isProUser}
                  className="flex-1 min-w-[140px] data-[state=on]:bg-primary data-[state=on]:text-primary-foreground px-4 py-2 rounded-lg border border-border transition-all disabled:opacity-60 disabled:cursor-not-allowed relative"
                >
                  <span className="flex items-center gap-2">
                    Performance Pro
                    {!isProUser && (
                      <Badge variant="secondary" className="text-[10px] px-1.5 py-0.5 bg-primary/20 text-primary">
                        <Lock className="h-2.5 w-2.5 mr-0.5" />
                        STANDARD
                      </Badge>
                    )}
                  </span>
                </ToggleGroupItem>
              </ToggleGroup>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              <div className="space-y-2">
                <Label htmlFor="artisticAtmosphere">Artistic Atmosphere</Label>
                <Select
                  value={artisticAtmosphere}
                  onValueChange={(v) => {
                    // Prevent selecting PRO-locked options for base users
                    if (!isProUser && (v === "cyberpunk" || v === "modern-anime" || v === "hand-drawn-sketch")) {
                      return;
                    }
                    setArtisticAtmosphere(v);
                  }}
                >
                  <SelectTrigger id="artisticAtmosphere" className="focus-ring">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="photorealistic">Photorealistic</SelectItem>
                    <SelectItem value="film-noir">Film Noir</SelectItem>
                    <SelectItem value="vintage-35mm">Vintage 35mm</SelectItem>
                    <SelectItem value="cyberpunk" disabled={!isProUser}>
                      <span className="flex items-center gap-2">
                        Cyberpunk
                        {!isProUser && (
                          <Badge variant="secondary" className="text-[10px] px-1.5 py-0.5 bg-primary/20 text-primary">
                            <Lock className="h-2.5 w-2.5 mr-0.5" />
                            STANDARD
                          </Badge>
                        )}
                      </span>
                    </SelectItem>
                    <SelectItem value="modern-anime" disabled={!isProUser}>
                      <span className="flex items-center gap-2">
                        Modern Anime
                        {!isProUser && (
                          <Badge variant="secondary" className="text-[10px] px-1.5 py-0.5 bg-primary/20 text-primary">
                            <Lock className="h-2.5 w-2.5 mr-0.5" />
                            STANDARD
                          </Badge>
                        )}
                      </span>
                    </SelectItem>
                    <SelectItem value="hand-drawn-sketch" disabled={!isProUser}>
                      <span className="flex items-center gap-2">
                        Hand-drawn Sketch
                        {!isProUser && (
                          <Badge variant="secondary" className="text-[10px] px-1.5 py-0.5 bg-primary/20 text-primary">
                            <Lock className="h-2.5 w-2.5 mr-0.5" />
                            STANDARD
                          </Badge>
                        )}
                      </span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="quality">Quality</Label>
                <Select
                  value={quality}
                  onValueChange={(v) => setQuality(v as any)}
                  disabled={!isProUser}
                >
                  <SelectTrigger id="quality" className={`focus-ring ${!isProUser ? "opacity-60 cursor-not-allowed" : ""}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="basic">Basic (Standard)</SelectItem>
                    {isProUser && (
                      <>
                        <SelectItem value="standard">Standard HD</SelectItem>
                        <SelectItem value="ultra-cinema">Ultra Cinema</SelectItem>
                      </>
                    )}
                    {isEliteUser && (
                      <SelectItem value="fast">
                        <span className="flex items-center gap-2">
                          Veo Fast (Elite)
                          <Badge variant="secondary" className="px-1 py-0 bg-amber-500/20 text-amber-500 text-[10px]">FAST</Badge>
                        </span>
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
                {!isProUser && (
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Lock className="h-3 w-3" />
                    Upgrade to Standard for more quality options
                  </p>
                )}
                {!isEliteUser && isProUser && (
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Lock className="h-3 w-3" />
                    Higher tier features unlocked with Standard
                  </p>
                )}
              </div>

            </div>


            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              <div className="space-y-2">
                <Label htmlFor="length">Length</Label>
                {isPlanLoading ? (
                  <Skeleton className="h-10 w-full" />
                ) : isBaseUser ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div>
                        <Select value="8s" disabled>
                          <SelectTrigger id="length" className="focus-ring opacity-60 cursor-not-allowed">
                            <SelectValue placeholder="8s (Base Plan Limit)" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="8s">8s (Base Plan Limit)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Upgrade to Standard for longer videos.</p>
                    </TooltipContent>
                  </Tooltip>
                ) : (
                  <Select
                    value={length}
                    onValueChange={(v) => {
                      if (!isEliteUser && v === "60s") return;
                      setLength(v as "8s" | "30s" | "60s");
                    }}
                  >
                    <SelectTrigger id="length" className="focus-ring">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="8s">8s</SelectItem>
                      <SelectItem value="30s">30s</SelectItem>
                      <SelectItem value="60s" disabled={!isEliteUser}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="flex items-center gap-2">
                              60s
                              {!isEliteUser && (
                                <>
                                  <Lock className="h-3 w-3 text-muted-foreground" />
                                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0.5 bg-primary/20 text-primary">
                                    STANDARD
                                  </Badge>
                                </>
                              )}
                            </span>
                          </TooltipTrigger>
                          {!isEliteUser && (
                            <TooltipContent>
                              <p>Upgrade to Elite for 60-second videos.</p>
                            </TooltipContent>
                          )}
                        </Tooltip>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="aspectRatio">Aspect Ratio</Label>
                <Select value={aspectRatio} onValueChange={(v) => setAspectRatio(v as "16:9" | "9:16" | "1:1" | "4:3")}>
                  <SelectTrigger id="aspectRatio" className="focus-ring">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="16:9">16:9 (Landscape)</SelectItem>
                    <SelectItem value="9:16">9:16 (Portrait)</SelectItem>
                    <SelectItem value="1:1">1:1 (Square)</SelectItem>
                    <SelectItem value="4:3">4:3 (Classic)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="contentFocus">Dialogue & Scene Mix</Label>
                <Select
                  value={contentFocus}
                  onValueChange={(v) => {
                    if (!isProUser && v === "performance-driven") return;
                    setContentFocus(v as "pure-visuals" | "balanced-narrative" | "performance-driven");
                  }}
                >
                  <SelectTrigger id="contentFocus" className="focus-ring">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pure-visuals">
                      <div className="flex flex-col">
                        <span>Pure Visuals (No Dialogue)</span>
                        <span className="text-xs text-muted-foreground">Focus on scenery and action</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="balanced-narrative">
                      <div className="flex flex-col">
                        <span>Balanced Narrative (50/50)</span>
                        <span className="text-xs text-muted-foreground">Mix of visuals and short lines</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="performance-driven" disabled={!isProUser}>
                      <div className="flex items-start gap-2">
                        <div className="flex flex-col">
                          <span className="flex items-center gap-2">
                            Performance Driven (Dialogue Focused)
                            {!isProUser && (
                              <Badge variant="secondary" className="text-[10px] px-1.5 py-0.5 bg-primary/20 text-primary">
                                <Lock className="h-2.5 w-2.5 mr-0.5" />
                                STANDARD
                              </Badge>
                            )}
                          </span>
                          <span className="text-xs text-muted-foreground">Focus on character speech and perfect lip-sync</span>
                        </div>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="visualMood">Cinematic Mood</Label>
                <Select
                  value={visualMood}
                  onValueChange={(v) => {
                    if (!isProUser && (v === "golden-ethereal" || v === "high-contrast-noir" || v === "hyper-saturated")) return;
                    setVisualMood(v as typeof visualMood);
                  }}
                >
                  <SelectTrigger id="visualMood" className="focus-ring">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="neutral-auto">
                      <div className="flex flex-col">
                        <span>Neutral / Auto</span>
                        <span className="text-xs text-muted-foreground">The AI decides what's best</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="raw-gritty">
                      <div className="flex flex-col">
                        <span>Raw & Gritty</span>
                        <span className="text-xs text-muted-foreground">Natural lighting, realistic shadows, high detail</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="golden-ethereal" disabled={!isProUser}>
                      <div className="flex items-start gap-2">
                        <div className="flex flex-col">
                          <span className="flex items-center gap-2">
                            Golden & Ethereal
                            {!isProUser && (
                              <Badge variant="secondary" className="text-[10px] px-1.5 py-0.5 bg-primary/20 text-primary">
                                <Lock className="h-2.5 w-2.5 mr-0.5" />
                                STANDARD
                              </Badge>
                            )}
                          </span>
                          <span className="text-xs text-muted-foreground">Soft glows, warm light, dreamy atmosphere</span>
                        </div>
                      </div>
                    </SelectItem>
                    <SelectItem value="high-contrast-noir" disabled={!isProUser}>
                      <div className="flex items-start gap-2">
                        <div className="flex flex-col">
                          <span className="flex items-center gap-2">
                            High-Contrast Noir
                            {!isProUser && (
                              <Badge variant="secondary" className="text-[10px] px-1.5 py-0.5 bg-primary/20 text-primary">
                                <Lock className="h-2.5 w-2.5 mr-0.5" />
                                STANDARD
                              </Badge>
                            )}
                          </span>
                          <span className="text-xs text-muted-foreground">Moody, deep blacks, dramatic Chiaroscuro lighting</span>
                        </div>
                      </div>
                    </SelectItem>
                    <SelectItem value="hyper-saturated" disabled={!isProUser}>
                      <div className="flex items-start gap-2">
                        <div className="flex flex-col">
                          <span className="flex items-center gap-2">
                            Hyper-Saturated
                            {!isProUser && (
                              <Badge variant="secondary" className="text-[10px] px-1.5 py-0.5 bg-primary/20 text-primary">
                                <Lock className="h-2.5 w-2.5 mr-0.5" />
                                STANDARD
                              </Badge>
                            )}
                          </span>
                          <span className="text-xs text-muted-foreground">Popping colors, vibrant energy, punchy visuals</span>
                        </div>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* New Audio & Text Controls (Veo Features) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="audioMode">Dialogue Mode</Label>
                <Select value={audioMode} onValueChange={(v) => setAudioMode(v as any)}>
                  <SelectTrigger id="audioMode">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NO_DIALOGUE">No Dialogue (Ambient Only)</SelectItem>
                    <SelectItem value="DIALOGUE_ONLY">Dialogue Only (No VO)</SelectItem>
                    <SelectItem value="MIX">Mix (Dialogue + Optional VO)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="textMode">On-Screen Text</Label>
                <Select value={textMode} onValueChange={(v) => setTextMode(v as any)}>
                  <SelectTrigger id="textMode">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NO_TEXT">No Text (Clean)</SelectItem>
                    <SelectItem value="TEXT_ONLY">Text Only (If Requested)</SelectItem>
                    <SelectItem value="TEXT_PLUS_VO">Text + Voiceover</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Bottom action area with cost summary */}
            <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-4 pt-6 border-t border-border">
              <div className="flex items-center justify-center w-full sm:w-auto gap-6 px-5 py-3 rounded-2xl bg-card/50 border border-border/50">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <span className="text-sm text-muted-foreground">Cost:</span>
                  <span className="text-lg font-display font-bold text-primary">
                    ~{length === '60s' ? 60 : length === '30s' ? 30 : 8}
                  </span>
                </div>
                <div className="w-px h-5 bg-border" />
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Balance:</span>
                  <span className="text-lg font-semibold text-foreground">{credits}</span>
                </div>
              </div>

              <Button
                variant="hero"
                size="lg"
                onClick={handleGenerateScenes}
                disabled={wordCount < minWords || isGeneratingScenes}
                className="w-full sm:w-auto transition-transform active:scale-95 shrink-0"
              >
                {isGeneratingScenes ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Analyzing Story...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Generate Scene Breakdown
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2.5: Hero Assets */}
      {currentStep === "assets" && (
        <Card variant="glass" className="animate-scale-in">
          <CardHeader>
            <CardTitle>Hero Asset Required</CardTitle>
            <CardDescription>
              This story includes recurring characters. Generate a single hero reference image before rendering.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {heroAsset ? (
              <div className="space-y-4">
                <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-border bg-black/50">
                  <img
                    src={heroAsset.url}
                    alt="Hero Character"
                    className="object-contain w-full h-full"
                    referrerPolicy="no-referrer"
                  />
                </div>
                {/* DEBUG: Temporary URL display */}
                <div className="text-xs text-muted-foreground break-all p-2 bg-muted rounded">
                  Debug URL: {heroAsset.url || "MISSING"}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hero-refinement">Refinement Instructions (Optional)</Label>
                  <Textarea
                    id="hero-refinement"
                    placeholder="e.g. Make the character look older, change hair color to red..."
                    value={heroRefinement}
                    onChange={(e) => setHeroRefinement(e.target.value)}
                    className="h-20 resize-none"
                  />
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={async () => {
                      if (!projectId) return;
                      setIsGeneratingAssets(true);
                      try {
                        const response = await api.post(`/projects/${projectId}/hero-assets/generate`, {
                          regenerate: true,
                          userInstructions: heroRefinement
                        });
                        setHeroAsset(response.data.asset);
                        setHeroRefinement(""); // Clear after success
                        toast({ title: "New hero asset generated" });
                      } catch (e: any) {
                        toast({ variant: "destructive", title: "Regeneration failed", description: e.message || "Failed to regenerate" });
                      } finally {
                        setIsGeneratingAssets(false);
                      }
                    }}
                    disabled={isGeneratingAssets}
                  >
                    {isGeneratingAssets ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
                    Regenerate
                  </Button>

                  <Button
                    variant="hero"
                    className="flex-1"
                    onClick={async () => {
                      if (!projectId) return;
                      try {
                        await api.post(`/projects/${projectId}/generate`, buildGenerationPayload());
                        setCurrentStep("rendering");
                        setRenderProgress(10);
                        pollingIntervalRef.current = setInterval(() => {
                          pollJobStatus(projectId);
                        }, 3000);
                      } catch (e: any) {
                        toast({ variant: "destructive", title: "Rendering failed", description: e.message });
                      }
                    }}
                  >
                    <Check className="mr-2 h-4 w-4" />
                    Approve & Render
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                onClick={async () => {
                  if (!projectId) return;
                  setIsGeneratingAssets(true);
                  try {
                    const response = await api.post(`/projects/${projectId}/hero-assets/generate`);

                    // If hero assets were skipped (not required), proceed directly to rendering
                    if (response.data?.skipped) {
                      toast({
                        title: "Hero assets skipped",
                        description: response.data?.message || "Hero assets not required for this project.",
                      });
                      await api.post(`/projects/${projectId}/generate`, buildGenerationPayload());
                      setCurrentStep("rendering");
                      setRenderProgress(10);
                      pollingIntervalRef.current = setInterval(() => {
                        pollJobStatus(projectId);
                      }, 3000);
                      return;
                    }

                    toast({
                      title: "Hero asset ready",
                      description: "Review the hero image before rendering.",
                    });
                    setHeroAsset(response.data.asset);
                  } catch (error: any) {
                    toast({
                      variant: "destructive",
                      title: "Hero asset failed",
                      description: error.response?.data?.error || error.message || "Failed to generate hero asset.",
                    });
                  } finally {
                    setIsGeneratingAssets(false);
                  }
                }}
                disabled={isGeneratingAssets}
              >
                {isGeneratingAssets ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Generate Hero Image
                  </>
                )}
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Step 2: Scene Breakdown */}
      {currentStep === "scenes" && (
        <Card variant="glass" className="animate-scale-in">
          <CardHeader>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <CardTitle>Scene Breakdown</CardTitle>
                <CardDescription>
                  Review and edit your scenes before rendering. Drag to reorder, or remove scenes you don't need.
                </CardDescription>
              </div>
              <Badge variant="secondary" className="shrink-0">
                {scenes.length} scenes • ~{scenes.reduce((acc, s) => acc + parseInt(s.duration), 0)}s total
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {scenes.map((scene, index) => (
              <div
                key={scene.id}
                className="flex items-start gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg bg-secondary/30 border border-border group hover:border-primary/30 transition-all duration-200 animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="cursor-grab opacity-50 group-hover:opacity-100 transition-opacity hidden sm:block">
                  <GripVertical className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="flex-1 space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline">Scene {index + 1}</Badge>
                    <Badge variant="secondary">{scene.shotType}</Badge>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {scene.duration}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{scene.description}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive shrink-0 focus-ring"
                  onClick={() => removeScene(scene.id)}
                  aria-label={`Remove scene ${index + 1}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between pt-4 border-t border-border gap-3">
              <Button variant="ghost" onClick={() => setCurrentStep("story")} className="focus-ring">
                <ArrowLeft className="h-4 w-4" />
                Back to Story
              </Button>
              <Button
                variant="hero"
                size="lg"
                onClick={handleStartRendering}
                disabled={scenes.length === 0}
                className="transition-transform active:scale-95"
              >
                <Sparkles className="h-4 w-4" />
                Approve & Generate
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Rendering */}
      {currentStep === "rendering" && (
        <Card variant="glass" className="animate-scale-in">
          <CardHeader className="text-center">
            <CardTitle>Rendering Your Film</CardTitle>
            <CardDescription>
              This may take several minutes. Quality takes time — sit back and let the AI Director work its magic.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* Overall progress */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Overall Progress</span>
                <span className="text-primary font-medium">{renderProgress}%</span>
              </div>
              <Progress value={renderProgress} indicatorColor="gradient" className="h-3" />
            </div>

            {/* Scene progress */}
            <div className="space-y-3">
              {scenes.map((scene, index) => {
                const sceneProgress = Math.min(100, Math.max(0, (renderProgress - index * 20) * 5));
                const status = sceneProgress >= 100 ? "done" : sceneProgress > 0 ? "rendering" : "queued";

                return (
                  <div
                    key={scene.id}
                    className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 p-3 rounded-lg bg-secondary/30 transition-colors"
                  >
                    <div className="w-full sm:w-20 text-sm font-medium">Scene {index + 1}</div>
                    <div className="flex-1 w-full">
                      <Progress
                        value={sceneProgress}
                        progressSize="sm"
                        indicatorColor={status === "done" ? "success" : "default"}
                      />
                    </div>
                    <Badge
                      variant={status === "done" ? "completed" : status === "rendering" ? "rendering" : "queued"}
                      className="shrink-0"
                    >
                      {status === "done" ? "Done" : status === "rendering" ? "Rendering..." : "Queued"}
                    </Badge>
                  </div>
                );
              })}
            </div>

            <div className="text-center text-sm text-muted-foreground pb-4">
              Estimated time remaining: ~{Math.max(1, Math.ceil((100 - renderProgress) / 10))} minutes
            </div>

            <div className="flex justify-center pt-2 border-t border-border/50">
              <Button 
                variant="outline" 
                className="text-destructive hover:bg-destructive/10 border-destructive/20 gap-2"
                onClick={handleCancel}
              >
                <Trash2 className="h-4 w-4" />
                Stop All & Save Credits
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
