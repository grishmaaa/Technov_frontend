import { BookOpen, Sparkles, Layers, Film, Video } from "lucide-react";

const steps = [
  {
    icon: BookOpen,
    title: "1. Story",
    description: "Paste your narrative or script. The engine handles the formatting.",
  },
  {
    icon: Sparkles,
    title: "2. Director AI",
    description: "Analyzes structure & tone. Automatically assigns visual themes.",
  },
  {
    icon: Layers,
    title: "3. Storyboard",
    description: "Breaks the script into cohesive scenes with locked character traits.",
  },
  {
    icon: Film,
    title: "4. Render",
    description: "Our 3-stage prompt pipeline generates cinematic sequences via Veo.",
  },
  {
    icon: Video,
    title: "5. Final Edit",
    description: "Exports a seamlessly stitched 9:16 vertical short ready for socials.",
  },
];

export function Pipeline() {
  return (
    <section id="pipeline" className="py-24 relative overflow-hidden bg-background">
      <div className="absolute inset-0 bg-grid-fade opacity-30 pointer-events-none" />

      <div className="container relative z-10 px-4 md:px-6 mx-auto max-w-6xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div className="max-w-xl">
            <h2 className="text-3xl md:text-5xl font-display font-medium mb-4 tracking-tight">
              The Architecture Let's You <br className="hidden md:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-fuchsia-600">Focus on the Edit.</span>
            </h2>
            <p className="text-muted-foreground text-lg font-light leading-relaxed">
              We abstracted the prompt engineering. You just write the story.
              The engine automatically handles character consistency, camera motion, and upscaling.
            </p>
          </div>
        </div>

        {/* Sleek CSS Grid instead of scroll hijack */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {steps.map((step, index) => (
            <div
              key={step.title}
              className="group relative flex flex-col p-6 rounded-2xl bg-secondary/20 border border-border/40 hover:bg-secondary/40 transition-all duration-500 overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

              <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-background border border-border/50 shadow-sm group-hover:border-purple-500/30 group-hover:shadow-[0_0_15px_rgba(168,85,247,0.2)] transition-all duration-500">
                <step.icon className="h-5 w-5 text-muted-foreground group-hover:text-purple-400 transition-colors duration-500" />
              </div>

              <h3 className="font-display font-semibold text-lg mb-2 text-foreground/90 group-hover:text-foreground transition-colors">
                {step.title}
              </h3>
              <p className="text-sm text-muted-foreground/80 leading-relaxed font-light">
                {step.description}
              </p>

              {/* Hover sweep line */}
              <div className="absolute bottom-0 left-0 h-[1px] w-0 bg-purple-500/40 group-hover:w-full transition-all duration-700 ease-out" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
