import { todayIso } from "@/lib/date";
import { HomeHero } from "./HomeHero";
import { PopularDestinations } from "./PopularDestinations";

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
        initialDepart=""
        initialReturn=""
        minDate={minDate}
      />
      <PopularDestinations />
    </div>
  );
}
