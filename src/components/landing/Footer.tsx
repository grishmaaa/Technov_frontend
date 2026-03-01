import { Logo } from "@/components/Logo";
import { Link } from "react-router-dom";
import { eventBus, EVENTS } from "@/lib/events";
import { useState } from "react";

function ComingSoonLink({ name }: { name: string }) {
  const [show, setShow] = useState(false);

  return (
    <span
      className="relative inline-block cursor-default"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
      onClick={() => setShow((p) => !p)}
    >
      <span className="text-sm text-muted-foreground/80 hover:text-foreground transition-colors font-light cursor-pointer">
        {name}
      </span>

      {/* Smooth tooltip */}
      <span
        className={`absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap px-3 py-1.5 text-[11px] font-medium rounded-lg bg-purple-600/90 text-white backdrop-blur-md shadow-[0_0_15px_rgba(168,85,247,0.3)] border border-purple-400/30 pointer-events-none transition-all duration-300 ${show
            ? "opacity-100 translate-y-0 scale-100"
            : "opacity-0 translate-y-1 scale-95"
          }`}
      >
        Coming Soon
        {/* Arrow */}
        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-purple-600/90 rotate-45 border-b border-r border-purple-400/30" />
      </span>
    </span>
  );
}

export function Footer() {
  const isAuth = !!localStorage.getItem("accessToken");

  const links = {
    Product: [
      { name: "Features", href: "#features" },
      { name: "Pipeline", href: "#pipeline" },
      { name: "Pricing", href: "#pricing" },
      { name: "Create a Film", href: isAuth ? "/dashboard" : "/signup" },
    ],
    Resources: [
      { name: "Changelog", href: "/changelog" },
      { name: "API Status", href: "#", comingSoon: true },
      { name: "Contact Us", href: "mailto:support@technov.ai" },
    ],
    Legal: [
      { name: "Terms of Service", href: "/terms" },
      { name: "Privacy Policy", href: "/privacy" },
      { name: "Refund Policy", href: "/refund-policy" },
    ],
  };

  return (
    <footer className="border-t border-border/40 bg-background mt-auto">
      <div className="container px-4 md:px-6 py-16 md:py-24 mx-auto max-w-6xl">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-12 lg:gap-16">
          <div className="col-span-2 md:col-span-2">
            <Logo size="lg" />
            <p className="mt-6 text-sm text-muted-foreground/80 font-light max-w-xs leading-relaxed">
              Transform your stories into cinematic experiences with the power of AI. Built for the next generation of filmmakers.
            </p>
          </div>
          {Object.entries(links).map(([category, items]) => (
            <div key={category}>
              <h4 className="font-medium mb-6 text-foreground">{category}</h4>
              <ul className="space-y-4">
                {items.map((item) => (
                  <li key={item.name}>
                    {"comingSoon" in item && item.comingSoon ? (
                      <ComingSoonLink name={item.name} />
                    ) : item.href.startsWith("#") || item.href.startsWith("mailto") ? (
                      <a
                        href={item.href}
                        onClick={(e) => {
                          if (item.href === "#features") {
                            e.preventDefault();
                            eventBus.publish(EVENTS.OPEN_FEATURES_MENU);
                          }
                        }}
                        className="text-sm text-muted-foreground/80 hover:text-foreground transition-colors font-light"
                      >
                        {item.name}
                      </a>
                    ) : (
                      <Link
                        to={item.href}
                        onClick={() => window.scrollTo({ top: 0, behavior: "instant" as any })}
                        className="text-sm text-muted-foreground/80 hover:text-foreground transition-colors font-light"
                      >
                        {item.name}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-24 pt-8 border-t border-border/30 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground/60 font-light">
            © {new Date().getFullYear()} TechNovAI. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <a href="https://x.com/technov121083" target="_blank" rel="noopener noreferrer" className="text-muted-foreground/60 hover:text-foreground transition-colors duration-200">
              <span className="sr-only">Twitter</span>
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
            </a>
            <a href="https://www.instagram.com/technov_ai/" target="_blank" rel="noopener noreferrer" className="text-muted-foreground/60 hover:text-foreground transition-colors duration-200">
              <span className="sr-only">Instagram</span>
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" /></svg>
            </a>
            <a href="https://discord.gg/Gt37cj9k" target="_blank" rel="noopener noreferrer" className="text-muted-foreground/60 hover:text-foreground transition-colors duration-200">
              <span className="sr-only">Discord</span>
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" /></svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
