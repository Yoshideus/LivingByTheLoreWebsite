import { Hero } from "@/components/Hero";
import { PlatformStrip } from "@/components/PlatformStrip";
import { LoreTapestry } from "@/components/LoreTapestry";
import { ListenWatch } from "@/components/ListenWatch";
import { StatsSection } from "@/components/StatsSection";
import { DiscordSection } from "@/components/DiscordSection";
import { SuggestTopicSection } from "@/components/SuggestTopicSection";
import { PatreonSection } from "@/components/PatreonSection";
import { MerchSection } from "@/components/MerchSection";

export function HomePage() {
  return (
    <>
      <Hero />
      <PlatformStrip />
      <LoreTapestry />
      <ListenWatch />
      <StatsSection />
      <DiscordSection />
      <SuggestTopicSection />
      <PatreonSection />
      <MerchSection />
    </>
  );
}
