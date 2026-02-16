import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { Pipeline } from "@/components/landing/Pipeline";
import { Pricing } from "@/components/landing/Pricing";
import { Footer } from "@/components/landing/Footer";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background relative">
      {/* Grid background overlay */}
      <div className="fixed inset-0 bg-dots bg-dots-fade pointer-events-none z-0" />
      {/* Ambient glow orbs */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] rounded-full bg-primary/[0.03] blur-[120px] pointer-events-none z-0" />
      <div className="fixed bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-accent/[0.03] blur-[100px] pointer-events-none z-0" />

      <div className="relative z-10">
        <Navbar />
        <main>
          <Hero />
          <Pipeline />
          <Pricing />
        </main>
        <Footer />
      </div>
    </div>
  );
}
