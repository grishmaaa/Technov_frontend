import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, Check, RefreshCw, User, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CharacterData {
  id: string;
  name: string;
  imageUrl?: string;
  description: string;
  approved: boolean;
}

interface CharactersSlideProps {
  characters: CharacterData[];
  onApprove: (characterId: string) => void;
  onRegenerate: (characterId: string) => void;
  isActive: boolean;
}

export function CharactersSlide({ characters, onApprove, onRegenerate, isActive }: CharactersSlideProps) {
  if (characters.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center px-4">
        {/* Floating Icon */}
        <div className="relative mb-10">
          <div className="w-36 h-36 rounded-3xl glass-card flex items-center justify-center animate-float">
            <Users className="h-16 w-16 text-accent" />
          </div>
          {/* Glow effect */}
          <div className="absolute inset-0 rounded-3xl bg-accent/20 blur-2xl -z-10 animate-pulse-slow" />
          <div className="absolute -top-3 -left-3 w-6 h-6 rounded-full bg-gradient-to-br from-accent to-primary animate-pulse-slow" />
          <div className="absolute -bottom-4 -right-4 w-4 h-4 rounded-full bg-primary/60 animate-pulse-slow" style={{ animationDelay: "0.7s" }} />
        </div>

        <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">
          <span className="text-gradient">Pure</span>
          <span className="text-foreground/80"> Visuals</span>
        </h2>
        <p className="text-muted-foreground max-w-md text-lg leading-relaxed">
          No characters detected in your story. Your scene will feature cinematic environments and atmosphere.
        </p>

        {/* Decorative line */}
        <div className="mt-12 flex items-center gap-4 text-muted-foreground/40">
          <div className="w-20 h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
          <Sparkles className="h-5 w-5 text-accent/50" />
          <div className="w-20 h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
        </div>
      </div>
    );
  }

  const allApproved = characters.every(c => c.approved);
  const approvedCount = characters.filter(c => c.approved).length;

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="mb-6 lg:mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl glass-card flex items-center justify-center glow-subtle">
            <Users className="h-6 w-6 text-accent" />
          </div>
          <div>
            <h2 className="text-2xl lg:text-3xl font-display font-bold">
              <span className="text-gradient">Character</span> Gallery
            </h2>
            <p className="text-sm text-muted-foreground">
              {approvedCount}/{characters.length} approved
            </p>
          </div>
        </div>
        {allApproved && (
          <Badge className="bg-success/20 text-success border-success/30 px-4 py-2 animate-scale-in">
            <Check className="h-4 w-4 mr-2" />
            All Approved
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
                "glass-card-hover",
                character.approved && "ring-2 ring-success/50",
                isActive && "animate-fade-in"
              )}
              style={{ animationDelay: `${index * 120}ms` }}
            >
              {/* Image */}
              <div className="aspect-[4/5] bg-gradient-to-br from-muted/50 to-muted/20 relative overflow-hidden">
                {character.imageUrl ? (
                  <img
                    src={character.imageUrl}
                    alt={character.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <User className="h-20 w-20 text-muted-foreground/20" />
                  </div>
                )}

                {/* Approved Overlay */}
                {character.approved && (
                  <div className="absolute inset-0 bg-success/10 flex items-center justify-center backdrop-blur-[1px]">
                    <div className="w-16 h-16 rounded-full bg-success/90 flex items-center justify-center animate-scale-in shadow-lg shadow-success/30">
                      <Check className="h-8 w-8 text-success-foreground" />
                    </div>
                  </div>
                )}

                {/* Regenerate Button */}
                <button
                  className="absolute top-3 right-3 w-10 h-10 rounded-xl glass-card flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-primary/20"
                  onClick={() => onRegenerate(character.id)}
                >
                  <RefreshCw className="h-4 w-4" />
                </button>

                {/* Gradient overlay */}
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-card to-transparent" />
              </div>

              {/* Info */}
              <div className="p-4 bg-card/50">
                <h3 className="font-display font-semibold text-lg mb-1">{character.name}</h3>
                <p className="text-xs text-muted-foreground line-clamp-2 mb-4">
                  {character.description}
                </p>
                <button
                  onClick={() => onApprove(character.id)}
                  className={cn(
                    "w-full h-10 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all duration-200",
                    character.approved
                      ? "bg-success/20 text-success border border-success/30"
                      : "btn-kling"
                  )}
                >
                  {character.approved ? (
                    <>
                      <Check className="h-4 w-4" />
                      Approved
                    </>
                  ) : (
                    "Approve Look"
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
