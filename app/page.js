import { FeaturedCases } from "@/components/home/featured-cases";
import { FinalCta } from "@/components/home/final-cta";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { ScrollProgress } from "@/components/home/scroll-progress";
import { listCaseSummaries } from "@/lib/cases-db";
import { ORIGINAL_CASE_ID_SET } from "@/lib/progression";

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
  const originalThree = cases.filter((caseItem) =>
    ORIGINAL_CASE_ID_SET.has(Number(caseItem.id))
  );
  const featuredCases = (
    originalThree.length > 0 ? originalThree : cases
  ).slice(0, 3);

  return (
    <main className="flex-1">
      <ScrollProgress />
      <Hero
        featuredCase={featuredCases[0] ?? cases[0] ?? null}
        caseCount={cases.length}
      />
      <FeaturedCases cases={featuredCases} />
      <HowItWorks />
      <FinalCta />
    </main>
  );
}
