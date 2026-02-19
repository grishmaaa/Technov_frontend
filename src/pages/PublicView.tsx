import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";
import { api } from "@/lib/api";
import { Loader2, Sparkles, ArrowRight } from "lucide-react";

interface PublicProject {
    id: string;
    title: string;
    description: string | null;
    state: string;
    qualityTier: string;
    createdAt: string;
}

export default function PublicView() {
    const { id } = useParams();
    const [project, setProject] = useState<PublicProject | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchPublicFilm = async () => {
            try {
                const res = await api.get(`/projects/${id}/public`);
                setProject(res.data);
            } catch (e: any) {
                console.error("Film not found:", e);
                setError(e.response?.data?.error || "Film not found");
            } finally {
                setLoading(false);
            }
        };
        if (id) fetchPublicFilm();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center space-y-4">
                    <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
                    <p className="text-muted-foreground">Loading film...</p>
                </div>
            </div>
        );
    }

    if (error || !project) {
        return (
            <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-6">
                <h1 className="text-2xl font-display font-bold">Film Not Found</h1>
                <p className="text-muted-foreground">This film may still be processing or doesn't exist.</p>
                <Button variant="hero" asChild>
                    <Link to="/">Create Your Own Film</Link>
                </Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col">
            {/* Navbar */}
            <nav className="p-4 md:p-6 flex justify-between items-center border-b border-border/50 bg-card/30 backdrop-blur-sm">
                <Link to="/">
                    <Logo />
                </Link>
                <Button variant="hero" size="sm" asChild>
                    <Link to="/signup">
                        Create Your Own
                        <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                </Button>
            </nav>

            {/* Hero Player */}
            <main className="flex-1 flex flex-col items-center py-8 md:py-12 px-4">
                <div className="max-w-5xl w-full space-y-8">
                    <h1 className="text-2xl md:text-4xl lg:text-5xl font-display font-bold text-center leading-tight">
                        {project.title}
                    </h1>

                    {/* Video Player with Premium Styling */}
                    <div className="relative aspect-video bg-black rounded-2xl md:rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(155,135,245,0.2)] border border-primary/20">
                        <video
                            controls
                            autoPlay
                            playsInline
                            preload="auto"
                            className="w-full h-full object-contain"
                        >
                            {/* Use the public-stream endpoint - no auth required */}
                            <source src={`/api/projects/${project.id}/public-stream`} type="video/mp4" />
                            Your browser does not support the video tag.
                        </video>
                    </div>

                    {/* Description and Branding */}
                    <div className="text-center space-y-6">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/50 border border-primary/20">
                            <Sparkles className="h-4 w-4 text-primary" />
                            <span className="text-sm font-medium">Generated with TechNov AI Director Engine</span>
                        </div>

                        {project.description && (
                            <p className="text-muted-foreground max-w-2xl mx-auto italic text-lg">
                                "{project.description}"
                            </p>
                        )}

                        {/* Share Section */}
                        <div className="flex flex-col items-center gap-4 pt-4">
                            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-widest">
                                Share this film
                            </h3>
                            <div className="flex items-center gap-3">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        navigator.clipboard.writeText(window.location.href);
                                        // You can use your toast here if available, e.g. toast.success("Link copied!")
                                    }}
                                >
                                    Copy Link
                                </Button>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={() => window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(`Check out this AI film I made with Technov AI: "${project.title}"`)}&url=${encodeURIComponent(window.location.href)}`, '_blank')}
                                >
                                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                                    </svg>
                                </Button>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={() => window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`, '_blank')}
                                >
                                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                                    </svg>
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Footer CTA */}
            <footer className="p-8 md:p-12 text-center bg-gradient-to-t from-card/50 to-transparent">
                <div className="max-w-xl mx-auto space-y-6">
                    <h2 className="text-xl md:text-2xl font-display font-bold">
                        Inspired? Join the future of filmmaking.
                    </h2>
                    <p className="text-muted-foreground">
                        Turn your ideas into stunning AI-generated films in minutes.
                    </p>
                    <Button size="lg" variant="hero" asChild>
                        <Link to="/signup">
                            Get Started for Free
                            <ArrowRight className="ml-2 h-5 w-5" />
                        </Link>
                    </Button>
                </div>
            </footer>
        </div>
    );
}
