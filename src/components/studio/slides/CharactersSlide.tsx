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
      <div className="h-full flex flex-col items-center justify-center text-center">
        {/* Floating Icon */}
        <div className="relative mb-8">
          <div className="w-32 h-32 rounded-3xl bg-gradient-to-br from-accent/20 to-primary/20 flex items-center justify-center animate-float">
            <Users className="h-16 w-16 text-accent/60" />
          </div>
          <div className="absolute -top-2 -left-2 w-8 h-8 rounded-full bg-accent/30 animate-pulse-slow" />
          <div className="absolute -bottom-3 -right-3 w-6 h-6 rounded-full bg-primary/30 animate-pulse-slow" style={{ animationDelay: "0.5s" }} />
        </div>

        <h2 className="text-3xl md:text-4xl font-display font-bold mb-4 bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">
          Nature Scene Detected
        </h2>
        <p className="text-muted-foreground max-w-md text-lg leading-relaxed">
          No characters found in your story. Proceeding directly to the rendering phase.
        </p>

        {/* Decorative Elements */}
        <div className="mt-12 flex items-center gap-4 text-muted-foreground/40">
          <div className="w-16 h-px bg-gradient-to-r from-transparent to-muted-foreground/30" />
          <Sparkles className="h-4 w-4" />
          <div className="w-16 h-px bg-gradient-to-l from-transparent to-muted-foreground/30" />
        </div>
      </div>
    );
  }

  const allApproved = characters.every(c => c.approved);

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="mb-6 lg:mb-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
            <Users className="h-5 w-5 text-accent" />
          </div>
          <div>
            <h2 className="text-2xl lg:text-3xl font-display font-bold">Character Gallery</h2>
            <p className="text-sm text-muted-foreground">Approve hero images for consistency</p>
          </div>
        </div>
        {allApproved && (
          <Badge className="bg-success/20 text-success border-success/30 px-4 py-1.5">
            <Check className="h-4 w-4 mr-2" />
            All Approved
          </Badge>
        )}
      </div>

      {/* Characters Grid */}
      <div className="flex-1 overflow-y-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {characters.map((character, index) => (
            <div
              key={character.id}
              className={cn(
                "group relative rounded-2xl overflow-hidden transition-all duration-500",
                "bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-sm",
                "border-2 hover:shadow-xl",
                character.approved
                  ? "border-success/50 shadow-lg shadow-success/10"
                  : "border-border/50 hover:border-primary/30",
                isActive && "animate-fade-in"
              )}
              style={{ animationDelay: `${index * 150}ms` }}
            >
              {/* Image */}
              <div className="aspect-[4/5] bg-gradient-to-br from-muted/50 to-muted/20 relative">
                {character.imageUrl ? (
                  <img
                    src={character.imageUrl}
                    alt={character.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <User className="h-20 w-20 text-muted-foreground/20" />
                  </div>
                )}

                {/* Approved Overlay */}
                {character.approved && (
                  <div className="absolute inset-0 bg-success/10 flex items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-success flex items-center justify-center animate-scale-in">
                      <Check className="h-8 w-8 text-success-foreground" />
                    </div>
                  </div>
                )}

                {/* Regenerate Button */}
                <Button
                  variant="secondary"
                  size="icon"
                  className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity glass border-0"
                  onClick={() => onRegenerate(character.id)}
                >
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </div>

              {/* Info */}
              <div className="p-4">
                <h3 className="font-semibold text-lg mb-1">{character.name}</h3>
                <p className="text-xs text-muted-foreground line-clamp-2 mb-4">
                  {character.description}
                </p>
                <Button
                  variant={character.approved ? "secondary" : "hero"}
                  size="sm"
                  className="w-full"
                  onClick={() => onApprove(character.id)}
                >
                  {character.approved ? (
                    <>
                      <Check className="h-4 w-4 mr-2" />
                      Approved
                    </>
                  ) : (
                    "Approve Look"
                  )}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
