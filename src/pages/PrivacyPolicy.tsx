import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 container max-w-4xl pt-24 pb-16 px-4 md:px-6 mx-auto">
        <Card className="animate-fade-in">
          <CardHeader>
            <CardTitle className="text-3xl">Privacy Policy</CardTitle>
            <p className="text-sm text-muted-foreground">Last Updated: January 25, 2026</p>
          </CardHeader>
          <CardContent className="prose prose-neutral dark:prose-invert max-w-none space-y-6">
            <section>
              <h2 className="text-xl font-semibold">1. Information We Collect</h2>
              <p className="text-muted-foreground">
                We collect information you provide directly to us, such as your email address when you sign up, and the text prompts you submit for video generation.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold">2. Use of Information</h2>
              <p className="text-muted-foreground">
                We use the information we collect to operate, maintain, and improve our services. As stated in our Terms of Service, <strong>your content (prompts and generated videos) may be used to train and refine our AI models.</strong> This is an essential part of improving the quality and capabilities of the TechnovAI platform.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold">3. Data Sharing</h2>
              <p className="text-muted-foreground">
                We do not sell your personal information. We may share your information with third-party service providers who need access to your information to perform services on our behalf, such as our payment processor (Razorpay) and the underlying AI model providers (Google Cloud, OpenAI).
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold">4. Data Security</h2>
              <p className="text-muted-foreground">
                We implement appropriate technical and organizational measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. However, no method of transmission over the Internet or electronic storage is 100% secure.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold">5. Data Retention</h2>
              <p className="text-muted-foreground">
                We retain your personal information for as long as your account is active or as needed to provide you services. We may also retain and use your information as necessary to comply with legal obligations, resolve disputes, and enforce our agreements.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold">6. Your Rights</h2>
              <p className="text-muted-foreground">
                Depending on your location, you may have certain rights regarding your personal information, including the right to access, correct, or delete your data. To exercise these rights, please contact us at support@technov.ai.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold">7. Cookies and Tracking</h2>
              <p className="text-muted-foreground">
                We use cookies and similar tracking technologies to track activity on our Service and hold certain information. You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold">8. Changes to This Policy</h2>
              <p className="text-muted-foreground">
                We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Last Updated" date.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold">9. Contact Us</h2>
              <p className="text-muted-foreground">
                If you have any questions about this Privacy Policy, please contact us at support@technov.ai.
              </p>
            </section>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
