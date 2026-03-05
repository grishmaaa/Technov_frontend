import { Button } from "@/components/ui/button";
import { Check, Play, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useRef, useState, useCallback, useEffect } from "react";
import useEmblaCarousel from "embla-carousel-react";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "",
    description: "",
    features: [
      "3 free video generations",
      "720p export quality",
      "Basic scene editing",
      "Community support",
    ],
    cta: "Get Started",
    popular: false,
    demoVideo: "/base.mp4",
    demoPrompt: "A cozy mountain cabin with smoke rising from the chimney at dusk.",
  },
  {
    name: "Basic",
    price: "$176",
    period: "",
    description: "",
    features: [
      "240 total seconds/credits",
      "8 sec per video",
      "4K quality",
    ],
    cta: "Start Basic",
    popular: false,
    demoVideo: "/base.mp4",
    demoPrompt: "A noir detective with a distinct cybernetic gold arm is investigating a crime scene in a rainy, neon-lit alleyway. He finds a glowing blue data chip in a puddle. He picks it up and says, 'This shouldn't exist.' A holographic woman flickers into existence behind him.",
  },
  {
    name: "Pro",
    price: "$495",
    period: "",
    description: "",
    features: [
      "900 total seconds/credits",
      "Customizable up to 30 sec/video",
      "4K quality",
    ],
    cta: "Go Pro",
    popular: true,
    demoVideo: "/pro.mp4",
    demoPrompt: "At golden morning in a quiet village, the camera begins on a calm mountain ridge washed in soft light, then slowly zooms out to reveal wide green agricultural fields laid like patchwork below, the mountain standing steady behind them like a guardian. Down in the fields sits a small clay-and-tile house with a mango tree and a low fence, and a family starts their day with unhurried rhythm—mother sweeping the courtyard, father rinsing his face at the hand pump, and the children laughing as they chase a stubborn hen that's stolen a grain of rice.",
  },
  {
    name: "Elite",
    price: "$505",
    period: "",
    description: "",
    features: [
      "1800 total seconds/credits",
      "Customizable up to 60 sec/video",
      "4K quality",
    ],
    cta: "Go Elite",
    popular: false,
    demoVideo: "/elite.mp4",
    demoPrompt: "In the misty morning pine forest, sunlight slips through branches like thin gold, birds erupt in warning calls, and Mira whispers, 'They're close—every squirrel just went silent,' while Rafi scans the ferns and says, 'Hunters don't chase animals this early unless they're hiding something.' A deer bolts across the trail, a hare vanishes into bracken, and Mira spits, 'We're not running for sport.",
  },
  {
    name: "Custom",
    price: "$50+",
    period: "",
    description: "",
    features: [
      "Custom total credits",
      "Unlock all features",
      "Flexible pricing",
      "Enterprise support",
    ],
    cta: "Buy Credits",
    popular: false,
    demoVideo: "/elite.mp4",
    demoPrompt: "Custom video generation tailored for enterprise studios and high-volume creators.",
  },
];

function BenchmarkCard({ plan }: { plan: typeof plans[0] }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState("perspective(1200px) rotateX(0deg) rotateY(0deg)");

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const rotateY = ((x / rect.width) - 0.5) * 12;
    const rotateX = ((y / rect.height) - 0.5) * -12;

    setTransform(`perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`);
  };

  const handleMouseEnter = () => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => { });
    }
  };

  const handleMouseLeave = () => {
    setTransform("perspective(1200px) rotateX(0deg) rotateY(0deg)");
    if (videoRef.current) {
      videoRef.current.pause();
    }
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{ transform, transition: transform.includes("scale3d") ? 'transform 0.1s ease-out' : 'transform 0.5s ease-out', transformStyle: "preserve-3d" }}
      className="group relative overflow-hidden rounded-2xl bg-secondary/10 border border-white/5 shadow-xl hover:shadow-[0_20px_40px_rgba(0,0,0,0.5)] hover:border-white/10"
    >
      <div className="aspect-video relative overflow-hidden bg-background">
        <video
          ref={videoRef}
          src={plan.demoVideo}
          className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity duration-500 scale-100 group-hover:scale-105"
          loop
          playsInline
        />
        {/* Play Icon overlay that hides on hover */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none group-hover:opacity-0 transition-opacity duration-300">
          <div className="w-14 h-14 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center border border-white/10 shadow-lg">
            <Play className="h-6 w-6 text-white/90 ml-1" />
          </div>
        </div>
      </div>
      <div className="p-5 relative z-10 bg-gradient-to-t from-background via-background/95 to-transparent h-full" style={{ transform: "translateZ(30px)" }}>
        <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-3">
          <div className="text-xs font-mono text-white/80 bg-white/10 px-2 py-0.5 rounded backdrop-blur-sm shadow-sm border border-white/5">
            {plan.name} Tier
          </div>
        </div>
        <p className="text-[11px] leading-relaxed text-muted-foreground font-light transition-all duration-300 drop-shadow-sm">
          <span className="text-white/40 mr-1">PROMPT:</span>
          {plan.demoPrompt}
        </p>
      </div>
    </div>
  );
}

