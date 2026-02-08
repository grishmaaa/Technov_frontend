import { useState, useRef, useEffect, useCallback } from "react";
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
  const [currentStep, setCurrentStep] = useState(0);
  const [isInView, setIsInView] = useState(false);
  const [canScrollThrough, setCanScrollThrough] = useState<'up' | 'down' | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const lastScrollTime = useRef(0);
  const touchStartY = useRef(0);

  // Check if section is in viewport center
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting && entry.intersectionRatio > 0.5);
      },
      { threshold: [0.5] }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // Reset scroll-through state when step changes
  useEffect(() => {
    setCanScrollThrough(null);
  }, [currentStep]);

  const handleSlideChange = useCallback((direction: 'next' | 'prev') => {
    const now = Date.now();
    if (now - lastScrollTime.current < 400) return false; // Debounce
    
    if (direction === 'next') {
      if (currentStep < steps.length - 1) {
        setCurrentStep(prev => prev + 1);
        lastScrollTime.current = now;
        return true;
      } else {
        setCanScrollThrough('down');
        return false;
      }
    } else {
      if (currentStep > 0) {
        setCurrentStep(prev => prev - 1);
        lastScrollTime.current = now;
        return true;
      } else {
        setCanScrollThrough('up');
        return false;
      }
    }
  }, [currentStep]);

  // Handle wheel events (desktop/trackpad)
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const handleWheel = (e: WheelEvent) => {
      // Only on mobile viewport
      if (window.innerWidth >= 768) return;
      if (!isInView) return;

      const direction = e.deltaY > 0 ? 'next' : 'prev';
      
      // If we can scroll through, don't prevent default
      if ((direction === 'next' && canScrollThrough === 'down') ||
          (direction === 'prev' && canScrollThrough === 'up')) {
        return;
      }

      const handled = handleSlideChange(direction);
      if (handled) {
        e.preventDefault();
      }
    };

    section.addEventListener('wheel', handleWheel, { passive: false });
    return () => section.removeEventListener('wheel', handleWheel);
  }, [isInView, canScrollThrough, handleSlideChange]);

  // Handle touch events
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const handleTouchStart = (e: TouchEvent) => {
      touchStartY.current = e.touches[0].clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      // Only on mobile viewport
      if (window.innerWidth >= 768) return;
      if (!isInView) return;

      const touchY = e.touches[0].clientY;
      const deltaY = touchStartY.current - touchY;
      
      // Require minimum swipe distance
      if (Math.abs(deltaY) < 30) return;

      const direction = deltaY > 0 ? 'next' : 'prev';
      
      // If we can scroll through, don't prevent default
      if ((direction === 'next' && canScrollThrough === 'down') ||
          (direction === 'prev' && canScrollThrough === 'up')) {
        return;
      }

      const handled = handleSlideChange(direction);
      if (handled) {
        e.preventDefault();
        touchStartY.current = touchY; // Reset for next swipe
      }
    };

    section.addEventListener('touchstart', handleTouchStart, { passive: true });
    section.addEventListener('touchmove', handleTouchMove, { passive: false });
    
    return () => {
      section.removeEventListener('touchstart', handleTouchStart);
      section.removeEventListener('touchmove', handleTouchMove);
    };
  }, [isInView, canScrollThrough, handleSlideChange]);

  return (
    <section 
      ref={sectionRef}
      id="features" 
      className="py-12 md:py-24 relative min-h-[70vh] md:min-h-0 flex items-center"
    >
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

        {/* Mobile Scroll-Controlled Slideshow */}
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
                    : index < currentStep
                    ? "w-2 bg-primary/50"
                    : "w-1.5 bg-border"
                }`}
                aria-label={`Go to step ${index + 1}`}
              />
            ))}
          </div>

          {/* Slide container */}
          <div className="relative overflow-hidden">
            <div 
              className="flex transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${currentStep * 100}%)` }}
            >
              {steps.map((step, index) => (
                <div
                  key={step.title}
                  className="w-full flex-shrink-0 px-4"
                >
                  <div 
                    className={`flex flex-col items-center text-center py-10 px-6 rounded-2xl bg-card/50 border border-border/50 backdrop-blur-sm transition-all duration-500 ${
                      index === currentStep ? "scale-100 opacity-100" : "scale-95 opacity-50"
                    }`}
                  >
                    {/* Icon container */}
                    <div className="relative mb-6">
                      <div className={`w-20 h-20 rounded-2xl bg-card border flex items-center justify-center shadow-lg transition-all duration-500 ${
                        index === currentStep ? "border-primary/50 shadow-primary/10" : "border-border shadow-primary/5"
                      }`}>
                        <step.icon className={`h-9 w-9 transition-colors duration-300 ${
                          index === currentStep ? "text-primary" : "text-muted-foreground"
                        }`} />
                      </div>
                      {/* Step number */}
                      <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center">
                        {index + 1}
                      </div>
                    </div>

                    {/* Content */}
                    <h3 className="font-display font-semibold text-lg mb-2">{step.title}</h3>
                    <p className="text-sm text-muted-foreground">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Scroll hint */}
          <div className="mt-6 flex flex-col items-center gap-2 text-muted-foreground/60">
            <div className="flex flex-col items-center animate-pulse">
              {currentStep === 0 && (
                <span className="text-xs">Scroll down to explore</span>
              )}
              {currentStep > 0 && currentStep < steps.length - 1 && (
                <span className="text-xs">Keep scrolling</span>
              )}
              {currentStep === steps.length - 1 && (
                <span className="text-xs">Scroll down to continue</span>
              )}
            </div>
            <div className="w-5 h-8 rounded-full border border-muted-foreground/30 flex items-start justify-center p-1">
              <div className="w-1 h-2 rounded-full bg-muted-foreground/50 animate-bounce" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
