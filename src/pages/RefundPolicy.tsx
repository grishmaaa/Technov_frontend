import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";

export default function RefundPolicy() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 container max-w-4xl pt-24 pb-16 px-4 md:px-6 mx-auto">
        <Card className="animate-fade-in">
          <CardHeader>
            <CardTitle className="text-3xl">Refund Policy</CardTitle>
            <p className="text-sm text-muted-foreground">Last Updated: January 25, 2026</p>
          </CardHeader>
          <CardContent className="prose prose-neutral dark:prose-invert max-w-none space-y-6">
            <section>
              <h2 className="text-xl font-semibold">Our Policy</h2>
              <p className="text-muted-foreground">
                Due to the high computational costs associated with AI video generation, <strong>we do not offer refunds for any subscription fees, credit packs, or services rendered.</strong> All purchases are final and non-refundable.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold">No Refunds for Unused Time or Credits</h2>
              <p className="text-muted-foreground">
                If you choose to cancel your subscription, you will not be refunded for any unused portion of your subscription term or any remaining credits in your account.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold">Exceptional Circumstances</h2>
              <p className="text-muted-foreground">
                In the rare event of a verifiable technical failure on our platform that prevents you from using the service for an extended period, please contact our support team. We may, at our sole discretion, offer service credits as compensation. No monetary refunds will be issued.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold">Subscription Cancellation</h2>
              <p className="text-muted-foreground">
                You may cancel your subscription at any time through your account settings. Upon cancellation, you will retain access to your subscription benefits until the end of your current billing period. After that, your account will revert to the free tier.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold">Failed Payments</h2>
              <p className="text-muted-foreground">
                If a payment fails, we may attempt to charge your payment method again. If payment continues to fail, your subscription may be suspended or cancelled. Any credits or benefits associated with the failed payment period will not be provided.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold">Contact Us</h2>
              <p className="text-muted-foreground">
                If you have any questions about our refund policy or believe you have a valid reason for an exception, please contact our support team at support@technov.ai. We review all inquiries on a case-by-case basis.
              </p>
            </section>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
