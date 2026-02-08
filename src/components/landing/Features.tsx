import { Card, CardContent } from "@/components/ui/card";
import { RefreshCw, Upload, Image, Sparkles, Film, Palette, Wand2 } from "lucide-react";

const features = [
  {
    icon: Image,
    title: "AI Image Generation",
    description: "Generate stunning character images with our advanced AI. Not satisfied? You have options.",
    highlight: true,
    subFeatures: [
      {
        icon: RefreshCw,
        label: "Regenerate",
        description: "Not happy with the result? Regenerate a new image instantly",
      },
      {
        icon: Upload,
        label: "Upload Custom",
        description: "Upload your own character image in 9:16 format",
      },
      {
        icon: Sparkles,
        label: "Keep Original",
        description: "Love what you see? Keep the AI-generated image as is",
      },
    ],
  },
  {
    icon: Film,
    title: "Cinematic Rendering",
    description: "Transform your stories into professional-quality videos with AI-powered rendering.",
  },
  {
    icon: Palette,
    title: "Style Customization",
    description: "Choose from multiple visual styles to match your creative vision.",
  },
  {
    icon: Wand2,
    title: "Smart Scene Detection",
    description: "AI automatically breaks your script into optimal scenes and shots.",
  },
];

export function Features() {
  return (
    <section id="features" className="py-12 md:py-24 relative">
      <div className="container px-4 md:px-6 mx-auto">
        <div className="text-center mb-8 md:mb-16">
          <h2 className="text-2xl md:text-4xl font-display font-bold mb-3 md:mb-4">
            Powerful Features
          </h2>
          <p className="text-muted-foreground text-sm md:text-lg max-w-2xl mx-auto">
            Everything you need to bring your stories to life
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 max-w-5xl mx-auto">
          {features.map((feature, index) => (
            <Card
              key={feature.title}
              variant={feature.highlight ? "glow" : "glass"}
              className={`transition-all duration-300 hover-lift ${
                feature.highlight ? "md:col-span-2 border-primary/50" : ""
              }`}
            >
              <CardContent className="p-5 md:p-6">
                <div className="flex items-start gap-4">
                  <div className="p-2.5 rounded-lg bg-primary/10 shrink-0">
                    <feature.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-display font-semibold text-lg mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      {feature.description}
                    </p>

                    {feature.subFeatures && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 pt-4 border-t border-border/50">
                        {feature.subFeatures.map((sub) => (
                          <div
                            key={sub.label}
                            className="flex flex-col items-center text-center p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors"
                          >
                            <div className="p-2 rounded-full bg-primary/10 mb-2">
                              <sub.icon className="h-4 w-4 text-primary" />
                            </div>
                            <span className="text-sm font-medium mb-1">{sub.label}</span>
                            <span className="text-xs text-muted-foreground">
                              {sub.description}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
