import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { BrewGuide } from "@/components/BrewGuide";

export const metadata: Metadata = {
  title: "Brew Guide | Other Form Coffee Roastery",
  description:
    "Interactive coffee brew ratio calculator for V60 pour over, Japanese iced filter, espresso, and French press.",
};

export default function BrewGuidePage() {
  return (
    <SiteShell darkNavbar>
      <div className="pt-14">
        <BrewGuide />
      </div>
    </SiteShell>
  );
}
