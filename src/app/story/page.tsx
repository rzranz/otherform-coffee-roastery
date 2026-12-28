import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";
import { BrandStory } from "@/components/BrandStory";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Our Story | Other Form Coffee Roastery",
  description:
    "Discover the roasting philosophy, small-batch craft, and sourcing principles behind Other Form Coffee Roastery.",
};

export default function StoryPage() {
  return (
    <SiteShell darkNavbar>
      <div className="pt-14">
        <BrandStory />
      </div>

      <section className="bg-[#EFE5D8] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <Reveal>
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="font-display text-lg italic text-[#946832]">
                  Roasting Philosophy
                </p>
                <h2 className="font-display mt-2 text-3xl text-[#231A14] sm:text-4xl">
                  Two tables, one standard of clarity.
                </h2>
              </div>
              <div className="space-y-4 text-sm leading-relaxed text-[#5C4A3D] sm:text-base lg:col-span-7">
                <p>
                  Whether a coffee enters our dark-walnut Reserve table or our everyday Regular
                  line, we cup every sample roast across three resting intervals before releasing a
                  batch.
                </p>
                <p>
                  Our botanical infused series uses real fruit and spice co-ferments rather than
                  artificial syrups, keeping the natural sweetness and structure of the coffee bean
                  at the center of every pour.
                </p>
                <div className="flex flex-wrap gap-4 pt-4">
                  <Link
                    href="/reserve"
                    className="inline-flex min-h-11 items-center justify-center bg-[#1C1510] px-6 py-2.5 text-sm font-semibold text-[#F3EAE0] transition-colors hover:bg-[#946832]"
                  >
                    Explore The Reserve
                  </Link>
                  <Link
                    href="/catalogue"
                    className="inline-flex min-h-11 items-center justify-center border border-[#231A14]/25 px-6 py-2.5 text-sm font-medium text-[#231A14] transition-colors hover:border-[#231A14]"
                  >
                    Browse Catalogue
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </SiteShell>
  );
}
