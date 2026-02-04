import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card } from "@/components/ui/card";
import { Sparkles, Clock, Palette, Volume2, Zap, Smartphone, Lock, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";

export interface StudioSettings {
  duration: "8s" | "30s" | "60s";
  style: string;
  musicEnabled: boolean;
  voiceEnabled: boolean;
  voiceType: "male" | "female" | "neutral";
  hookEnabled: boolean;
  formatsEnabled: boolean;
}

interface ToolsPanelProps {
  settings: StudioSettings;
  onSettingsChange: (settings: StudioSettings) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  currentSlide: number;
}

const styleOptions = [
  { value: "cinematic", label: "Cinematic", locked: false },
  { value: "anime", label: "Anime", locked: false },
  { value: "noir", label: "Film Noir", locked: false },
  { value: "cyberpunk", label: "Cyberpunk", locked: true, tier: "PRO" },
  { value: "vintage", label: "Vintage 35mm", locked: false },
  { value: "documentary", label: "Documentary", locked: true, tier: "ELITE" },
];

export function ToolsPanel({
  settings,
  onSettingsChange,
  onGenerate,
  isGenerating,
  currentSlide,
}: ToolsPanelProps) {
  const [userPlan, setUserPlan] = useState<"base" | "pro" | "elite">("base");
  const [credits, setCredits] = useState(0);

  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const response = await api.get("/auth/me");
        setUserPlan(response.data.plan || "base");
        setCredits(response.data.credits || 0);
      } catch (error) {
        console.error("Failed to fetch user info:", error);
      }
    };
    fetchUserInfo();
  }, []);

  const isProUser = userPlan === "pro" || userPlan === "elite";
  const isEliteUser = userPlan === "elite";

  const updateSetting = <K extends keyof StudioSettings>(
    key: K,
    value: StudioSettings[K]
  ) => {
    onSettingsChange({ ...settings, [key]: value });
  };

  const getDurationLocked = (duration: string) => {
    if (duration === "30s" && !isProUser) return true;
    if (duration === "60s" && !isEliteUser) return true;
    return false;
  };

  const getStyleLocked = (style: typeof styleOptions[0]) => {
    if (!style.locked) return false;
    if (style.tier === "PRO" && !isProUser) return true;
    if (style.tier === "ELITE" && !isEliteUser) return true;
    return false;
  };

  const isDisabled = currentSlide > 0; // Disable once generation started

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-border">
        <h2 className="text-lg font-display font-bold flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          Create New Film
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Configure your AI cinema settings
        </p>
      </div>

      {/* Tools */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Duration */}
        <div className="space-y-3">
          <Label className="flex items-center gap-2 text-sm font-medium">
            <Clock className="h-4 w-4 text-muted-foreground" />
            Duration
          </Label>
          <RadioGroup
            value={settings.duration}
            onValueChange={(value) => {
              if (!getDurationLocked(value)) {
                updateSetting("duration", value as StudioSettings["duration"]);
              }
            }}
            className="flex gap-2"
            disabled={isDisabled}
          >
            {["8s", "30s", "60s"].map((dur) => {
              const locked = getDurationLocked(dur);
              return (
                <label
                  key={dur}
                  className={cn(
                    "flex-1 relative flex items-center justify-center p-3 rounded-lg border cursor-pointer transition-all",
                    settings.duration === dur
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-card hover:border-primary/50",
                    locked && "opacity-50 cursor-not-allowed",
                    isDisabled && "pointer-events-none opacity-60"
                  )}
                >
                  <RadioGroupItem value={dur} className="sr-only" />
                  <span className="font-medium">{dur}</span>
                  {locked && (
                    <Lock className="h-3 w-3 absolute top-1 right-1 text-muted-foreground" />
                  )}
                </label>
              );
            })}
          </RadioGroup>
        </div>

        {/* Style */}
        <div className="space-y-3">
          <Label className="flex items-center gap-2 text-sm font-medium">
            <Palette className="h-4 w-4 text-muted-foreground" />
            Style
          </Label>
          <Select
            value={settings.style}
            onValueChange={(value) => {
              const style = styleOptions.find((s) => s.value === value);
              if (style && !getStyleLocked(style)) {
                updateSetting("style", value);
              }
            }}
            disabled={isDisabled}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select style" />
            </SelectTrigger>
            <SelectContent>
              {styleOptions.map((style) => {
                const locked = getStyleLocked(style);
                return (
                  <SelectItem
                    key={style.value}
                    value={style.value}
                    disabled={locked}
                    className={cn(locked && "opacity-50")}
                  >
                    <span className="flex items-center gap-2">
                      {style.label}
                      {locked && (
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                          <Lock className="h-2 w-2 mr-0.5" />
                          {style.tier}
                        </Badge>
                      )}
                    </span>
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </div>

        {/* Audio Controls */}
        <div className="space-y-3">
          <Label className="flex items-center gap-2 text-sm font-medium">
            <Volume2 className="h-4 w-4 text-muted-foreground" />
            Audio
          </Label>
          <Card className="p-4 space-y-4 bg-card/50">
            <div className="flex items-center justify-between">
              <span className="text-sm">Background Music</span>
              <Switch
                checked={settings.musicEnabled}
                onCheckedChange={(checked) => updateSetting("musicEnabled", checked)}
                disabled={isDisabled}
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">AI Voiceover</span>
              <Switch
                checked={settings.voiceEnabled}
                onCheckedChange={(checked) => updateSetting("voiceEnabled", checked)}
                disabled={isDisabled}
              />
            </div>
            {settings.voiceEnabled && (
              <div className="pt-2 border-t border-border">
                <Label className="text-xs text-muted-foreground mb-2 block">Voice Type</Label>
                <RadioGroup
                  value={settings.voiceType}
                  onValueChange={(value) => updateSetting("voiceType", value as StudioSettings["voiceType"])}
                  className="flex gap-2"
                  disabled={isDisabled}
                >
                  {["male", "female", "neutral"].map((type) => (
                    <label
                      key={type}
                      className={cn(
                        "flex-1 flex items-center justify-center p-2 rounded-md border text-xs cursor-pointer transition-all capitalize",
                        settings.voiceType === type
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-background hover:border-primary/50",
                        isDisabled && "pointer-events-none opacity-60"
                      )}
                    >
                      <RadioGroupItem value={type} className="sr-only" />
                      {type}
                    </label>
                  ))}
                </RadioGroup>
              </div>
            )}
          </Card>
        </div>

        {/* Advanced Options */}
        <div className="space-y-3">
          <Label className="flex items-center gap-2 text-sm font-medium">
            <Zap className="h-4 w-4 text-muted-foreground" />
            Enhancements
          </Label>
          <Card className="p-4 space-y-4 bg-card/50">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm">Hook Intro</span>
                <p className="text-xs text-muted-foreground">3s attention grabber</p>
              </div>
              <Switch
                checked={settings.hookEnabled}
                onCheckedChange={(checked) => updateSetting("hookEnabled", checked)}
                disabled={isDisabled}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-muted-foreground" />
                <div>
                  <span className="text-sm">Social Formats</span>
                  <p className="text-xs text-muted-foreground">Auto TikTok, IG, YT</p>
                </div>
              </div>
              <Switch
                checked={settings.formatsEnabled}
                onCheckedChange={(checked) => updateSetting("formatsEnabled", checked)}
                disabled={isDisabled}
              />
            </div>
          </Card>
        </div>
      </div>

      {/* Generate Button */}
      <div className="p-6 border-t border-border space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Credits Available</span>
          <span className="font-semibold text-primary">{credits}</span>
        </div>
        <Button
          variant="hero"
          size="lg"
          className="w-full"
          onClick={onGenerate}
          disabled={isGenerating || currentSlide > 0}
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 mr-2" />
              Generate Film
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
