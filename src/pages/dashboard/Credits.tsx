import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Zap, Gem, Calendar, RefreshCw, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

const usageHistory = [
  { date: "Dec 28, 2024", project: "The Last Sunset", seconds: 92, type: "Fast" },
  { date: "Dec 27, 2024", project: "Urban Legends: Ep 1", seconds: 120, type: "Quality" },
  { date: "Dec 25, 2024", project: "Product Launch", seconds: 45, type: "Fast" },
  { date: "Dec 23, 2024", project: "Morning Routine", seconds: 75, type: "Fast" },
  { date: "Dec 20, 2024", project: "Tech Review", seconds: 60, type: "Quality" },
];

export default function Credits() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold">Credits & Usage</h1>
        <p className="text-muted-foreground mt-1">Monitor your rendering credits and usage history</p>
      </div>

      {/* Credit cards */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card variant="glow">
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
                <span className="text-4xl font-display font-bold">150</span>
                <span className="text-muted-foreground">/ 300 seconds</span>
              </div>
            </div>
            <Progress value={50} indicatorColor="warning" className="h-2" />
            <div className="text-sm text-muted-foreground">
              Resets in 3 days
            </div>
          </CardContent>
        </Card>

        <Card variant="glow">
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
                <span className="text-4xl font-display font-bold">60</span>
                <span className="text-muted-foreground">/ 120 seconds</span>
              </div>
            </div>
            <Progress value={50} indicatorColor="info" className="h-2" />
            <div className="text-sm text-muted-foreground">
              Resets in 3 days
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Reset info */}
      <Card variant="glass">
        <CardContent className="flex items-center justify-between py-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-secondary flex items-center justify-center">
              <Calendar className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <div className="font-medium">Monthly Reset</div>
              <div className="text-sm text-muted-foreground">Credits reset on January 1, 2025</div>
            </div>
          </div>
          <Button variant="outline" asChild>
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
          <div className="rounded-lg border border-border overflow-hidden">
            <table className="w-full">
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
                  <tr key={index} className="border-t border-border">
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
        </CardContent>
      </Card>
    </div>
  );
}
