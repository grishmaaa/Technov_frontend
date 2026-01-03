import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Logo } from "@/components/Logo";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { api } from "@/lib/api";

type VerificationStatus = "loading" | "success" | "error";

export default function VerifyEmailToken() {
  const { token } = useParams<{ token: string }>();
  const [status, setStatus] = useState<VerificationStatus>("loading");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const verifyEmail = async () => {
      if (!token) {
        setStatus("error");
        setErrorMessage("Invalid verification link.");
        return;
      }

      try {
        await api.post('/auth/verify-email', { token });
        setStatus("success");
        // Clear pending email from localStorage
        localStorage.removeItem('pendingVerificationEmail');
      } catch (error: any) {
        setStatus("error");
        setErrorMessage(
          error.response?.data?.error || "Verification failed. The link may be invalid or expired."
        );
      }
    };

    verifyEmail();
  }, [token]);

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
          {status === "loading" && (
            <>
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <Loader2 className="h-8 w-8 text-primary animate-spin" />
                </div>
                <CardTitle>Verifying your email</CardTitle>
                <CardDescription>Please wait while we verify your email address...</CardDescription>
              </CardHeader>
            </>
          )}

          {status === "success" && (
            <>
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-success/10 flex items-center justify-center">
                  <CheckCircle2 className="h-8 w-8 text-success" />
                </div>
                <CardTitle>Email verified!</CardTitle>
                <CardDescription>
                  Your email has been successfully verified. You can now sign in to your account.
                </CardDescription>
              </CardHeader>
              <CardFooter>
                <Button variant="hero" className="w-full" asChild>
                  <Link to="/login">Continue to Sign In</Link>
                </Button>
              </CardFooter>
            </>
          )}

          {status === "error" && (
            <>
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-destructive/10 flex items-center justify-center">
                  <XCircle className="h-8 w-8 text-destructive" />
                </div>
                <CardTitle>Verification failed</CardTitle>
                <CardDescription>{errorMessage}</CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-sm text-muted-foreground">
                  The verification link may have expired or already been used.
                </p>
              </CardContent>
              <CardFooter className="flex flex-col gap-3">
                <Button variant="hero" className="w-full" asChild>
                  <Link to="/login">Go to Login</Link>
                </Button>
                <p className="text-sm text-muted-foreground text-center">
                  Need a new link? Sign in and request a new verification email.
                </p>
              </CardFooter>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
