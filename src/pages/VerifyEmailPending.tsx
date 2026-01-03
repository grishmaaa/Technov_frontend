import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Logo } from "@/components/Logo";
import { Mail, Loader2, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

export default function VerifyEmailPending() {
  const [isResending, setIsResending] = useState(false);
  const [resent, setResent] = useState(false);
  const { toast } = useToast();

  // Get email from localStorage (stored during registration)
  const pendingEmail = localStorage.getItem('pendingVerificationEmail') || '';

  const handleResend = async () => {
    if (!pendingEmail) {
      toast({
        variant: "destructive",
        title: "No email found",
        description: "Please try registering again.",
      });
      return;
    }

    setIsResending(true);
    try {
      await api.post('/auth/resend-verification', { email: pendingEmail });
      setResent(true);
      toast({
        title: "Email sent!",
        description: "A new verification link has been sent to your inbox.",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Failed to resend",
        description: error.response?.data?.error || "Please try again later.",
      });
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      {/* Background effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-card" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-primary/5 rounded-full blur-3xl" />

      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-8">
          <Logo size="lg" />
        </div>

        <Card variant="glass">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Mail className="h-8 w-8 text-primary" />
            </div>
            <CardTitle>Check your inbox</CardTitle>
            <CardDescription>
              We've sent a verification link to{" "}
              {pendingEmail ? (
                <span className="font-medium text-foreground">{pendingEmail}</span>
              ) : (
                "your email"
              )}
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-sm text-muted-foreground">
              Click the link in the email to verify your account. If you don't see it, check your spam folder.
            </p>
            
            {resent && (
              <div className="flex items-center justify-center gap-2 text-success text-sm">
                <CheckCircle2 className="h-4 w-4" />
                <span>Verification email resent!</span>
              </div>
            )}
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button 
              variant="outline" 
              className="w-full" 
              onClick={handleResend}
              disabled={isResending}
            >
              {isResending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                "Resend verification email"
              )}
            </Button>
            <p className="text-sm text-muted-foreground text-center">
              Wrong email?{" "}
              <Link to="/signup" className="text-primary hover:underline font-medium">
                Sign up again
              </Link>
            </p>
            <p className="text-sm text-muted-foreground text-center">
              Already verified?{" "}
              <Link to="/login" className="text-primary hover:underline font-medium">
                Sign in
              </Link>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
