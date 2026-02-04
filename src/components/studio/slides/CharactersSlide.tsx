import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, Check, RefreshCw, User } from "lucide-react";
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
      <div className="h-full flex flex-col items-center justify-center p-8 text-center">
        <Users className="h-16 w-16 text-muted-foreground/30 mb-4" />
        <h3 className="text-lg font-semibold text-muted-foreground">No Characters Detected</h3>
        <p className="text-sm text-muted-foreground/70 mt-2 max-w-sm">
          This appears to be a nature or abstract scene. Proceeding directly to rendering...
        </p>
      </div>
    );
  }

  const allApproved = characters.every(c => c.approved);

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-display font-bold flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            Character Gallery
          </h3>
          <p className="text-sm text-muted-foreground">
            Review and approve hero images for consistent character appearance
          </p>
        </div>
        {allApproved && (
          <Badge variant="secondary" className="bg-success/20 text-success">
            <Check className="h-3 w-3 mr-1" />
            All Approved
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {characters.map((character) => (
          <Card
            key={character.id}
            className={cn(
              "group relative overflow-hidden transition-all duration-300",
              character.approved
                ? "border-success/50 ring-2 ring-success/20"
                : "border-border hover:border-primary/50"
            )}
          >
            <CardContent className="p-4">
              {/* Character Image */}
              <div className="aspect-square rounded-lg bg-muted/50 mb-4 overflow-hidden relative">
                {character.imageUrl ? (
                  <img
                    src={character.imageUrl}
                    alt={character.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <User className="h-16 w-16 text-muted-foreground/30" />
                  </div>
                )}
                {character.approved && (
                  <div className="absolute top-2 right-2 w-8 h-8 rounded-full bg-success flex items-center justify-center">
                    <Check className="h-4 w-4 text-success-foreground" />
                  </div>
                )}
              </div>

              {/* Character Info */}
              <div className="space-y-2">
                <h4 className="font-semibold text-foreground">{character.name}</h4>
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {character.description}
                </p>
              </div>

              {/* Actions */}
              <div className="flex gap-2 mt-4">
                <Button
                  variant={character.approved ? "secondary" : "hero"}
                  size="sm"
                  className="flex-1"
                  onClick={() => onApprove(character.id)}
                >
                  {character.approved ? (
                    <>
                      <Check className="h-3 w-3 mr-1" />
                      Approved
                    </>
                  ) : (
                    "Approve"
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onRegenerate(character.id)}
                >
                  <RefreshCw className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
