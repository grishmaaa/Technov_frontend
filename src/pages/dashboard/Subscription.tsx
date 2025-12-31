import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Sparkles, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface Plan {
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  current: boolean;
}

// API placeholder - replace with actual API call
const fetchPlans = async (): Promise<Plan[]> => {
  await new Promise((r) => setTimeout(r, 800));
  return [
    {
      name: "Basic",
      price: "$299.99",
      period: "/month",
      description: "30 videos per month",
      features: [
        "30 Fast renders per month",
        "Up to 90 second videos",
        "720p export quality",
        "Basic scene editing",
        "Email support",
      ],
      current: false,
    },
    {
      name: "Pro",
      price: "$769.99",
      period: "/month",
      description: "30 quality videos per month",
      features: [
        "30 Quality renders per month",
        "Up to 120 second videos",
        "1080p export quality",
        "Advanced scene control",
        "Priority rendering queue",
        "API access",
        "Priority support",
      ],
      current: true,
    },
  ];
};

export default function Subscription() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [upgrading, setUpgrading] = useState<string | null>(null);

  useEffect(() => {
    fetchPlans().then((data) => {
      setPlans(data);
      setIsLoading(false);
    });
  }, []);

  const handlePlanAction = async (planName: string) => {
    setUpgrading(planName);
    await new Promise((r) => setTimeout(r, 1500));
    setUpgrading(null);
  };

  const currentPlan = plans.find((p) => p.current);

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-display font-bold">Subscription</h1>
        <p className="text-muted-foreground mt-1">Manage your subscription and billing</p>
      </div>

      {/* Current plan */}
      {isLoading ? (
        <Card variant="glass">
          <CardHeader>
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-48 mt-2" />
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-20 rounded-lg" />
              ))}
            </div>
          </CardContent>
        </Card>
      ) : currentPlan && (
        <Card variant="glow" className="border-primary/50 animate-glow-pulse">
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  {currentPlan.name} Plan
                </CardTitle>
                <CardDescription>Your current subscription</CardDescription>
              </div>
              <Badge variant="default">Active</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              <div className="p-3 rounded-lg bg-secondary/30 transition-colors hover:bg-secondary/50">
                <div className="text-xl sm:text-2xl font-bold">{currentPlan.price}</div>
                <div className="text-xs text-muted-foreground">per month</div>
              </div>
              <div className="p-3 rounded-lg bg-secondary/30 transition-colors hover:bg-secondary/50">
                <div className="text-xl sm:text-2xl font-bold">30</div>
                <div className="text-xs text-muted-foreground">Videos/mo</div>
              </div>
              <div className="p-3 rounded-lg bg-secondary/30 transition-colors hover:bg-secondary/50">
                <div className="text-xl sm:text-2xl font-bold">1080p</div>
                <div className="text-xs text-muted-foreground">Export quality</div>
              </div>
              <div className="p-3 rounded-lg bg-secondary/30 transition-colors hover:bg-secondary/50">
                <div className="text-xl sm:text-2xl font-bold">Jan 1</div>
                <div className="text-xs text-muted-foreground">Next billing</div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <Button variant="outline" className="w-full sm:w-auto focus-ring">Manage Billing</Button>
            <Button variant="ghost" className="w-full sm:w-auto text-destructive focus-ring">Cancel Subscription</Button>
          </CardFooter>
        </Card>
      )}

      {/* Plan comparison */}
      <div>
        <h2 className="text-xl font-display font-semibold mb-4">Compare Plans</h2>
        {isLoading ? (
          <div className="grid md:grid-cols-2 gap-6">
            {Array.from({ length: 2 }).map((_, i) => (
              <Card key={i} variant="glass">
                <CardHeader>
                  <Skeleton className="h-6 w-24" />
                  <Skeleton className="h-4 w-32 mt-2" />
                </CardHeader>
                <CardContent className="space-y-4">
                  <Skeleton className="h-12 w-32" />
                  {Array.from({ length: 5 }).map((_, j) => (
                    <Skeleton key={j} className="h-4 w-full" />
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {plans.map((plan, index) => (
              <Card
                key={plan.name}
                variant={plan.current ? "glow" : "default"}
                className={`transition-all duration-300 hover-lift ${plan.current ? "border-primary/50" : "hover:border-primary/30"} animate-fade-in`}
                style={{ animationDelay: `${index * 0.15}s` }}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>{plan.name}</CardTitle>
                    {plan.current && <Badge>Current Plan</Badge>}
                  </div>
                  <CardDescription>{plan.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <span className="text-3xl sm:text-4xl font-display font-bold">{plan.price}</span>
                    <span className="text-muted-foreground">{plan.period}</span>
                  </div>
                  <ul className="space-y-2">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-sm">
                        <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <span className="text-muted-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter>
                  {plan.current ? (
                    <Button variant="secondary" className="w-full" disabled>
                      Current Plan
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      className="w-full focus-ring transition-all hover:bg-primary hover:text-primary-foreground"
                      onClick={() => handlePlanAction(plan.name)}
                      disabled={upgrading !== null}
                    >
                      {upgrading === plan.name ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        plan.name === "Basic" ? "Downgrade" : "Upgrade"
                      )}
                    </Button>
                  )}
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Savings comparison */}
      <Card variant="glass" className="animate-fade-in" style={{ animationDelay: "0.3s" }}>
        <CardHeader>
          <CardTitle className="text-lg">Your Savings</CardTitle>
          <CardDescription>Compared to pay-per-use pricing</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-lg bg-success/10 border border-success/20 gap-4">
            <div>
              <div className="font-medium text-success">You're saving $327/month</div>
              <div className="text-sm text-muted-foreground">Based on your average usage</div>
            </div>
            <div className="text-3xl font-display font-bold text-success">72%</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
