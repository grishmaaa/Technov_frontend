import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Sparkles,
  Clock,
  Palette,
  Volume2,
  Zap,
  Smartphone,
  Lock,
  Loader2,
  ChevronDown,
  Type,
  Film,
  Ratio,
  MessageSquare,
  Sun,
  PenTool,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";

export interface StudioSettings {
  story: string;
  duration: "8s" | "30s" | "60s";
  aspectRatio: "16:9" | "9:16" | "1:1" | "4:3";
  quality: "basic" | "standard" | "ultra-cinema" | "fast";
  artisticAtmosphere: string;
  productionStyle: string;
  contentFocus: string;
  visualMood: string;
  audioMode: string;
  textMode: string;
  musicEnabled: boolean;
  hookEnabled: boolean;
  formatsEnabled: boolean;
}

interface ToolsPanelProps {
  settings: StudioSettings;
  onSettingsChange: (settings: StudioSettings) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  currentSlide: number;
  error?: string | null;
}

export function ToolsPanel({
  settings,
  onSettingsChange,
  onGenerate,
  isGenerating,
  currentSlide,
  error,
}: ToolsPanelProps) {
  const [userPlan, setUserPlan] = useState<"base" | "pro" | "elite">("base");
  const [credits, setCredits] = useState(0);
  const [isPlanLoading, setIsPlanLoading] = useState(true);
  const [openSections, setOpenSections] = useState({
    style: true,
    technical: false,
    audio: false,
    extras: false,
  });

  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const response = await api.get("/auth/me");
        setUserPlan(response.data.plan || "base");
        setCredits(response.data.credits || 0);
      } catch (error) {
        console.error("Failed to fetch user info:", error);
      } finally {
        setIsPlanLoading(false);
      }
    };
    fetchUserInfo();
  }, []);

  const isProUser = userPlan === "pro" || userPlan === "elite";
  const isEliteUser = userPlan === "elite";
  const isBaseUser = userPlan === "base";
  const isDisabled = currentSlide > 0;

  const wordCount = settings.story.trim().split(/\s+/).filter(Boolean).length;
  const minWords = 10;

  const updateSetting = <K extends keyof StudioSettings>(
    key: K,
    value: StudioSettings[K]
  ) => {
    onSettingsChange({ ...settings, [key]: value });
  };

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const estimatedCost = settings.duration === "60s" ? 60 : settings.duration === "30s" ? 30 : 8;

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border shrink-0">
        <h2 className="text-base font-display font-bold flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          Create Film
        </h2>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 space-y-4">
          {/* Story Input - Always Visible */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-medium flex items-center gap-1.5">
                <PenTool className="h-3 w-3 text-muted-foreground" />
                Your Story
              </Label>
              <span className={cn(
                "text-[10px]",
                wordCount < minWords ? "text-destructive" : "text-muted-foreground"
              )}>
                {wordCount}/{minWords}+ words
              </span>
            </div>
            <Textarea
              placeholder="Describe your video concept... A lone astronaut discovers an ancient temple on Mars..."
              className="min-h-[100px] text-sm resize-none bg-background/50"
              value={settings.story}
              onChange={(e) => updateSetting("story", e.target.value)}
              disabled={isDisabled}
            />
            {error && (
              <p className="text-xs text-destructive flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {error}
              </p>
            )}
          </div>

          {/* Duration & Aspect - Compact Row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs flex items-center gap-1">
                <Clock className="h-3 w-3 text-muted-foreground" />
                Duration
              </Label>
              {isPlanLoading ? (
                <Skeleton className="h-9 w-full" />
              ) : (
                <ToggleGroup
                  type="single"
                  value={settings.duration}
                  onValueChange={(v) => {
                    if (!v) return;
                    if (v === "30s" && isBaseUser) return;
                    if (v === "60s" && !isEliteUser) return;
                    updateSetting("duration", v as StudioSettings["duration"]);
                  }}
                  className="grid grid-cols-3 gap-1"
                  disabled={isDisabled}
                >
                  <ToggleGroupItem
                    value="8s"
                    className="h-8 text-xs data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
                  >
                    8s
                  </ToggleGroupItem>
                  <ToggleGroupItem
                    value="30s"
                    disabled={isBaseUser}
                    className={cn(
                      "h-8 text-xs data-[state=on]:bg-primary data-[state=on]:text-primary-foreground relative",
                      isBaseUser && "opacity-50"
                    )}
                  >
                    30s
                    {isBaseUser && <Lock className="h-2.5 w-2.5 absolute top-0.5 right-0.5" />}
                  </ToggleGroupItem>
                  <ToggleGroupItem
                    value="60s"
                    disabled={!isEliteUser}
                    className={cn(
                      "h-8 text-xs data-[state=on]:bg-primary data-[state=on]:text-primary-foreground relative",
                      !isEliteUser && "opacity-50"
                    )}
                  >
                    60s
                    {!isEliteUser && <Lock className="h-2.5 w-2.5 absolute top-0.5 right-0.5" />}
                  </ToggleGroupItem>
                </ToggleGroup>
              )}
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs flex items-center gap-1">
                <Ratio className="h-3 w-3 text-muted-foreground" />
                Ratio
              </Label>
              <Select
                value={settings.aspectRatio}
                onValueChange={(v) => updateSetting("aspectRatio", v as StudioSettings["aspectRatio"])}
                disabled={isDisabled}
              >
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="16:9">16:9 Landscape</SelectItem>
                  <SelectItem value="9:16">9:16 Portrait</SelectItem>
                  <SelectItem value="1:1">1:1 Square</SelectItem>
                  <SelectItem value="4:3">4:3 Classic</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Style Section - Collapsible */}
          <Collapsible open={openSections.style} onOpenChange={() => toggleSection("style")}>
            <CollapsibleTrigger className="flex items-center justify-between w-full py-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors">
              <span className="flex items-center gap-1.5">
                <Palette className="h-3 w-3" />
                Style & Atmosphere
              </span>
              <ChevronDown className={cn("h-3 w-3 transition-transform", openSections.style && "rotate-180")} />
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-3 pt-2">
              {/* Production Style */}
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Production Style</Label>
                <ToggleGroup
                  type="single"
                  value={settings.productionStyle}
                  onValueChange={(v) => {
                    if (!v) return;
                    if ((v === "cinematic-epic" || v === "performance-pro") && !isProUser) return;
                    updateSetting("productionStyle", v);
                  }}
                  className="grid grid-cols-2 gap-1"
                  disabled={isDisabled}
                >
                  <ToggleGroupItem value="social-vlog" className="h-7 text-[11px] data-[state=on]:bg-primary data-[state=on]:text-primary-foreground">
                    Social Vlog
                  </ToggleGroupItem>
                  <ToggleGroupItem value="standard-clean" className="h-7 text-[11px] data-[state=on]:bg-primary data-[state=on]:text-primary-foreground">
                    Standard
                  </ToggleGroupItem>
                  <ToggleGroupItem
                    value="cinematic-epic"
                    disabled={!isProUser}
                    className={cn("h-7 text-[11px] data-[state=on]:bg-primary data-[state=on]:text-primary-foreground relative", !isProUser && "opacity-50")}
                  >
                    Cinematic
                    {!isProUser && <Lock className="h-2 w-2 absolute top-0.5 right-0.5" />}
                  </ToggleGroupItem>
                  <ToggleGroupItem
                    value="performance-pro"
                    disabled={!isProUser}
                    className={cn("h-7 text-[11px] data-[state=on]:bg-primary data-[state=on]:text-primary-foreground relative", !isProUser && "opacity-50")}
                  >
                    Performance
                    {!isProUser && <Lock className="h-2 w-2 absolute top-0.5 right-0.5" />}
                  </ToggleGroupItem>
                </ToggleGroup>
              </div>

              {/* Artistic Atmosphere */}
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Artistic Atmosphere</Label>
                <Select
                  value={settings.artisticAtmosphere}
                  onValueChange={(v) => {
                    if (!isProUser && ["cyberpunk", "modern-anime", "hand-drawn-sketch"].includes(v)) return;
                    updateSetting("artisticAtmosphere", v);
                  }}
                  disabled={isDisabled}
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="photorealistic">Photorealistic</SelectItem>
                    <SelectItem value="film-noir">Film Noir</SelectItem>
                    <SelectItem value="vintage-35mm">Vintage 35mm</SelectItem>
                    <SelectItem value="cyberpunk" disabled={!isProUser}>
                      <span className="flex items-center gap-2">Cyberpunk {!isProUser && <Badge variant="outline" className="text-[9px] py-0 px-1">PRO</Badge>}</span>
                    </SelectItem>
                    <SelectItem value="modern-anime" disabled={!isProUser}>
                      <span className="flex items-center gap-2">Modern Anime {!isProUser && <Badge variant="outline" className="text-[9px] py-0 px-1">PRO</Badge>}</span>
                    </SelectItem>
                    <SelectItem value="hand-drawn-sketch" disabled={!isProUser}>
                      <span className="flex items-center gap-2">Hand-drawn {!isProUser && <Badge variant="outline" className="text-[9px] py-0 px-1">PRO</Badge>}</span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Visual Mood */}
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Cinematic Mood</Label>
                <Select
                  value={settings.visualMood}
                  onValueChange={(v) => {
                    if (!isProUser && ["golden-ethereal", "high-contrast-noir", "hyper-saturated"].includes(v)) return;
                    updateSetting("visualMood", v);
                  }}
                  disabled={isDisabled}
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="neutral-auto">Neutral / Auto</SelectItem>
                    <SelectItem value="raw-gritty">Raw & Gritty</SelectItem>
                    <SelectItem value="golden-ethereal" disabled={!isProUser}>
                      <span className="flex items-center gap-2">Golden Ethereal {!isProUser && <Badge variant="outline" className="text-[9px] py-0 px-1">PRO</Badge>}</span>
                    </SelectItem>
                    <SelectItem value="high-contrast-noir" disabled={!isProUser}>
                      <span className="flex items-center gap-2">High-Contrast Noir {!isProUser && <Badge variant="outline" className="text-[9px] py-0 px-1">PRO</Badge>}</span>
                    </SelectItem>
                    <SelectItem value="hyper-saturated" disabled={!isProUser}>
                      <span className="flex items-center gap-2">Hyper-Saturated {!isProUser && <Badge variant="outline" className="text-[9px] py-0 px-1">PRO</Badge>}</span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CollapsibleContent>
          </Collapsible>

          {/* Technical Section */}
          <Collapsible open={openSections.technical} onOpenChange={() => toggleSection("technical")}>
            <CollapsibleTrigger className="flex items-center justify-between w-full py-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors">
              <span className="flex items-center gap-1.5">
                <Film className="h-3 w-3" />
                Quality & Content
              </span>
              <ChevronDown className={cn("h-3 w-3 transition-transform", openSections.technical && "rotate-180")} />
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-3 pt-2">
              {/* Quality */}
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Quality Tier</Label>
                <Select
                  value={settings.quality}
                  onValueChange={(v) => updateSetting("quality", v as StudioSettings["quality"])}
                  disabled={isDisabled || !isProUser}
                >
                  <SelectTrigger className={cn("h-8 text-xs", !isProUser && "opacity-60")}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="basic">Basic (Standard)</SelectItem>
                    {isProUser && <SelectItem value="standard">Standard HD</SelectItem>}
                    {isProUser && <SelectItem value="ultra-cinema">Ultra Cinema</SelectItem>}
                    {isEliteUser && <SelectItem value="fast">Veo Fast (Elite)</SelectItem>}
                  </SelectContent>
                </Select>
                {!isProUser && (
                  <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                    <Lock className="h-2.5 w-2.5" /> Upgrade for more options
                  </p>
                )}
              </div>

              {/* Content Focus */}
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Dialogue & Scene Mix</Label>
                <Select
                  value={settings.contentFocus}
                  onValueChange={(v) => {
                    if (v === "performance-driven" && !isProUser) return;
                    updateSetting("contentFocus", v);
                  }}
                  disabled={isDisabled}
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pure-visuals">Pure Visuals (No Dialogue)</SelectItem>
                    <SelectItem value="balanced-narrative">Balanced Narrative (50/50)</SelectItem>
                    <SelectItem value="performance-driven" disabled={!isProUser}>
                      <span className="flex items-center gap-2">Performance Driven {!isProUser && <Badge variant="outline" className="text-[9px] py-0 px-1">PRO</Badge>}</span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CollapsibleContent>
          </Collapsible>

          {/* Audio Section */}
          <Collapsible open={openSections.audio} onOpenChange={() => toggleSection("audio")}>
            <CollapsibleTrigger className="flex items-center justify-between w-full py-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors">
              <span className="flex items-center gap-1.5">
                <Volume2 className="h-3 w-3" />
                Audio & Text
              </span>
              <ChevronDown className={cn("h-3 w-3 transition-transform", openSections.audio && "rotate-180")} />
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-3 pt-2">
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Dialogue Mode</Label>
                  <Select
                    value={settings.audioMode}
                    onValueChange={(v) => updateSetting("audioMode", v)}
                    disabled={isDisabled}
                  >
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NO_DIALOGUE">Ambient Only</SelectItem>
                      <SelectItem value="DIALOGUE_ONLY">Dialogue Only</SelectItem>
                      <SelectItem value="MIX">Mix (Dialogue + VO)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">On-Screen Text</Label>
                  <Select
                    value={settings.textMode}
                    onValueChange={(v) => updateSetting("textMode", v)}
                    disabled={isDisabled}
                  >
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NO_TEXT">No Text</SelectItem>
                      <SelectItem value="TEXT_ONLY">Text Only</SelectItem>
                      <SelectItem value="TEXT_PLUS_VO">Text + VO</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center justify-between py-1.5 px-2 rounded-md bg-muted/30">
                <span className="text-xs">Background Music</span>
                <Switch
                  checked={settings.musicEnabled}
                  onCheckedChange={(checked) => updateSetting("musicEnabled", checked)}
                  disabled={isDisabled}
                  className="scale-75"
                />
              </div>
            </CollapsibleContent>
          </Collapsible>

          {/* Extras Section */}
          <Collapsible open={openSections.extras} onOpenChange={() => toggleSection("extras")}>
            <CollapsibleTrigger className="flex items-center justify-between w-full py-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors">
              <span className="flex items-center gap-1.5">
                <Zap className="h-3 w-3" />
                Enhancements
              </span>
              <ChevronDown className={cn("h-3 w-3 transition-transform", openSections.extras && "rotate-180")} />
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-2 pt-2">
              <div className="flex items-center justify-between py-1.5 px-2 rounded-md bg-muted/30">
                <div>
                  <span className="text-xs">Hook Intro</span>
                  <p className="text-[10px] text-muted-foreground">3s attention grabber</p>
                </div>
                <Switch
                  checked={settings.hookEnabled}
                  onCheckedChange={(checked) => updateSetting("hookEnabled", checked)}
                  disabled={isDisabled}
                  className="scale-75"
                />
              </div>
              <div className="flex items-center justify-between py-1.5 px-2 rounded-md bg-muted/30">
                <div className="flex items-center gap-1.5">
                  <Smartphone className="h-3 w-3 text-muted-foreground" />
                  <div>
                    <span className="text-xs">Social Formats</span>
                    <p className="text-[10px] text-muted-foreground">TikTok, IG, YT</p>
                  </div>
                </div>
                <Switch
                  checked={settings.formatsEnabled}
                  onCheckedChange={(checked) => updateSetting("formatsEnabled", checked)}
                  disabled={isDisabled}
                  className="scale-75"
                />
              </div>
            </CollapsibleContent>
          </Collapsible>
        </div>
      </div>

      {/* Footer - Generate */}
      <div className="p-4 border-t border-border space-y-3 shrink-0 bg-card/80 backdrop-blur-sm">
        {/* Cost Summary */}
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-3">
            <span className="text-muted-foreground">Cost:</span>
            <span className="font-bold text-primary">~{estimatedCost}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">Balance:</span>
            <span className="font-semibold">{credits}</span>
          </div>
        </div>

        <Button
          variant="hero"
          size="default"
          className="w-full"
          onClick={onGenerate}
          disabled={isGenerating || currentSlide > 0 || wordCount < minWords}
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 mr-2" />
              Generate Scenes
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
