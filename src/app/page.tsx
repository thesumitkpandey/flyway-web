import { HomeHero } from "@/components/home/HomeHero";
import { PopularDestinations } from "@/components/home/PopularDestinations";
import { isoAfter, todayIso } from "@/lib/date";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const params = await searchParams;
  const minDate = todayIso();

  return (
    <div className="bg-paper">
      <HomeHero
        initialFrom={params.from}
        initialTo={params.to}
        initialDepart={isoAfter(minDate, 1)}
        initialReturn={isoAfter(minDate, 5)}
        minDate={minDate}
      />
      <PopularDestinations />
    </div>
  );
}
