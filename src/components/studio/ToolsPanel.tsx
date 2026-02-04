import { useState, useEffect, useRef } from "react";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Clock,
  Palette,
  Volume2,
  Zap,
  Smartphone,
  Lock,
  Loader2,
  ChevronDown,
  Film,
  Ratio,
  AlertCircle,
  Clapperboard,
  ArrowUp,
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

// Duration pill component
function DurationPill({
  value,
  selected,
  locked,
  disabled,
  onClick,
}: {
  value: string;
  selected: boolean;
  locked?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || locked}
      className={cn(
        "relative h-10 px-4 rounded-full text-sm font-medium transition-all duration-300",
        selected
          ? "pill-active text-primary-foreground"
          : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground",
        (disabled || locked) && "opacity-50 cursor-not-allowed"
      )}
    >
      {value}
      {locked && (
        <Lock className="h-2.5 w-2.5 absolute top-1 right-1 text-muted-foreground" />
      )}
    </button>
  );
}

// Glass select component wrapper
function GlassSelect({
  value,
  onValueChange,
  disabled,
  children,
  placeholder,
}: {
  value: string;
  onValueChange: (v: string) => void;
  disabled?: boolean;
  children: React.ReactNode;
  placeholder?: string;
}) {
  return (
    <Select value={value} onValueChange={onValueChange} disabled={disabled}>
      <SelectTrigger className="h-10 bg-muted/30 border-border/50 backdrop-blur-sm hover:bg-muted/50 transition-colors">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent className="glass-card border-border/50">
        {children}
      </SelectContent>
    </Select>
  );
}

// Glass switch row
function GlassSwitchRow({
  icon: Icon,
  label,
  sublabel,
  checked,
  onCheckedChange,
  disabled,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  label: string;
  sublabel?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-3 px-4 rounded-xl bg-muted/20 border border-border/30 backdrop-blur-sm">
      <div className="flex items-center gap-3">
        {Icon && <Icon className="h-4 w-4 text-primary/70" />}
        <div>
          <span className="text-sm font-medium">{label}</span>
          {sublabel && (
            <p className="text-xs text-muted-foreground">{sublabel}</p>
          )}
        </div>
      </div>
      <Switch
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        className="data-[state=checked]:bg-primary"
      />
    </div>
  );
}

