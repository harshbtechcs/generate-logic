import { Hero } from "@/components/home/Hero";
import { ToolShowcase, type ShowcaseCounts } from "@/components/home/showcase/ToolShowcase";
import { BigMarquee } from "@/components/home/showcase/BigMarquee";
import { TheRoadmap } from "@/components/home/showcase/TheRoadmap";
import { questionsForTool } from "@/lib/quiz/bank";
import { Technologies } from "@/components/home/Technologies";
import { RoadmapPreview } from "@/components/home/RoadmapPreview";
import { PlaylistsSection } from "@/components/home/PlaylistsSection";
import { WhySection } from "@/components/home/WhySection";
import { ComingSoon } from "@/components/home/ComingSoon";
import { CtaBanner } from "@/components/home/CtaBanner";
import { PracticeSection } from "@/components/home/PracticeSection";
import { getChannelPlaylists } from "@/lib/youtube";
import { getLeaderboard } from "@/lib/leaderboard";
import { dailyQuestion } from "@/lib/daily";
import { istDayKey } from "@/lib/ist";
import { techBySlug } from "@/lib/data";
import type { Metadata } from "next";
import { site } from "@/lib/site";

// Homepage: brand name first, so a search for "Generate Logic" matches clearly.
export const metadata: Metadata = {
  title: { absolute: "Generate Logic — Learn Cloud & DevOps (Docker, Kubernetes, Terraform, AWS)" },
  description:
    "Generate Logic by Harsh Yadav: free Cloud & DevOps learning — Docker, Kubernetes, Terraform, Ansible, Jenkins, AWS, Azure and GCP — with YouTube playlists, quizzes, a daily challenge and a browser terminal.",
  alternates: { canonical: "/" },
};

/** Tells Google the site's name and that the YouTube channel belongs to it. */
const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Generate Logic",
    alternateName: ["GenerateLogic", "generatelogic.in", "Generate Logic DevOps"],
    url: site.url,
  },
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Generate Logic",
    url: site.url,
    logo: `${site.url.replace(/\/$/, "")}/logo-full.png`,
    email: site.email,
    founder: { "@type": "Person", name: "Harsh Yadav" },
    sameAs: [site.youtube],
    description: "Cloud and DevOps learning platform and YouTube channel by Harsh Yadav.",
  },
];

// Rebuilt at most every 15 minutes (new playlists, today's question, weekly top 3).
export const revalidate = 900;

async function practiceData() {
  try {
    const q = dailyQuestion(istDayKey());
    const { top } = await getLeaderboard("week", null, 3);
    return { daily: { question: q.question, tool: techBySlug[q.tool]?.name ?? q.tool, level: q.level }, top };
  } catch {
    // Never let the teaser break the homepage.
    return { daily: null, top: [] };
  }
}

const SHOWCASE_COUNTS: ShowcaseCounts = Object.fromEntries(
  ["docker", "kubernetes", "terraform", "aws", "linux", "git"].map((slug) => [slug, { questions: questionsForTool(slug).length }]),
);

export default async function HomePage() {
  const [playlists, practice] = await Promise.all([getChannelPlaylists(), practiceData()]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero />
      <ToolShowcase counts={SHOWCASE_COUNTS} />
      <Technologies />
      <BigMarquee />
      <TheRoadmap />
      <RoadmapPreview />
      <PlaylistsSection playlists={playlists} />
      <PracticeSection daily={practice.daily} top={practice.top} />
      <WhySection />
      <ComingSoon />
      <CtaBanner />
    </>
  );
}
