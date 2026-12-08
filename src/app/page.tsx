import Hero from "@/components/home/Hero";
import Statement from "@/components/home/Statement";
import Stack from "@/components/home/Stack";
import Principles from "@/components/home/Principles";
import Zoom from "@/components/home/Zoom";
import Cta from "@/components/home/Cta";
import HomeFooter from "@/components/home/HomeFooter";

export default function Home() {
  return (
    <main>
      <Hero />
      <Statement />
      <Stack />
      <Principles />
      <Zoom />
      <Cta />
      <HomeFooter />
    </main>
  );
}
