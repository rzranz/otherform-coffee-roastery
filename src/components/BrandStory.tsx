import React from "react";

export function BrandStory() {
  return (
    <section
      id="story"
      className="border-b border-[#231A14]/10 bg-[#F6EFE6] pt-24 pb-20 sm:pt-28 sm:pb-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <p className="font-display text-lg italic text-[#946832]">
              About Other Form
            </p>
            <h2 className="font-display mt-2 text-4xl leading-[1.12] font-normal text-[#231A14] sm:text-5xl">
              Every green seed holds another form waiting in the roast.
            </h2>
            <div className="mt-6 space-y-4 text-base leading-relaxed text-[#5C4A3D]">
              <p>
                Other Form began with a quiet conviction: roasting is not about forcing a uniform
                signature onto every bean, but listening closely to origin, elevation, and
                fermentation until the coffee speaks clearly in the cup.
              </p>
              <p>
                We divide our roastery table into two intentional chapters. Our{" "}
                <strong className="font-semibold text-[#231A14]">Premium Reserve</strong> gathers
                micro-lot specialty harvests and delicate co-fermented infusions roasted in tiny
                batches for slow, contemplative filter brews. Alongside it, our{" "}
                <strong className="font-semibold text-[#231A14]">Regular Collection</strong> brings
                honest Indonesian and global single origins, plus aromatic infused beans crafted for
                daily ritual.
              </p>
            </div>

            <dl className="mt-10 grid grid-cols-1 gap-6 border-t border-[#231A14]/12 pt-8 sm:grid-cols-3">
              <div>
                <dt className="text-xs font-semibold tracking-[0.14em] text-[#946832] uppercase">
                  Roast Cadence
                </dt>
                <dd className="font-display mt-1.5 text-2xl text-[#231A14]">Small Batch</dd>
                <p className="mt-1 text-xs leading-relaxed text-[#5C4A3D]">
                  Roasted to order for peak aromatic freshness.
                </p>
              </div>
              <div>
                <dt className="text-xs font-semibold tracking-[0.14em] text-[#946832] uppercase">
                  Sourcing
                </dt>
                <dd className="font-display mt-1.5 text-2xl text-[#231A14]">Traceable Lots</dd>
                <p className="mt-1 text-xs leading-relaxed text-[#5C4A3D]">
                  From Indonesian highlands to Panama &amp; Ethiopia.
                </p>
              </div>
              <div>
                <dt className="text-xs font-semibold tracking-[0.14em] text-[#946832] uppercase">
                  Infused Craft
                </dt>
                <dd className="font-display mt-1.5 text-2xl text-[#231A14]">Natural Botanicals</dd>
                <p className="mt-1 text-xs leading-relaxed text-[#5C4A3D]">
                  Fruit &amp; spice co-ferments balanced with terroir.
                </p>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-6">
            <div className="relative">
              <div className="overflow-hidden bg-[#EFE5D8]">
                <img
                  src="/images/roast-craft.jpg"
                  alt="Freshly roasted specialty coffee beans cooling in a cast-iron drum roaster tray"
                  width={1200}
                  height={900}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[#231A14]/15 pt-3 text-xs text-[#5C4A3D]">
                <span>Drum-roasted in small profiles</span>
                <span className="font-medium text-[#231A14]">Other Form Roastery</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
