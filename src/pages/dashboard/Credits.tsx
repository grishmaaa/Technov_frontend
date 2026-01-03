import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Zap, Gem, Calendar, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Skeleton, SkeletonTable } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { api } from "@/lib/api";

interface UsageItem {
  date: string;
  project: string;
  seconds: number;
  type: "Fast" | "Quality";
}

interface Credits {
  fast: { used: number; total: number };
  quality: { used: number; total: number };
  resetDate: string;
}

export default function Credits() {
  const [credits, setCredits] = useState<Credits | null>(null);
  const [usageHistory, setUsageHistory] = useState<UsageItem[]>([]);
  const [isLoadingCredits, setIsLoadingCredits] = useState(true);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);

  useEffect(() => {
    // Fetch credits from /auth/me endpoint
    const fetchCredits = async () => {
      try {
        const response = await api.get('/auth/me');
        const user = response.data;
        
        // Map user data to credits structure
        // Assuming the API returns credits as a single number, we'll structure it
        const totalCredits = user.plan === 'elite' ? 500 : 100;
        setCredits({
          fast: { used: Math.max(0, totalCredits - user.credits), total: totalCredits },
          quality: { used: 0, total: user.plan === 'elite' ? 120 : 30 },
          resetDate: new Date(new Date().setMonth(new Date().getMonth() + 1, 1)).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
        });
      } catch (error) {
        console.error("Failed to fetch credits:", error);
      } finally {
        setIsLoadingCredits(false);
      }
    };

    // Fetch usage history from /api/usage-history endpoint
    const fetchUsageHistory = async () => {
      try {
        const response = await api.get('/api/usage-history');
        setUsageHistory(response.data || []);
      } catch (error) {
        console.error("Failed to fetch usage history:", error);
        // Set empty array if endpoint doesn't exist yet
        setUsageHistory([]);
      } finally {
        setIsLoadingHistory(false);
      }
    };

    fetchCredits();
    fetchUsageHistory();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-display font-bold">Credits & Usage</h1>
        <p className="text-muted-foreground mt-1">Monitor your rendering credits and usage history</p>
      </div>

      {/* Credit cards */}
      <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
        {isLoadingCredits ? (
          <>
            <Card variant="glass">
              <CardHeader className="pb-2">
                <Skeleton className="h-10 w-10 rounded-lg" />
                <Skeleton className="h-5 w-24 mt-2" />
              </CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-12 w-40" />
                <Skeleton className="h-2 w-full" />
              </CardContent>
            </Card>
            <Card variant="glass">
              <CardHeader className="pb-2">
                <Skeleton className="h-10 w-10 rounded-lg" />
                <Skeleton className="h-5 w-24 mt-2" />
              </CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-12 w-40" />
                <Skeleton className="h-2 w-full" />
              </CardContent>
            </Card>
          </>
        ) : credits && (
          <>
            <Card variant="glow" className="hover-lift transition-all duration-300">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-10 w-10 rounded-lg bg-warning/20 flex items-center justify-center">
                      <Zap className="h-5 w-5 text-warning" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">Fast Credits</CardTitle>
                      <CardDescription>Quick renders, good quality</CardDescription>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl sm:text-4xl font-display font-bold">{credits.fast.total - credits.fast.used}</span>
                    <span className="text-muted-foreground">/ {credits.fast.total} seconds</span>
                  </div>
                </div>
                <Progress value={(credits.fast.used / credits.fast.total) * 100} indicatorColor="warning" className="h-2" />
                <div className="text-sm text-muted-foreground">
                  Resets in 3 days
                </div>
              </CardContent>
            </Card>

            <Card variant="glow" className="hover-lift transition-all duration-300">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-10 w-10 rounded-lg bg-info/20 flex items-center justify-center">
                      <Gem className="h-5 w-5 text-info" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">Quality Credits</CardTitle>
                      <CardDescription>Premium renders, best quality</CardDescription>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl sm:text-4xl font-display font-bold">{credits.quality.total - credits.quality.used}</span>
                    <span className="text-muted-foreground">/ {credits.quality.total} seconds</span>
                  </div>
                </div>
                <Progress value={(credits.quality.used / credits.quality.total) * 100} indicatorColor="info" className="h-2" />
                <div className="text-sm text-muted-foreground">
                  Resets in 3 days
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Reset info */}
      <Card variant="glass" className="transition-all hover:border-primary/30">
        <CardContent className="flex flex-col sm:flex-row items-start sm:items-center justify-between py-4 gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-secondary flex items-center justify-center">
              <Calendar className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <div className="font-medium">Monthly Reset</div>
              <div className="text-sm text-muted-foreground">
                Credits reset on {credits?.resetDate || "loading..."}
              </div>
            </div>
          </div>
          <Button variant="outline" asChild className="w-full sm:w-auto focus-ring">
            <Link to="/dashboard/subscription">
              Upgrade Plan
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Button>
        </CardContent>
      </Card>

      {/* Usage history */}
      <Card variant="glass">
        <CardHeader>
          <CardTitle className="text-lg">Usage History</CardTitle>
          <CardDescription>Recent credit usage across your projects</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingHistory ? (
            <SkeletonTable rows={5} />
          ) : usageHistory.length === 0 ? (
            <EmptyState
              title="No usage history"
              description="Your credit usage will appear here after you generate your first video."
            />
          ) : (
            <div className="rounded-lg border border-border overflow-hidden overflow-x-auto">
              <table className="w-full min-w-[400px]">
                <thead>
                  <tr className="bg-secondary/50">
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Date</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Project</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Seconds</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Type</th>
                  </tr>
                </thead>
                <tbody>
                  {usageHistory.map((item, index) => (
                    <tr
                      key={index}
                      className="border-t border-border transition-colors hover:bg-secondary/30"
                    >
                      <td className="py-3 px-4 text-sm text-muted-foreground">{item.date}</td>
                      <td className="py-3 px-4 text-sm font-medium">{item.project}</td>
                      <td className="py-3 px-4 text-sm">{item.seconds}s</td>
                      <td className="py-3 px-4">
                        <Badge variant={item.type === "Fast" ? "warning" : "info"}>
                          {item.type}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
