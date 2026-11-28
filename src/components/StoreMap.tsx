import { CONTACT } from "@/lib/site";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

// Google Maps embed on the contact page. Loads lazily (below the fold) and stays muted until hovered.
export function StoreMap() {
  return (
    <section aria-labelledby="store-map-heading" className="pb-section px-6 md:px-12">
      <div className="max-w-site mx-auto">
        <Reveal>
          <SectionHeading
            eyebrow="Our home"
            title={
              <span id="store-map-heading">
                Where we&apos;re <em>based</em>
              </span>
            }
            description={CONTACT.location}
          />
        </Reveal>

        <Reveal delay={150} className="mt-14 md:mt-20">
          {/* Square on phones: a taller map fills the screen and is hard to scroll past */}
          <div className="relative aspect-square sm:aspect-video border border-border bg-card overflow-hidden">
            <iframe
              src={CONTACT.mapEmbed}
              title="Mohak The Vibe on Google Maps"
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              // Muted colours only where there is a mouse; touch screens have no hover to bring the colour back
              className="absolute inset-0 h-full w-full can-hover:grayscale-[60%] hover:grayscale-0 transition-[filter] duration-500"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
