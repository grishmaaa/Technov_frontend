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
      "240 total seconds/credits",
      "8 sec per video",
      "4K quality",
    ],
    cta: "Start Basic",
    popular: false,
    demoVideo: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    demoPrompt: "A noir detective with a distinct cybernetic gold arm is investigating a crime scene in a rainy, neon-lit alleyway. He finds a glowing blue data chip in a puddle. He picks it up and says, 'This shouldn't exist.' A holographic woman flickers into existence behind him.",
  },
  {
    name: "Pro",
    price: "$495",
    period: "/month",
    description: "For serious creators and professionals",
    features: [
      "900 total seconds/credits",
      "Customizable up to 30 sec/video",
      "4K quality",
    ],
    cta: "Go Pro",
    popular: true,
    demoVideo: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    demoPrompt: "At golden morning in a quiet village, the camera begins on a calm mountain ridge washed in soft light, then slowly zooms out to reveal wide green agricultural fields laid like patchwork below, the mountain standing steady behind them like a guardian. Down in the fields sits a small clay-and-tile house with a mango tree and a low fence, and a family starts their day with unhurried rhythm—mother sweeping the courtyard, father rinsing his face at the hand pump, and the children laughing as they chase a stubborn hen that's stolen a grain of rice.",
  },
  {
    name: "Elite",
    price: "$505",
    period: "/month",
    description: "Ultimate power for studios",
    features: [
      "1800 total seconds/credits",
      "Customizable up to 60 sec/video",
      "1080p quality",
    ],
    cta: "Go Elite",
    popular: false,
    demoVideo: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
    demoPrompt: "In the misty morning pine forest, sunlight slips through branches like thin gold, birds erupt in warning calls, and Mira whispers, 'They're close—every squirrel just went silent,' while Rafi scans the ferns and says, 'Hunters don't chase animals this early unless they're hiding something.' A deer bolts across the trail, a hare vanishes into bracken, and Mira spits, 'We're not running for sport.'",
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="py-12 md:py-24 relative">
      <div className="container px-4 md:px-6 mx-auto">
        <div className="text-center mb-8 md:mb-16">
          <h2 className="text-2xl md:text-4xl font-display font-bold mb-3 md:mb-4">
            Simple, Transparent Pricing
          </h2>
          <p className="text-muted-foreground text-sm md:text-lg max-w-2xl mx-auto">
            Choose the plan that fits your creative needs
          </p>
        </div>

        {/* Pricing Cards Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 max-w-6xl mx-auto">
          {plans.map((plan, index) => (
            <Card
              key={plan.name}
              variant={plan.popular ? "glow" : "default"}
              className={`relative flex flex-col ${plan.popular ? "border-primary/50 order-first md:order-none" : ""}`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="px-3 py-1 bg-primary text-primary-foreground text-xs font-semibold rounded-full">
                    Most Popular
                  </span>
                </div>
              )}
              <CardHeader className="text-center pb-2 pt-6 md:pt-6">
                <CardTitle className="text-xl md:text-2xl">{plan.name}</CardTitle>
                <CardDescription className="text-xs md:text-sm">{plan.description}</CardDescription>
              </CardHeader>
              <CardContent className="text-center pt-3 md:pt-4 pb-4 md:pb-6 flex-1">
                <div className="mb-4 md:mb-6">
                  <span className="text-3xl md:text-4xl font-display font-bold">{plan.price}</span>
                  <span className="text-muted-foreground text-sm">{plan.period}</span>
                </div>
                <ul className="space-y-2 text-left">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      <span className="text-xs md:text-sm text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter className="mt-auto pb-4 md:pb-6">
                <Button
                  variant={plan.popular ? "hero" : "outline"}
                  size="lg"
                  className="w-full text-sm md:text-base"
                  asChild
                >
                  <Link to="/signup">{plan.cta}</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        {/* Demo Videos Row - Aligned */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 max-w-6xl mx-auto mt-4 md:mt-6">
          {plans.map((plan, index) => (
            <Card 
              key={`${plan.name}-demo`} 
              variant="glass" 
              className={`overflow-hidden ${plan.popular ? "order-first md:order-none" : ""}`}
            >
              <div className="p-3 space-y-2 md:space-y-3">
                <p className="text-xs text-muted-foreground text-center font-medium">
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
                <div className="pt-2 border-t border-border/50">
                  <p className="text-[10px] text-muted-foreground/70 font-medium mb-1">Prompt:</p>
                  <p className="text-[11px] md:text-xs text-muted-foreground leading-relaxed">
                    {plan.demoPrompt}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
