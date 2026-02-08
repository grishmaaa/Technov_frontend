import { useState } from "react";
import { BookOpen, Sparkles, Film, Layers, Video, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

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
  const [currentStep, setCurrentStep] = useState(0);

  const nextStep = () => {
    setCurrentStep((prev) => (prev + 1) % steps.length);
  };

  const prevStep = () => {
    setCurrentStep((prev) => (prev - 1 + steps.length) % steps.length);
  };

  return (
    <section id="features" className="py-12 md:py-24 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-card via-background to-background" />
      
      <div className="container relative z-10 px-4 md:px-6 mx-auto">
        <div className="text-center mb-8 md:mb-16">
          <h2 className="text-2xl md:text-4xl font-display font-bold mb-3 md:mb-4">
            From Story to Screen
          </h2>
          <p className="text-muted-foreground text-sm md:text-lg max-w-2xl mx-auto">
            Our AI Director orchestrates the entire production pipeline
          </p>
        </div>

        {/* Desktop View */}
        <div className="hidden md:block relative max-w-5xl mx-auto">
          {/* Connection line */}
          <div className="absolute top-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent -translate-y-1/2" />

          <div className="grid grid-cols-5 gap-4">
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
              </div>
            ))}
          </div>
        </div>

        {/* Mobile Slideshow View */}
        <div className="md:hidden relative max-w-sm mx-auto">
          {/* Progress bar */}
          <div className="flex gap-1.5 justify-center mb-6">
            {steps.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentStep(index)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  index === currentStep 
                    ? "w-8 bg-primary" 
                    : "w-1.5 bg-border hover:bg-muted-foreground/50"
                }`}
                aria-label={`Go to step ${index + 1}`}
              />
            ))}
          </div>

          {/* Slide container */}
          <div className="relative overflow-hidden">
            <div 
              className="flex transition-transform duration-300 ease-out"
              style={{ transform: `translateX(-${currentStep * 100}%)` }}
            >
              {steps.map((step, index) => (
                <div
                  key={step.title}
                  className="w-full flex-shrink-0 px-4"
                >
                  <div className="flex flex-col items-center text-center py-8 px-6 rounded-2xl bg-card/50 border border-border/50 backdrop-blur-sm">
                    {/* Icon container */}
                    <div className="relative mb-6">
                      <div className="w-20 h-20 rounded-2xl bg-card border border-border flex items-center justify-center shadow-lg shadow-primary/5">
                        <step.icon className="h-9 w-9 text-primary" />
                      </div>
                      {/* Step number */}
                      <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center">
                        {index + 1}
                      </div>
                    </div>

                    {/* Content */}
                    <h3 className="font-display font-semibold text-lg mb-2">{step.title}</h3>
                    <p className="text-sm text-muted-foreground">{step.description}</p>
                    
                    {/* Step indicator */}
                    <div className="mt-4 text-xs text-muted-foreground/70">
                      Step {index + 1} of {steps.length}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Navigation buttons */}
          <div className="flex items-center justify-between mt-6 px-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={prevStep}
              className="h-10 w-10 rounded-full"
              aria-label="Previous step"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>

            <div className="flex gap-2">
              {currentStep < steps.length - 1 ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={nextStep}
                  className="gap-1"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  variant="hero"
                  size="sm"
                  onClick={() => setCurrentStep(0)}
                >
                  Start Over
                </Button>
              )}
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={nextStep}
              className="h-10 w-10 rounded-full"
              aria-label="Next step"
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
