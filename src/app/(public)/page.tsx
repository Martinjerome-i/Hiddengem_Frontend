import { IntroPreloader } from "@/components/public/IntroPreloader";
import { CustomCursor } from "@/components/public/CustomCursor";
import { Topbar } from "@/components/public/Topbar";
import { HeroSection } from "@/components/public/HeroSection";
import { MarqueeSection } from "@/components/public/MarqueeSection";
import { DefinitionSection } from "@/components/public/DefinitionSection";
import { BuildSection } from "@/components/public/BuildSection";
import { GallerySection } from "@/components/public/GallerySection";
import { MenuSection } from "@/components/public/MenuSection";
import { AmigosSection } from "@/components/public/AmigosSection";
import { HoursSection } from "@/components/public/HoursSection";
import { VisitSection } from "@/components/public/VisitSection";
import { FooterSection } from "@/components/public/FooterSection";
import { CheckoutDrawer } from "@/components/public/CheckoutDrawer";
import { PublicExperienceClient } from "@/components/public/PublicExperienceClient";

const EMG_TOPAS_DATA = {
  themeUrl: "/wp-content/themes/emg-topas",
  launch: "2026-01-01T11:00:00+05:30",
  hours: {
    "1": ["11:00", "22:00"],
    "2": ["11:00", "22:00"],
    "3": ["11:00", "22:00"],
    "4": ["11:00", "22:00"],
    "5": ["11:00", "22:30"],
    "6": ["11:00", "22:30"],
    "7": ["11:00", "22:30"],
  },
  tz: "Asia/Kolkata",
  no3d: false,
  logo: "/wp-content/themes/emg-topas/assets/img/logo/seul-creme.svg",
};

export default function PublicHomePage() {
  return (
    <>
      <a className="skip" href="#contenu">
        Skip to content
      </a>
      <IntroPreloader />
      <CustomCursor />
      <Topbar />
      <main id="contenu">
        <HeroSection />
        <MarqueeSection />
        <DefinitionSection />
        <BuildSection />
        <GallerySection />
        <MenuSection />
        <AmigosSection />
        <HoursSection />
        <VisitSection />
      </main>
      <FooterSection />
      <CheckoutDrawer />
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(EMG_TOPAS_DATA) }}
        id="emg-topas-data"
        type="application/json"
      />
      <PublicExperienceClient />
    </>
  );
}
