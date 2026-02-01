import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Check, Play } from "lucide-react";
import { Link } from "react-router-dom";

const plans = [
  {
    name: "Basic",
    price: "$176",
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
    demoVideo: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
  },
  {
    name: "Pro",
    price: "$495",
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
    demoVideo: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
  },
  {
    name: "Elite",
    price: "$505",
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
    demoVideo: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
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

        <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {plans.map((plan) => (
            <div key={plan.name} className="flex flex-col gap-4">
              <Card
                variant={plan.popular ? "glow" : "default"}
                className={`relative flex-1 flex flex-col ${plan.popular ? "border-primary/50" : ""}`}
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
                <CardContent className="text-center pt-4 pb-6 flex-1">
                  <div className="mb-6">
                    <span className="text-4xl font-display font-bold">{plan.price}</span>
                    <span className="text-muted-foreground">{plan.period}</span>
                  </div>
                  <ul className="space-y-2.5 text-left">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5">
                        <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <span className="text-sm text-muted-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter className="mt-auto">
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

              {/* Demo Video */}
              <Card variant="glass" className="overflow-hidden">
                <div className="p-3">
                  <p className="text-xs text-muted-foreground mb-2 text-center font-medium">
                    {plan.name} Quality Demo
                  </p>
                  <AspectRatio ratio={16 / 9} className="rounded-lg overflow-hidden bg-secondary/50">
                    <video
                      src={plan.demoVideo}
                      className="w-full h-full object-cover"
                      controls
                      muted
                      playsInline
                      poster=""
                    />
                  </AspectRatio>
                </div>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
