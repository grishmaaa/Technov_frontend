import { useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

export function useGoogleAuthRedirect() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const accessToken = searchParams.get('accessToken');
    const refreshToken = searchParams.get('refreshToken');
    const error = searchParams.get('error');

    if (error) {
      toast({
        variant: "destructive",
        title: "Authentication failed",
        description: error || "Google login failed. Please try again.",
      });
      // Clean URL
      window.history.replaceState({}, document.title, window.location.pathname);
      return;
    }

    if (accessToken && refreshToken) {
      // Store tokens
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);

      toast({
        title: "Welcome!",
        description: "You've been logged in successfully.",
      });

      // Clean URL by removing tokens
      window.history.replaceState({}, document.title, window.location.pathname);
      
      // Navigate to dashboard if not already there
      if (!window.location.pathname.startsWith('/dashboard')) {
        navigate('/dashboard');
      }
    }
  }, [searchParams, navigate, toast]);
}
