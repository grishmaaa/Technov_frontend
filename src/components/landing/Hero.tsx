import { Button } from "@/components/ui/button";
import { Play, ArrowRight, Sparkles, Film } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";

function InteractiveBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];
    const mouse = { x: -1000, y: -1000 };

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
    };

    class Particle {
      x: number;
      y: number;
      size: number;
      vx: number;
      vy: number;
      baseX: number;
      baseY: number;
      density: number;

      constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
        this.baseX = x;
        this.baseY = y;
        this.size = Math.random() * 2 + 0.5;
        this.vx = (Math.random() - 0.5) * 1;
        this.vy = (Math.random() - 0.5) * 1;
        this.density = Math.random() * 30 + 1;
      }

      update() {
        // Natural drift
        this.x += this.vx;
        this.y += this.vy;

        // Bounce edges
        if (this.x < 0 || this.x > canvas!.width) this.vx *= -1;
        if (this.y < 0 || this.y > canvas!.height) this.vy *= -1;

        // Mouse interaction (Repulsion)
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const forceDirectionX = dx / distance;
        const forceDirectionY = dy / distance;

        // Max distance, beyond that mouse has no effect
        const maxDistance = 200;
        const force = (maxDistance - distance) / maxDistance;

        if (distance < maxDistance) {
          const pushX = forceDirectionX * force * this.density * 0.6;
          const pushY = forceDirectionY * force * this.density * 0.6;
          this.x -= pushX;
          this.y -= pushY;
        }

        // Draw with twinkle effect near mouse
        let alpha = 0.4;
        let currentSize = this.size;

        if (distance < maxDistance) {
          const proximity = force; // 0 to 1 based on how close
          alpha = 0.4 + (proximity * 0.6); // Increase opacity up to 1.0
          currentSize = this.size + (proximity * 1.5); // Slightly swell size

          ctx!.shadowBlur = 15 * proximity;
          ctx!.shadowColor = "rgba(168, 85, 247, 0.8)"; // Purple glow
        }

        ctx!.beginPath();
        ctx!.arc(this.x, this.y, currentSize, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx!.fill();

        // Reset shadow for next draws
        ctx!.shadowBlur = 0;
      }
    }

    const initParticles = () => {
      particles = [];
      const particleCount = Math.min(Math.floor((canvas.width * canvas.height) / 8000), 200);
      for (let i = 0; i < particleCount; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        particles.push(new Particle(x, y));
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < particles.length; i++) {
        particles[i].update();

        // Connect particles with webs
        for (let j = i; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 150) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(255, 255, 255, ${0.15 - distance / 150 * 0.15})`;
            ctx.lineWidth = 1;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
      animationFrameId = requestAnimationFrame(animate);
    };

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });
    window.addEventListener("mouseleave", () => {
      mouse.x = -1000;
      mouse.y = -1000;
    });

    resize();
    animate();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {/* Base subtle dark gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,hsl(0_0%_15%/0.4)_0%,hsl(0_0%_2%)_100%)] z-0" />

      {/* The highly interactive canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 z-10 pointer-events-auto" />

      {/* Overlay to ensure nothing completely blocks it visually but fades edges */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,hsl(var(--background))_100%)] z-20 pointer-events-none opacity-80" />
    </div>
  );
}

export function Hero() {
  const navigate = useNavigate();

  const handleBadgeClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (localStorage.getItem("accessToken")) {
      navigate("/dashboard");
    } else {
      document.getElementById("waitlist")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="relative min-h-[95vh] flex flex-col items-center justify-center pt-32 pb-20 overflow-hidden">
      <InteractiveBackground />

      {/* Top Border Line */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-purple-500/50 to-transparent z-10" />

      <div className="container relative z-10 px-4 md:px-6 mx-auto flex flex-col items-center text-center">
        {/* Dynamic Badge */}
        <div onClick={handleBadgeClick}>
          <div className="group inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary/40 hover:bg-secondary/70 backdrop-blur-md border border-purple-500/20 transition-all duration-300 cursor-pointer mb-8 animate-fade-in shadow-[0_0_15px_rgba(168,85,247,0.15)] hover:shadow-[0_0_20px_rgba(168,85,247,0.3)]">
            <Sparkles className="h-3.5 w-3.5 text-purple-400 group-hover:text-fuchsia-400 transition-colors" />
            <span className="text-xs font-medium text-muted-foreground group-hover:text-foreground transition-colors">
              Technov Engine is Live
            </span>
            <ArrowRight className="h-3 w-3 text-muted-foreground group-hover:text-purple-400 group-hover:translate-x-0.5 transition-all" />
          </div>
        </div>

        {/* Minimal High-Contrast Headline with Purple Accent */}
        <div className="relative">
          <h1 className="text-5xl sm:text-6xl md:text-8xl font-display font-medium tracking-tight mb-6 animate-slide-up leading-[1.05] relative z-10">
            <span className="text-transparent bg-clip-text bg-gradient-to-b from-white to-white/70">Direct AI</span> <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-fuchsia-600">Like never before</span>
          </h1>
          {/* Subtle text glow */}
          <div className="absolute inset-0 blur-3xl bg-purple-500/10 z-0" />
        </div>

        <p className="text-lg sm:text-xl text-muted-foreground/80 max-w-2xl mx-auto mb-10 animate-slide-up font-light shadow-sm" style={{ animationDelay: "0.2s" }}>
          AI generation pipeline.
          Script, world ingredients, and generate cinematic scenes with absolute consistency.
        </p>

        {/* CTAs / Waitlist Form */}
        <div className="w-full max-w-xl mx-auto animate-slide-up" style={{ animationDelay: "0.3s" }}>
          {localStorage.getItem("accessToken") ? (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="xl" asChild className="w-full sm:w-auto rounded-full px-10 py-7 text-lg transition-all bg-white text-black hover:bg-neutral-200 shadow-[0_0_20px_rgba(168,85,247,0.2)] hover:shadow-[0_0_30px_rgba(168,85,247,0.4)]">
                <Link to="/dashboard">
                  Go to Dashboard
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-6">
              <form
                id="waitlist"
                action="https://getlaunchlist.com/s/hrLig7"
                method="POST"
                className="launchlist-form flex flex-col sm:flex-row items-center gap-3 w-full p-2 rounded-[2rem] bg-black/40 backdrop-blur-xl border border-white/10 shadow-2xl focus-within:border-purple-500/50 transition-all scroll-mt-32"
              >
                <input
                  type="email"
                  name="email"
                  placeholder="name@email.com"
                  required
                  className="flex-1 w-full bg-transparent px-6 py-4 text-white outline-none placeholder:text-muted-foreground/50 text-lg font-light"
                />
                <Button
                  type="submit"
                  size="xl"
                  className="w-full sm:w-auto rounded-full px-8 py-4 bg-white text-black hover:bg-neutral-100 transition-all font-medium group"
                >
                  Join Waitlist
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </form>
              <p className="text-xs text-muted-foreground/60 font-light flex items-center gap-2">
                <Sparkles className="h-3 w-3 text-purple-400" />
                Join the elite creator cohort for limited early access.
              </p>
            </div>
          )}
        </div>

        {/* Interactive Mock UI Panel (Sleek) */}
        {/* <div className="w-full max-w-4xl mt-20 animate-slide-up" style={{ animationDelay: "0.5s" }}>
          <div className="relative group rounded-3xl border border-white/10 bg-black/40 backdrop-blur-xl p-2 pb-0 shadow-2xl transition-all duration-700 hover:border-purple-500/30">
            // Top Bar
            <div className="flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-3 border-b border-white/5">
              <div className="flex gap-1.5 sm:gap-2 shrink-0">
                <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-border/80 group-hover:bg-red-500/80 transition-colors" />
                <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-border/80 group-hover:bg-amber-500/80 transition-colors" />
                <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-border/80 group-hover:bg-green-500/80 transition-colors" />
              </div>
              <div className="mx-auto px-3 py-1 text-[9px] sm:text-xs font-mono text-muted-foreground/80 bg-black/50 rounded-full border border-white/5 group-hover:border-purple-500/20 group-hover:text-purple-300/80 transition-colors truncate max-w-[140px] sm:max-w-none">
                project_id: neo_tokyo_04
              </div>
            </div>
            // Body inner
            <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/5">
              <div className="hidden md:flex col-span-1 bg-black/60 p-6 flex-col gap-4">
                <div className="h-4 w-24 bg-secondary/50 rounded animate-pulse" />
                <div className="space-y-3">
                  <div className="h-2 w-full bg-secondary/30 rounded" />
                  <div className="h-2 w-4/5 bg-secondary/30 rounded" />
                  <div className="h-2 w-5/6 bg-secondary/30 rounded" />
                </div>
                <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between">
                  <div className="text-xs font-medium text-muted-foreground">Scene 01</div>
                  <Film className="h-4 w-4 text-muted-foreground/50 group-hover:text-purple-400/50 transition-colors" />
                </div>
              </div>
              <div className="col-span-1 md:col-span-2 bg-gradient-to-br from-black/80 to-black/40 relative overflow-hidden group-hover:from-purple-950/20 transition-all duration-700 min-h-[220px] sm:min-h-[320px] md:min-h-[auto]">
                <div className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-luminosity scale-105 group-hover:scale-100 transition-transform duration-[10s]" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop')" }} />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-3 sm:gap-0">
                  <div className="space-y-1.5 backdrop-blur-xl bg-black/40 px-3 py-2 sm:px-4 sm:py-3 rounded-xl border border-white/10 shadow-lg group-hover:border-purple-500/30 transition-colors w-full sm:w-auto overflow-hidden">
                    <div className="text-xs sm:text-sm font-medium text-white/90 shadow-sm leading-none truncate w-full">"Cinematic tracking shot..."</div>
                    <div className="text-[10px] sm:text-xs font-mono text-white/50 group-hover:text-purple-200/50 transition-colors truncate w-full">Generating 8s video_ <span className="text-white/80 group-hover:text-purple-400 animate-pulse transition-colors">45%</span></div>
                  </div>
                  <div className="h-1.5 sm:h-2 w-full sm:w-32 bg-black/50 border border-white/10 rounded-full overflow-hidden shrink-0 group-hover:border-purple-500/30 transition-colors">
                    <div className="h-full bg-white group-hover:bg-purple-500 group-hover:shadow-[0_0_15px_rgba(168,85,247,0.8)] w-[45%] rounded-full shadow-[0_0_10px_rgba(255,255,255,0.8)] transition-all" />
                  </div>
                </div>
              </div>
            </div>

            // Hover Glow Effect via CSS mask on group
            <div className="absolute -inset-px rounded-3xl bg-gradient-to-br from-purple-500/20 to-transparent opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-700 blur-[2px]" />
          </div>
        </div> */}

      </div>
    </section>
  );
}
