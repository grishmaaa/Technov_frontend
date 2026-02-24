import { useState, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button"; // Assuming Button exists
import { Input } from "@/components/ui/input";   // Assuming Input exists
import { Textarea } from "@/components/ui/textarea"; // Assuming Textarea exists
import { Users, Check, RefreshCw, User, Sparkles, Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CharacterData {
  id: string;
  name: string;      // Character ID / Name
  role?: string;     // NEW: Role (Protagonist, etc.)
  imageUrl?: string;
  description: string;
  approved: boolean;
}

interface CharactersSlideProps {
  characters: CharacterData[];
  onApprove: (characterId: string) => void;
  onRegenerate: (characterId: string, prompt: string) => void; // Updated signature
  onUpload: (characterId: string, file: File) => void;         // New prop
  isActive: boolean;
}

export function CharactersSlide({ characters, onApprove, onRegenerate, onUpload, isActive }: CharactersSlideProps) {
  const [regenTarget, setRegenTarget] = useState<string | null>(null);
  const [prompt, setPrompt] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadTarget, setUploadTarget] = useState<string | null>(null);

  const handleRegenClick = (id: string) => {
    setRegenTarget(id);
    setPrompt("");
  };

  const submitRegen = () => {
    if (regenTarget && prompt.trim()) {
      onRegenerate(regenTarget, prompt);
      setRegenTarget(null);
    }
  };

  const handleUploadClick = (id: string) => {
    setUploadTarget(id);
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && uploadTarget) {
      onUpload(uploadTarget, file);
    }
    setUploadTarget(null);
    if (fileInputRef.current) fileInputRef.current.value = ""; // Reset
  };

  if (characters.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center px-4">
        {/* Empty State Logic (Same as before) */}
        <div className="relative mb-10">
          <div className="w-36 h-36 rounded-3xl border border-border/30 bg-secondary/10 flex items-center justify-center animate-float shadow-2xl backdrop-blur-sm">
            <Users className="h-16 w-16 text-foreground/80" />
          </div>
          <div className="absolute inset-0 rounded-3xl bg-primary/10 blur-3xl -z-10 animate-pulse-slow" />
        </div>
        <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">
          <span className="text-foreground">Pure</span>
          <span className="text-muted-foreground"> Visuals</span>
        </h2>
        <p className="text-muted-foreground max-w-md text-lg leading-relaxed font-light">
          No characters detected. Cinematic environment focus.
        </p>
      </div>
    );
  }

  const allApproved = characters.every(c => c.approved);
  const approvedCount = characters.filter(c => c.approved).length;

  return (
    <div className="h-full flex flex-col relative">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/*"
      />

      {/* Header */}
      <div className="mb-6 lg:mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl border border-border/30 bg-secondary/20 flex items-center justify-center shadow-sm backdrop-blur-sm">
            <Users className="h-6 w-6 text-foreground/90" />
          </div>
          <div>
            <h2 className="text-2xl lg:text-3xl font-display font-bold text-foreground">
              Character Gallery
            </h2>
            <p className="text-sm text-muted-foreground">
              Define the Look. {approvedCount}/{characters.length} locked.
            </p>
          </div>
        </div>
        {allApproved && (
          <Badge className="bg-success/20 text-success border-success/30 px-4 py-2 animate-scale-in">
            <Check className="h-4 w-4 mr-2" />
            Locked
          </Badge>
        )}
      </div>

      {/* Characters Grid */}
      <div className="flex-1 overflow-y-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {characters.map((character, index) => (
            <div
              key={character.id}
              className={cn(
                "group relative rounded-2xl overflow-hidden transition-all duration-300",
                "glass-card-hover border border-white/5",
                character.approved && "ring-2 ring-success/50 bg-success/5",
                isActive && "animate-fade-in"
              )}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Image Section */}
              <div className="aspect-[4/5] bg-black/20 relative overflow-hidden group-hover:shadow-2xl transition-all">
                {character.imageUrl ? (
                  <>
                    <img
                      src={character.imageUrl}
                      alt={character.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    {/* Actions Overlay (Hover) for existing images */}
                    {!character.approved && (
                      <div className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <Button
                          size="icon"
                          variant="secondary"
                          className="h-9 w-9 glass-card hover:bg-white/20"
                          onClick={() => handleRegenClick(character.id)}
                          title="Regenerate with Prompt"
                        >
                          <RefreshCw className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="secondary"
                          className="h-9 w-9 glass-card hover:bg-white/20"
                          onClick={() => handleUploadClick(character.id)}
                          title="Upload Reference"
                        >
                          <Upload className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
                    <User className="h-12 w-12 mb-3 text-muted-foreground/50" />
                    <p className="text-sm text-muted-foreground mb-4">No Visual Yet</p>
                    <div className="flex flex-col gap-2 w-full max-w-[140px]">
                      <Button
                        variant="secondary"
                        size="sm"
                        className="w-full bg-primary/20 hover:bg-primary/30 text-primary border border-primary/20"
                        onClick={() => handleRegenClick(character.id)}
                      >
                        <Sparkles className="h-3 w-3 mr-2" />
                        Generate
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full border-white/10 hover:bg-white/5"
                        onClick={() => handleUploadClick(character.id)}
                      >
                        <Upload className="h-3 w-3 mr-2" />
                        Upload
                      </Button>
                    </div>
                  </div>
                )}

                {/* Status Overlay */}
                {character.approved && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-[2px]">
                    <div className="flex flex-col items-center">
                      <Check className="h-10 w-10 text-success drop-shadow-lg mb-2" />
                      <span className="text-success font-medium tracking-wide">LOCKED</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Info Section */}
              <div className="p-4">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-display font-bold text-lg">{character.name}</h3>
                  {character.role && <Badge variant="outline" className="text-[10px] uppercase tracking-wider">{character.role}</Badge>}
                </div>

                <p className="text-xs text-muted-foreground line-clamp-3 mb-4 h-10 leading-relaxed">
                  {character.description}
                </p>

                <Button
                  onClick={() => onApprove(character.id)}
                  className={cn(
                    "w-full transition-all duration-300",
                    character.approved
                      ? "bg-transparent border border-success/30 text-success hover:bg-success/10"
                      : "bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20"
                  )}
                  disabled={character.approved}
                >
                  {character.approved ? "Character Locked" : "Approve Look"}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Regeneration Modal */}
      {regenTarget && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-[#1e1e2e] border border-white/10 rounded-2xl p-6 shadow-2xl scale-100 animate-in zoom-in-95">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold font-display">Refine Character</h3>
              <Button variant="ghost" size="icon" onClick={() => setRegenTarget(null)}><X className="h-4 w-4" /></Button>
            </div>

            <p className="text-sm text-muted-foreground mb-4">
              Describe how this character should look differently. This will guide the regeneration.
            </p>

            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="E.g. Make him older, add glasses, change hair color..."
              className="bg-black/20 border-white/10 min-h-[100px] mb-4 focus:ring-accent"
            />

            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setRegenTarget(null)}>Cancel</Button>
              <Button onClick={submitRegen} disabled={!prompt.trim()} className="bg-accent text-accent-foreground hover:bg-accent/90">
                <RefreshCw className="mr-2 h-4 w-4" />
                Regenerate
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
