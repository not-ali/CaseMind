import { Features } from "@/components/home/features";
import { FeaturedCases } from "@/components/home/featured-cases";
import { FinalCta } from "@/components/home/final-cta";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { listCaseSummaries } from "@/lib/cases-db";

async function loadFeaturedCases() {
  try {
    return await listCaseSummaries();
  } catch (error) {
    console.error("Could not load cases for the homepage:", error);
    return [];
  }
}

export default async function Home() {
  const cases = await loadFeaturedCases();

  return (
    <main className="flex-1">
      <Hero featuredCase={cases[0] ?? null} caseCount={cases.length} />
      <FeaturedCases cases={cases.slice(0, 3)} />
      <HowItWorks />
      <Features />
      <FinalCta />
    </main>
  );
}
