import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Sparkles } from "lucide-react";

const plans = [
  {
    name: "Basic",
    price: "$19",
    period: "/month",
    description: "Perfect for hobbyists",
    features: [
      "3 Fast renders per day",
      "Up to 90 second videos",
      "720p export quality",
      "Basic scene editing",
      "Email support",
    ],
    current: false,
  },
  {
    name: "Pro",
    price: "$49",
    period: "/month",
    description: "For serious creators",
    features: [
      "3 Fast + 2 Quality renders/day",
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

export default function Subscription() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold">Subscription</h1>
        <p className="text-muted-foreground mt-1">Manage your subscription and billing</p>
      </div>

      {/* Current plan */}
      <Card variant="glow" className="border-primary/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                Pro Plan
              </CardTitle>
              <CardDescription>Your current subscription</CardDescription>
            </div>
            <Badge variant="default">Active</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-3 rounded-lg bg-secondary/30">
              <div className="text-2xl font-bold">$49</div>
              <div className="text-xs text-muted-foreground">per month</div>
            </div>
            <div className="p-3 rounded-lg bg-secondary/30">
              <div className="text-2xl font-bold">300s</div>
              <div className="text-xs text-muted-foreground">Fast credits/mo</div>
            </div>
            <div className="p-3 rounded-lg bg-secondary/30">
              <div className="text-2xl font-bold">120s</div>
              <div className="text-xs text-muted-foreground">Quality credits/mo</div>
            </div>
            <div className="p-3 rounded-lg bg-secondary/30">
              <div className="text-2xl font-bold">Jan 1</div>
              <div className="text-xs text-muted-foreground">Next billing</div>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex gap-4">
          <Button variant="outline">Manage Billing</Button>
          <Button variant="ghost" className="text-destructive">Cancel Subscription</Button>
        </CardFooter>
      </Card>

      {/* Plan comparison */}
      <div>
        <h2 className="text-xl font-display font-semibold mb-4">Compare Plans</h2>
        <div className="grid md:grid-cols-2 gap-6">
          {plans.map((plan) => (
            <Card
              key={plan.name}
              variant={plan.current ? "glow" : "default"}
              className={plan.current ? "border-primary/50" : ""}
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
                  <span className="text-4xl font-display font-bold">{plan.price}</span>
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
                  <Button variant="outline" className="w-full">
                    Downgrade
                  </Button>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>

      {/* Savings comparison */}
      <Card variant="glass">
        <CardHeader>
          <CardTitle className="text-lg">Your Savings</CardTitle>
          <CardDescription>Compared to pay-per-use pricing</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between p-4 rounded-lg bg-success/10 border border-success/20">
            <div>
              <div className="font-medium text-success">You're saving $127/month</div>
              <div className="text-sm text-muted-foreground">Based on your average usage</div>
            </div>
            <div className="text-3xl font-display font-bold text-success">72%</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