// ChatGPT-style Prompt Input Component
function ChatPromptInput({
  value,
  onChange,
  onSubmit,
  isGenerating,
  disabled,
  error,
  wordCount,
  minWords,
  estimatedCost,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isGenerating: boolean;
  disabled: boolean;
  error?: string | null;
  wordCount: number;
  minWords: number;
  estimatedCost: number;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const canSubmit = wordCount >= minWords && !isGenerating && !disabled;

  // Auto-expand textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      const newHeight = Math.min(textarea.scrollHeight, 180); // max ~6 rows
      textarea.style.height = `${Math.max(44, newHeight)}px`;
    }
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && canSubmit) {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <div className="p-4 border-t border-border/50 shrink-0 bg-gradient-to-t from-background to-transparent space-y-3">
      {/* Cost indicator */}
      <div className="flex items-center justify-between text-xs px-1">
        <span className="text-muted-foreground">
          Est. <span className="font-semibold text-primary">~{estimatedCost}</span> credits
        </span>
        <span
          className={cn(
            "px-2 py-0.5 rounded-full text-[10px] font-medium",
            wordCount < minWords
              ? "bg-muted text-muted-foreground"
              : "bg-primary/20 text-primary"
          )}
        >
          {wordCount}/{minWords}+ words
        </span>
      </div>

      {/* Chat-style input container */}
      <div className="chat-input-container rounded-2xl p-3">
        <div className="flex items-end gap-3">
          {/* Expandable textarea */}
          <textarea
            ref={textareaRef}
            placeholder="Describe your video concept..."
            className="flex-1 bg-transparent text-sm resize-none border-none outline-none placeholder:text-muted-foreground/60 min-h-[44px] max-h-[180px] py-2"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            rows={1}
          />

          {/* Send button */}
          <button
            onClick={onSubmit}
            disabled={!canSubmit}
            className={cn(
              "send-button-chat w-10 h-10 rounded-full flex items-center justify-center shrink-0",
              "text-primary-foreground"
            )}
          >
            {isGenerating ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <ArrowUp className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Error display */}
      {error && (
        <div className="p-2 rounded-lg bg-destructive/10 border border-destructive/30">
          <p className="text-xs text-destructive flex items-center gap-1.5">
            <AlertCircle className="h-3.5 w-3.5" />
            {error}
          </p>
        </div>
      )}
    </div>
  );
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

  const estimatedCost =
    settings.duration === "60s" ? 60 : settings.duration === "30s" ? 30 : 8;

  return (
    <div className="h-full flex flex-col bg-gradient-to-b from-background via-background to-primary/5">
      {/* Header with ambient glow */}
      <div className="relative p-5 border-b border-border/50 shrink-0">
        <div className="absolute inset-0 bg-gradient-radial from-primary/10 via-transparent to-transparent opacity-50" />
        <div className="relative flex items-center justify-between">
          <h2 className="text-lg font-display font-bold flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary/20 glow-subtle">
              <Clapperboard className="h-5 w-5 text-primary" />
            </div>
            <span className="text-gradient">Create Film</span>
          </h2>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-muted-foreground">Credits:</span>
            <span className="font-bold text-primary">{credits}</span>
          </div>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-5 space-y-6">
          {/* Duration - Kling-style Pills */}
          <div className="space-y-3">
            <Label className="text-sm font-medium flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary/70" />
              Duration
            </Label>
            {isPlanLoading ? (
              <Skeleton className="h-10 w-full" />
            ) : (
              <div className="flex gap-2">
                <DurationPill
                  value="8s"
                  selected={settings.duration === "8s"}
                  disabled={isDisabled}
                  onClick={() => updateSetting("duration", "8s")}
                />
                <DurationPill
                  value="30s"
                  selected={settings.duration === "30s"}
                  locked={isBaseUser}
                  disabled={isDisabled}
                  onClick={() =>
                    !isBaseUser && updateSetting("duration", "30s")
                  }
                />
                <DurationPill
                  value="60s"
                  selected={settings.duration === "60s"}
                  locked={!isEliteUser}
                  disabled={isDisabled}
                  onClick={() =>
                    isEliteUser && updateSetting("duration", "60s")
                  }
                />
              </div>
            )}
          </div>

          {/* Aspect Ratio - Glass Select */}
          <div className="space-y-3">
            <Label className="text-sm font-medium flex items-center gap-2">
              <Ratio className="h-4 w-4 text-primary/70" />
              Aspect Ratio
            </Label>
            <GlassSelect
              value={settings.aspectRatio}
              onValueChange={(v) =>
                updateSetting("aspectRatio", v as StudioSettings["aspectRatio"])
              }
              disabled={isDisabled}
            >
              <SelectItem value="16:9">16:9 Landscape</SelectItem>
              <SelectItem value="9:16">9:16 Portrait</SelectItem>
              <SelectItem value="1:1">1:1 Square</SelectItem>
              <SelectItem value="4:3">4:3 Classic</SelectItem>
            </GlassSelect>
          </div>

          {/* Style Section - Collapsible */}
          <Collapsible
            open={openSections.style}
            onOpenChange={() => toggleSection("style")}
          >
            <CollapsibleTrigger className="flex items-center justify-between w-full py-3 px-4 rounded-xl bg-muted/20 border border-border/30 hover:bg-muted/30 transition-colors">
              <span className="flex items-center gap-2 text-sm font-medium">
                <Palette className="h-4 w-4 text-primary/70" />
                Style & Atmosphere
              </span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-muted-foreground transition-transform duration-300",
                  openSections.style && "rotate-180"
                )}
              />
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-4 pt-4">
              {/* Production Style */}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Production Style
                </Label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: "social-vlog", label: "Social Vlog", pro: false },
                    { value: "standard-clean", label: "Standard", pro: false },
                    { value: "cinematic-epic", label: "Cinematic", pro: true },
                    {
                      value: "performance-pro",
                      label: "Performance",
                      pro: true,
                    },
                  ].map((style) => (
                    <button
                      key={style.value}
                      onClick={() =>
                        (!style.pro || isProUser) &&
                        updateSetting("productionStyle", style.value)
                      }
                      disabled={isDisabled || (style.pro && !isProUser)}
                      className={cn(
                        "relative h-9 rounded-lg text-xs font-medium transition-all duration-200",
                        settings.productionStyle === style.value
                          ? "pill-active text-primary-foreground"
                          : "bg-muted/30 text-muted-foreground hover:bg-muted/50 hover:text-foreground border border-border/30",
                        style.pro && !isProUser && "opacity-50 cursor-not-allowed"
                      )}
                    >
                      {style.label}
                      {style.pro && !isProUser && (
                        <Lock className="h-2 w-2 absolute top-1 right-1" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Artistic Atmosphere */}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Artistic Atmosphere
                </Label>
                <GlassSelect
                  value={settings.artisticAtmosphere}
                  onValueChange={(v) => {
                    if (
                      !isProUser &&
                      ["cyberpunk", "modern-anime", "hand-drawn-sketch"].includes(
                        v
                      )
                    )
                      return;
                    updateSetting("artisticAtmosphere", v);
                  }}
                  disabled={isDisabled}
                >
                  <SelectItem value="photorealistic">Photorealistic</SelectItem>
                  <SelectItem value="film-noir">Film Noir</SelectItem>
                  <SelectItem value="vintage-35mm">Vintage 35mm</SelectItem>
                  <SelectItem value="cyberpunk" disabled={!isProUser}>
                    <span className="flex items-center gap-2">
                      Cyberpunk{" "}
                      {!isProUser && (
                        <Badge
                          variant="outline"
                          className="text-[9px] py-0 px-1"
                        >
                          PRO
                        </Badge>
                      )}
                    </span>
                  </SelectItem>
                  <SelectItem value="modern-anime" disabled={!isProUser}>
                    <span className="flex items-center gap-2">
                      Modern Anime{" "}
                      {!isProUser && (
                        <Badge
                          variant="outline"
                          className="text-[9px] py-0 px-1"
                        >
                          PRO
                        </Badge>
                      )}
                    </span>
                  </SelectItem>
                  <SelectItem value="hand-drawn-sketch" disabled={!isProUser}>
                    <span className="flex items-center gap-2">
                      Hand-drawn{" "}
                      {!isProUser && (
                        <Badge
                          variant="outline"
                          className="text-[9px] py-0 px-1"
                        >
                          PRO
                        </Badge>
                      )}
                    </span>
                  </SelectItem>
                </GlassSelect>
              </div>

              {/* Visual Mood */}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Cinematic Mood
                </Label>
                <GlassSelect
                  value={settings.visualMood}
                  onValueChange={(v) => {
                    if (
                      !isProUser &&
                      [
                        "golden-ethereal",
                        "high-contrast-noir",
                        "hyper-saturated",
                      ].includes(v)
                    )
                      return;
                    updateSetting("visualMood", v);
                  }}
                  disabled={isDisabled}
                >
                  <SelectItem value="neutral-auto">Neutral / Auto</SelectItem>
                  <SelectItem value="raw-gritty">Raw & Gritty</SelectItem>
                  <SelectItem value="golden-ethereal" disabled={!isProUser}>
                    <span className="flex items-center gap-2">
                      Golden Ethereal{" "}
                      {!isProUser && (
                        <Badge
                          variant="outline"
                          className="text-[9px] py-0 px-1"
                        >
                          PRO
                        </Badge>
                      )}
                    </span>
                  </SelectItem>
                  <SelectItem value="high-contrast-noir" disabled={!isProUser}>
                    <span className="flex items-center gap-2">
                      High-Contrast Noir{" "}
                      {!isProUser && (
                        <Badge
                          variant="outline"
                          className="text-[9px] py-0 px-1"
                        >
                          PRO
                        </Badge>
                      )}
                    </span>
                  </SelectItem>
                  <SelectItem value="hyper-saturated" disabled={!isProUser}>
                    <span className="flex items-center gap-2">
                      Hyper-Saturated{" "}
                      {!isProUser && (
                        <Badge
                          variant="outline"
                          className="text-[9px] py-0 px-1"
                        >
                          PRO
                        </Badge>
                      )}
                    </span>
                  </SelectItem>
                </GlassSelect>
              </div>
            </CollapsibleContent>
          </Collapsible>

          {/* Technical Section */}
          <Collapsible
            open={openSections.technical}
            onOpenChange={() => toggleSection("technical")}
          >
            <CollapsibleTrigger className="flex items-center justify-between w-full py-3 px-4 rounded-xl bg-muted/20 border border-border/30 hover:bg-muted/30 transition-colors">
              <span className="flex items-center gap-2 text-sm font-medium">
                <Film className="h-4 w-4 text-primary/70" />
                Quality & Content
              </span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-muted-foreground transition-transform duration-300",
                  openSections.technical && "rotate-180"
                )}
              />
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-4 pt-4">
              {/* Quality */}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Quality Tier
                </Label>
                <GlassSelect
                  value={settings.quality}
                  onValueChange={(v) =>
                    updateSetting("quality", v as StudioSettings["quality"])
                  }
                  disabled={isDisabled || !isProUser}
                >
                  <SelectItem value="basic">Basic (Standard)</SelectItem>
                  {isProUser && (
                    <SelectItem value="standard">Standard HD</SelectItem>
                  )}
                  {isProUser && (
                    <SelectItem value="ultra-cinema">Ultra Cinema</SelectItem>
                  )}
                  {isEliteUser && (
                    <SelectItem value="fast">Veo Fast (Elite)</SelectItem>
                  )}
                </GlassSelect>
                {!isProUser && (
                  <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                    <Lock className="h-2.5 w-2.5" /> Upgrade for more options
                  </p>
                )}
              </div>

              {/* Content Focus */}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">
                  Dialogue & Scene Mix
                </Label>
                <GlassSelect
                  value={settings.contentFocus}
                  onValueChange={(v) => {
                    if (v === "performance-driven" && !isProUser) return;
                    updateSetting("contentFocus", v);
                  }}
                  disabled={isDisabled}
                >
                  <SelectItem value="pure-visuals">
                    Pure Visuals (No Dialogue)
                  </SelectItem>
                  <SelectItem value="balanced-narrative">
                    Balanced Narrative (50/50)
                  </SelectItem>
                  <SelectItem value="performance-driven" disabled={!isProUser}>
                    <span className="flex items-center gap-2">
                      Performance Driven{" "}
                      {!isProUser && (
                        <Badge
                          variant="outline"
                          className="text-[9px] py-0 px-1"
                        >
                          PRO
                        </Badge>
                      )}
                    </span>
                  </SelectItem>
                </GlassSelect>
              </div>
            </CollapsibleContent>
          </Collapsible>

          {/* Audio Section */}
          <Collapsible
            open={openSections.audio}
            onOpenChange={() => toggleSection("audio")}
          >
            <CollapsibleTrigger className="flex items-center justify-between w-full py-3 px-4 rounded-xl bg-muted/20 border border-border/30 hover:bg-muted/30 transition-colors">
              <span className="flex items-center gap-2 text-sm font-medium">
                <Volume2 className="h-4 w-4 text-primary/70" />
                Audio & Text
              </span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-muted-foreground transition-transform duration-300",
                  openSections.audio && "rotate-180"
                )}
              />
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">
                    Dialogue Mode
                  </Label>
                  <GlassSelect
                    value={settings.audioMode}
                    onValueChange={(v) => updateSetting("audioMode", v)}
                    disabled={isDisabled}
                  >
                    <SelectItem value="NO_DIALOGUE">Ambient Only</SelectItem>
                    <SelectItem value="DIALOGUE_ONLY">Dialogue Only</SelectItem>
                    <SelectItem value="MIX">Mix (Dialogue + VO)</SelectItem>
                  </GlassSelect>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">
                    On-Screen Text
                  </Label>
                  <GlassSelect
                    value={settings.textMode}
                    onValueChange={(v) => updateSetting("textMode", v)}
                    disabled={isDisabled}
                  >
                    <SelectItem value="NO_TEXT">No Text</SelectItem>
                    <SelectItem value="TEXT_ONLY">Text Only</SelectItem>
                    <SelectItem value="TEXT_PLUS_VO">Text + VO</SelectItem>
                  </GlassSelect>
                </div>
              </div>

              <GlassSwitchRow
                icon={Volume2}
                label="Background Music"
                checked={settings.musicEnabled}
                onCheckedChange={(checked) =>
                  updateSetting("musicEnabled", checked)
                }
                disabled={isDisabled}
              />
            </CollapsibleContent>
          </Collapsible>

          {/* Extras Section */}
          <Collapsible
            open={openSections.extras}
            onOpenChange={() => toggleSection("extras")}
          >
            <CollapsibleTrigger className="flex items-center justify-between w-full py-3 px-4 rounded-xl bg-muted/20 border border-border/30 hover:bg-muted/30 transition-colors">
              <span className="flex items-center gap-2 text-sm font-medium">
                <Zap className="h-4 w-4 text-primary/70" />
                Enhancements
              </span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-muted-foreground transition-transform duration-300",
                  openSections.extras && "rotate-180"
                )}
              />
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-3 pt-4">
              <GlassSwitchRow
                icon={Zap}
                label="Hook Intro"
                sublabel="3s attention grabber"
                checked={settings.hookEnabled}
                onCheckedChange={(checked) =>
                  updateSetting("hookEnabled", checked)
                }
                disabled={isDisabled}
              />
              <GlassSwitchRow
                icon={Smartphone}
                label="Social Formats"
                sublabel="TikTok, IG, YT"
                checked={settings.formatsEnabled}
                onCheckedChange={(checked) =>
                  updateSetting("formatsEnabled", checked)
                }
                disabled={isDisabled}
              />
            </CollapsibleContent>
          </Collapsible>
        </div>
      </div>

      {/* ChatGPT-style Prompt Input */}
      <ChatPromptInput
        value={settings.story}
        onChange={(value) => updateSetting("story", value)}
        onSubmit={onGenerate}
        isGenerating={isGenerating}
        disabled={isDisabled}
        error={error}
        wordCount={wordCount}
        minWords={minWords}
        estimatedCost={estimatedCost}
      />
    </div>
  );
}
