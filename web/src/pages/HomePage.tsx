import { Hero } from "@/components/Hero";
import { PlatformStrip } from "@/components/PlatformStrip";
import { LoreTapestry } from "@/components/LoreTapestry";
import { ListenWatch } from "@/components/ListenWatch";
import { DiscordSection } from "@/components/DiscordSection";
import { PatreonSection } from "@/components/PatreonSection";

export function HomePage() {
  return (
    <>
      <Hero />
      <PlatformStrip />
      <LoreTapestry />
      <ListenWatch />
      <DiscordSection />
      <PatreonSection />
    </>
  );
}
