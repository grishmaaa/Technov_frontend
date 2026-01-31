import { BookOpen, Sparkles, Film, Layers, Video } from "lucide-react";

const steps = [
  {
    icon: BookOpen,
    title: "Story",
    description: "Paste your narrative or script",
  },
  {
    icon: Sparkles,
    title: "Director",
    description: "AI analyzes structure & tone",
  },
  {
    icon: Layers,
    title: "Scenes",
    description: "Automatic scene breakdown",
  },
  {
    icon: Film,
    title: "Rendering",
    description: "Generate cinematic clips",
  },
  {
    icon: Video,
    title: "Film",
    description: "Export your final video",
  },
];

export function Pipeline() {
  return (
    <section id="features" className="py-20 md:py-24 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-card via-background to-background" />
      
      <div className="container relative z-10 px-4 md:px-6 mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
            From Story to Screen
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Our AI Director orchestrates the entire production pipeline
          </p>
        </div>

        <div className="relative max-w-5xl mx-auto">
          {/* Connection line */}
          <div className="hidden md:block absolute top-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent -translate-y-1/2" />

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 md:gap-4">
            {steps.map((step, index) => (
              <div
                key={step.title}
                className="relative flex flex-col items-center text-center animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {/* Icon container */}
                <div className="relative mb-4 z-10">
                  <div className="w-16 h-16 rounded-2xl bg-card border border-border flex items-center justify-center group hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10">
                    <step.icon className="h-7 w-7 text-primary" />
                  </div>
                  {/* Step number */}
                  <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">
                    {index + 1}
                  </div>
                </div>

                {/* Content */}
                <h3 className="font-display font-semibold mb-1">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.description}</p>

                {/* Arrow for mobile */}
                {index < steps.length - 1 && (
                  <div className="md:hidden mt-4 mb-2 text-border">↓</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