export function Pricing() {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    dragFree: false,
    containScroll: "trimSnaps",
  });

  const [prevBtnEnabled, setPrevBtnEnabled] = useState(false);
  const [nextBtnEnabled, setNextBtnEnabled] = useState(false);

  const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setPrevBtnEnabled(emblaApi.canScrollPrev());
    setNextBtnEnabled(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
  }, [emblaApi, onSelect]);

  return (
    <section id="pricing" className="py-24 relative bg-background overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-border to-transparent" />

      <div className="container px-4 md:px-6 mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-display font-medium mb-4 tracking-tight">
            Transparent Pricing. <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-fuchsia-600">No Subscriptions.</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto font-light">
            Pay once. Start generating.
          </p>
        </div>

        {/* Pricing Slider */}
        <div className="relative max-w-6xl mx-auto group">
          <div className="overflow-hidden cursor-grab active:cursor-grabbing pt-6 pb-10" ref={emblaRef}>
            <div className="flex -ml-6">
              {plans.map((plan, index) => (
                <div
                  key={plan.name}
                  className="flex-[0_0_90%] sm:flex-[0_0_80%] md:flex-[0_0_50%] lg:flex-[0_0_33.333%] pl-6"
                >
                  <div
                    className={`relative flex flex-col h-full p-8 rounded-3xl transition-all duration-700 hover:-translate-y-2 ${plan.popular
                      ? "bg-secondary/40 border border-white/10 shadow-2xl"
                      : "bg-secondary/10 border border-border/40 hover:bg-secondary/20"
                      }`}
                  >
                    {plan.popular && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
                        <div className="px-3 py-1 bg-gradient-to-r from-purple-500 to-fuchsia-600 text-white text-xs font-semibold rounded-full shadow-[0_0_15px_rgba(168,85,247,0.4)] whitespace-nowrap">
                          Most Popular
                        </div>
                      </div>
                    )}

                    <div className="mb-8">
                      <h3 className="text-xl font-medium text-foreground">{plan.name}</h3>
                      <p className="text-sm text-muted-foreground mt-2 font-light">{plan.description}</p>
                      <div className="mt-6 flex items-baseline gap-1">
                        <span className="text-5xl font-display font-medium tracking-tight">{plan.price}</span>
                      </div>
                    </div>

                    <ul className="space-y-4 text-left flex-1 mb-10">
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex items-center gap-3">
                          <Check className="h-4 w-4 text-purple-400 shrink-0 opacity-80" />
                          <span className="text-sm text-muted-foreground">{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <Button
                      variant={plan.popular ? "default" : "outline"}
                      size="lg"
                      className={`w-full rounded-full transition-all ${plan.popular ? "bg-white text-black hover:bg-neutral-200 shadow-[0_0_15px_rgba(168,85,247,0.2)] hover:shadow-[0_0_25px_rgba(168,85,247,0.4)]" : "bg-transparent border-white/10 hover:bg-purple-900/20 hover:border-purple-500/50 hover:text-purple-300"}`}
                      asChild
                    >
                      <Link to="/signup">{plan.cta}</Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Slider Controls */}
          <div className="flex justify-center gap-4 mt-12 mb-4">
            <button
              onClick={scrollPrev}
              disabled={!prevBtnEnabled}
              className={`p-3 rounded-full border border-white/10 transition-all ${prevBtnEnabled ? "bg-white/5 hover:bg-white/10 text-white cursor-pointer" : "bg-white/[0.02] text-white/20 cursor-not-allowed"}`}
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              onClick={scrollNext}
              disabled={!nextBtnEnabled}
              className={`p-3 rounded-full border border-white/10 transition-all ${nextBtnEnabled ? "bg-white/5 hover:bg-white/10 text-white cursor-pointer" : "bg-white/[0.02] text-white/20 cursor-not-allowed"}`}
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Demo Videos Row - Sleek & Interactive */}
        <div className="mt-24 text-center mb-8">
          <p className="text-sm uppercase tracking-widest text-muted-foreground font-medium">Quality Benchmarks</p>
        </div>
        <div id="demo" className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto" style={{ perspective: "1000px" }}>
          {plans.filter(p => ["Basic", "Pro", "Elite"].includes(p.name)).map((plan) => (
            <BenchmarkCard key={`${plan.name}-demo`} plan={plan} />
          ))}
        </div>
      </div>
    </section>
  );
}
