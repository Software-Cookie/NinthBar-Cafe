import Providers from "@/components/ui/Providers";
import { ShotGauge } from "@/components/ui/Motion";
import Nav from "@/components/sections/Nav";
import Story from "@/components/sections/Story";
import MenuSection from "@/components/sections/MenuSection";
import Signature from "@/components/sections/Signature";
import About from "@/components/sections/About";
import Gallery from "@/components/sections/Gallery";
import Visit from "@/components/sections/Visit";
import Overlays from "@/components/sections/Overlays";

export default function Home() {
  return (
    <Providers>
      <Nav />
      <ShotGauge />
      <main>
        <Story />
        <MenuSection />
        <Signature />
        <About />
        <Gallery />
        <Visit />
      </main>
      <Overlays />
    </Providers>
  );
}
