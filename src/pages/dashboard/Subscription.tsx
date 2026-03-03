import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Sparkles, Loader2, CreditCard } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { eventBus, EVENTS } from "@/lib/events";
import { trackEvent } from "@/lib/posthog";
import { trackGA4Event } from "@/lib/gtag";

export default function Subscription() {
  const [currentPlan, setCurrentPlan] = useState<string>("basic");
  const [credits, setCredits] = useState(100);
  const [isLoading, setIsLoading] = useState(true);
  const [upgrading, setUpgrading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Fetch user data
    const fetchUserData = async () => {
      try {
        const response = await api.get('/auth/me');
        setCurrentPlan(response.data.plan || "basic");
        setCredits(response.data.credits);
      } catch (error) {
        console.error('Failed to fetch user data', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const [customAmount, setCustomAmount] = useState<string>("50");

  const plans = [
    {
      id: "free",
      name: "Free",
      price: "$0",
      period: "",
      description: "Get started for free",
      features: [
        "3 free video generations",
        "720p export quality",
        "Basic scene editing",
        "Community support",
      ],
      current: currentPlan === "free",
    },
    {
      id: "basic",
      name: "Basic",
      price: "$176",
      period: "",
      description: "30 videos per month",
      features: [
        "30 Fast renders per month",
        "Up to 40 second videos",
        "720p export quality",
        "Basic scene editing",
        "Email support",
      ],
      current: currentPlan === "basic",
    },
    {
      id: "pro",
      name: "Pro",
      price: "$495",
      period: "",
      description: "30 quality videos per month",
      features: [
        "30 Quality renders per month",
        "Up to 300 second videos",
        "1080p export quality",
        "Advanced scene control",
        "Priority rendering queue",
        "API access",
        "Priority support",
      ],
      current: currentPlan === "pro",
    },
    {
      id: "elite",
      name: "Elite",
      price: "$505",
      period: "",
      description: "Ultimate power for studios",
      features: [
        "Unlimited Fast Renders (Veo Fast)",
        "Up to 10 minute videos",
        "4K export quality",
        "Cinematic & Performance Styles",
        "Dedicated account manager",
      ],
      current: currentPlan === "elite",
    },
  ];

  const handleCustomTopup = async () => {
    const amount = parseInt(customAmount);
    if (isNaN(amount) || amount < 50) {
      toast({
        variant: "destructive",
        title: "Minimum $50",
        description: "Custom top-ups must be $50 or more to unlock ultimate features."
      });
      return;
    }
    setUpgrading(true);
    try {
      const { data } = await api.post('/payments/create-order', {
        plan: 'custom',
        amount: amount * 100 // Convert to cents/paise
      });
      // Razorpay logic (reused from handleUpgrade)
      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: "TechNovAI",
        description: `Custom Top-up ($${amount})`,
        order_id: data.orderId,
        handler: async function (response: any) {
          try {
            await api.post('/payments/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });
            toast({ title: "Success!", description: "Credits added and features unlocked." });
            window.location.reload();
          } catch (e) {
            toast({ variant: "destructive", title: "Verification Failed" });
          }
        },
        theme: { color: "#8b5cf6" }
      };
      const paymentObject = new (window as any).Razorpay(options);
      paymentObject.open();
    } catch (e: any) {
      toast({ variant: "destructive", title: "Order creation failed" });
    } finally {
      setUpgrading(false);
    }
  };

  const verifyPurchase = async (planId: string) => {
    try {
      await api.post('/payments/verify', { planId });
      toast({
        title: "Purchase Successful! 🎉",
        description: "Credits have been added to your account.",
      });

      // Notify other components
      eventBus.publish(EVENTS.CREDITS_UPDATED);

      // Refresh
      const response = await api.get('/auth/me');
      setCurrentPlan(response.data.plan || "basic");
      setCredits(response.data.credits);
    } catch (e) {
      console.error("Verification failed", e);
    }
  };

  // Check for success param on load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('success') === 'true' && params.get('plan')) {
      const planId = params.get('plan') || 'pro';
      verifyPurchase(planId);
      // Clean URL
      window.history.replaceState({}, '', '/dashboard/subscription');
    }
  }, []);

  const handleUpgrade = async (planId: string) => {
    if (planId === currentPlan) return;
    setUpgrading(true);

    try {
      // 1. Create Order on Backend
      toast({ title: "Initializing Secure Payment..." });
      const { data } = await api.post('/payments/create-order', { plan: planId });

      if (!data.orderId) {
        throw new Error("Failed to receive order ID");
      }

      trackEvent('payment_initiated', {
        plan: planId,
        amount: data.amount,
        currency: data.currency,
      });

      // 2. Open Razorpay Checkout
      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: "TechNovAI",
        description: `Upgrade to ${data.planName}`,
        order_id: data.orderId,
        handler: async function (response: any) {
          toast({ title: "Verifying Payment...", description: "Please wait." });
          try {
            await api.post('/payments/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });
            trackEvent('payment_completed', {
              plan: planId,
              amount: data.amount,
              currency: data.currency,
            });
            trackGA4Event('purchase', {
              transaction_id: response.razorpay_payment_id,
              value: data.amount / 100,
              currency: data.currency || 'INR',
              items: [{ item_name: data.planName, price: data.amount / 100 }],
            });
            toast({ title: "Success!", description: "Plan upgraded successfully." });
            window.location.reload();
          } catch (verifyError) {
            console.error("Verification failed", verifyError);
            trackEvent('payment_failed', {
              plan: planId,
              reason: 'verification_failed',
            });
            toast({ variant: "destructive", title: "Verification Failed", description: "Payment succeeded but verification failed. Contact support." });
          }
        },
        prefill: {
          name: data.user.name,
          email: data.user.email
        },
        theme: {
          color: "#8b5cf6"
        }
      };

      const paymentObject = new (window as any).Razorpay(options);
      paymentObject.open();
      setUpgrading(false);

    } catch (error: any) {
      console.error("Payment init failed", error);
      toast({
        variant: "destructive",
        title: "Payment Error",
        description: error.response?.data?.error || error.message || "Failed to initiate payment",
      });
      setUpgrading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-display font-bold">Subscription</h1>
        <p className="text-muted-foreground mt-1">Manage your plan and credits</p>
      </div>

      {/* Current plan */}
      {isLoading ? (
        <Card variant="glass">
          <CardHeader>
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-48 mt-2" />
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-20 rounded-lg" />
              ))}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card variant="glow" className="border-primary/50 animate-glow-pulse">
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  {(currentPlan || "free").charAt(0).toUpperCase() + (currentPlan || "free").slice(1)} Plan
                </CardTitle>
                <CardDescription>Your current subscription</CardDescription>
              </div>
              <Badge variant="default">Active</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
              <div className="p-3 rounded-lg bg-secondary/30 transition-colors hover:bg-secondary/50">
                <div className="text-xl sm:text-2xl font-bold">
                  {currentPlan === "free" ? "$0" : (currentPlan === "basic" ? "$176" : (currentPlan === "pro" ? "$495" : (currentPlan === "custom" ? "Custom" : "$505")))}
                </div>
                <div className="text-xs text-muted-foreground">Plan cost</div>
              </div>
              <div className="p-3 rounded-lg bg-secondary/30 transition-colors hover:bg-secondary/50">
                <div className="text-xl sm:text-2xl font-bold">{credits}</div>
                <div className="text-xs text-muted-foreground">Credits left</div>
              </div>
              <div className="p-3 rounded-lg bg-secondary/30 transition-colors hover:bg-secondary/50">
                <div className="text-xl sm:text-2xl font-bold">{currentPlan === "elite" || currentPlan === "custom" ? "HD" : "SD"}</div>
                <div className="text-xs text-muted-foreground">Video quality</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Plan comparison */}
      <div>
        <h2 className="text-xl font-display font-semibold mb-4">Available Plans</h2>
        <div className="grid md:grid-cols-2 gap-6">
          {plans.map((plan, index) => (
            <Card
              key={plan.id}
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
                  <span className="text-muted-foreground"> {plan.period}</span>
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
                    variant="hero"
                    className="w-full focus-ring"
                    onClick={() => handleUpgrade(plan.id)}
                    disabled={upgrading}
                  >
                    {upgrading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <CreditCard className="h-4 w-4" />
                        Upgrade to {plan.name}
                      </>
                    )}
                  </Button>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>

      {/* Custom Top-up */}
      <Card variant="glass" className="border-primary/20 bg-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-primary" />
            Custom Credits Top-up
          </CardTitle>
          <CardDescription>
            Pay $50 or more to get custom credits and unlock <b>all pro features</b> across the platform.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="flex-1 w-full space-y-2">
              <label className="text-sm font-medium">Amount (USD)</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                <input
                  type="number"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  min="50"
                  className="w-full bg-background border border-border rounded-lg py-2 pl-7 pr-3 focus:ring-2 focus:ring-primary/50 outline-none"
                />
              </div>
            </div>
            <Button
              variant="hero"
              className="w-full sm:w-auto mt-6"
              onClick={handleCustomTopup}
              disabled={upgrading}
            >
              {upgrading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Sparkles className="h-4 w-4 mr-2" />}
              Checkout Now
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Info card */}
      <Card variant="glass" className="animate-fade-in" style={{ animationDelay: "0.3s" }}>
        <CardHeader>
          <CardTitle className="text-lg">💳 Secure Payment</CardTitle>
          <CardDescription>Powered by Razorpay - Secure payment infrastructure</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-2 text-sm text-muted-foreground">
            <p>✓ 100% secure & encrypted transactions</p>
            <p>✓ All major credit cards supported</p>
            <p>✓ Instant credit activation</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
