import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { Badge } from "@/components/ui/badge";

const changelogEntries = [
  {
    version: "1.0.0",
    date: "January 25, 2026",
    type: "major" as const,
    title: "Official Launch",
    changes: [
      "Launch of TechnovAI platform",
      "AI-powered video generation from text prompts",
      "Multi-scene storytelling with 5 cohesive scenes",
      "Character consistency across all shots",
      "Base, Pro, and Elite subscription tiers",
    ],
  },
];

const badgeVariants = {
  major: "bg-primary text-primary-foreground",
  minor: "bg-accent text-accent-foreground",
  patch: "bg-muted text-muted-foreground",
};

export default function Changelog() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container max-w-4xl py-16 px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Changelog</h1>
          <p className="text-muted-foreground mt-2">
            Stay up to date with the latest updates, improvements, and fixes to TechnovAI.
          </p>
        </div>

        <div className="space-y-6">
          {changelogEntries.map((entry, index) => (
            <Card key={index}>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <CardTitle className="text-xl">{entry.title}</CardTitle>
                  <Badge className={badgeVariants[entry.type]}>
                    v{entry.version}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{entry.date}</p>
              </CardHeader>
              <CardContent>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                  {entry.changes.map((change, changeIndex) => (
                    <li key={changeIndex}>{change}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
