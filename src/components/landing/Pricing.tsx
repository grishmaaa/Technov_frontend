import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Check } from "lucide-react";
import { Link } from "react-router-dom";

const plans = [
  {
    name: "Basic",
    price: "$299.99",
    period: "/month",
    description: "Perfect for creators getting started",
    features: [
      "30 Fast renders per month",
      "Up to 40 second videos",
      "720p export quality",
      "Basic scene editing",
      "Email support",
    ],
    cta: "Start Basic",
    popular: false,
  },
  {
    name: "Pro",
    price: "$769.99",
    period: "/month",
    description: "For serious creators and professionals",
    features: [
      "30 Quality renders per month",
      "Up to 300 second videos",
      "1080p export quality",
      "Advanced scene control",
      "Priority rendering queue",
      "API access",
      "Priority support",
    ],
    cta: "Go Pro",
    popular: true,
  },
  {
    name: "Elite",
    price: "$1499.99",
    period: "/month",
    description: "Ultimate power for studios",
    features: [
      "Unlimited Fast Renders (Veo Fast)",
      "Up to 10 minute videos",
      "4K export quality",
      "Cinematic & Performance Styles",
      "Dedicated account manager",
      "Custom brand models",
    ],
    cta: "Contact Sales",
    popular: false,
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="py-20 md:py-24 relative">
      <div className="container px-4 md:px-6 mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
            Simple, Transparent Pricing
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Choose the plan that fits your creative needs
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {plans.map((plan) => (
            <Card
              key={plan.name}
              variant={plan.popular ? "glow" : "default"}
              className={`relative ${plan.popular ? "border-primary/50" : ""}`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="px-3 py-1 bg-primary text-primary-foreground text-xs font-semibold rounded-full">
                    Most Popular
                  </span>
                </div>
              )}
              <CardHeader className="text-center pb-2">
                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>
              <CardContent className="text-center pt-4 pb-6">
                <div className="mb-6">
                  <span className="text-5xl font-display font-bold">{plan.price}</span>
                  <span className="text-muted-foreground">{plan.period}</span>
                </div>
                <ul className="space-y-3 text-left">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3">
                      <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                      <span className="text-sm text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button
                  variant={plan.popular ? "hero" : "outline"}
                  size="lg"
                  className="w-full"
                  asChild
                >
                  <Link to="/signup">{plan.cta}</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
