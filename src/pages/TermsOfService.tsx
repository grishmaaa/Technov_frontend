import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 container max-w-4xl pt-24 pb-16 px-4 md:px-6 mx-auto">
        <Card className="animate-fade-in">
          <CardHeader>
            <CardTitle className="text-3xl">Terms of Service</CardTitle>
            <p className="text-sm text-muted-foreground">Last Updated: January 25, 2026</p>
          </CardHeader>
          <CardContent className="prose prose-neutral dark:prose-invert max-w-none space-y-6">
            <section>
              <h2 className="text-xl font-semibold">1. Acceptance of Terms</h2>
              <p className="text-muted-foreground">
                By accessing or using the TechnovAI service ("Service"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree to all of these Terms, do not use the Service.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold">2. Description of Service</h2>
              <p className="text-muted-foreground">
                TechnovAI provides an AI-powered platform for generating video content from user-submitted text prompts. The Service is provided "as-is" without warranties of any kind.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold">3. User Content and Data Usage</h2>
              <p className="text-muted-foreground">
                You retain ownership of the text prompts and stories you submit to the Service ("User Content"). By using the Service, you grant TechnovAI a worldwide, non-exclusive, royalty-free license to use, reproduce, process, and display your User Content solely for the purpose of providing, maintaining, and improving the Service.
              </p>
              <p className="text-muted-foreground">
                Please be aware that your User Content may be used to train and improve our underlying AI models. This may include both the input prompts and the generated video outputs. If you do not agree to this potential use of your data, you should not use the Service.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold">4. Subscription and Payments</h2>
              <p className="text-muted-foreground">
                The Service is offered under various subscription plans. Fees are billed on a recurring basis as specified at the time of purchase. All payments are processed through our third-party payment provider, Razorpay.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold">5. Cancellation and Refunds</h2>
              <p className="text-muted-foreground">
                You may cancel your subscription at any time. However, <strong>we do not offer refunds or credits for partial subscription periods, unused credits, or mid-term cancellations.</strong> Upon cancellation, you will continue to have access to the Service until the end of your current billing period.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold">6. API Access</h2>
              <p className="text-muted-foreground">
                API access is provided under specific subscription tiers and is marked as "Coming Soon." The terms governing API use will be published upon its official release. Unauthorized use of any future API is strictly prohibited.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold">7. Limitation of Liability</h2>
              <p className="text-muted-foreground">
                To the fullest extent permitted by law, TechnovAI shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of profits or revenues, whether incurred directly or indirectly, or any loss of data, use, goodwill, or other intangible losses.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold">8. Changes to Terms</h2>
              <p className="text-muted-foreground">
                We reserve the right to modify these Terms at any time. We will notify users of any material changes by posting the new Terms on this page. Your continued use of the Service after such modifications constitutes your acceptance of the revised Terms.
              </p>
            </section>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
