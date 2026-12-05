import { Briefcase, Clock, GraduationCap, HeartPulse, Navigation, School } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { SectionIntro } from '@/components/sections/SectionIntro';
import { RouteMap } from '@/components/graphics/RouteMap';
import { GREEN_PARADISE_CONNECTIONS, GREEN_PARADISE_MAPS_URL, GREEN_PARADISE_NEARBY } from '@/lib/company';

const ICON = { hospital: HeartPulse, school: School, college: GraduationCap, work: Briefcase } as const;

/** LOCATION - the illustrated GST Road map beside the brochure's drive times. */
export function LocationSection({ compact }: { compact?: boolean }) {
  return (
    <section id="location" className="relative overflow-hidden bg-white py-20 md:py-28">
      <div aria-hidden className="bg-blueprint absolute inset-0 [mask-image:radial-gradient(70%_60%_at_70%_40%,#000,transparent)]" />
      <Container className="relative">
        <div className="grid items-start gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div data-reveal="scale" className="mx-auto w-full max-w-[460px] lg:sticky lg:top-28">
            <RouteMap />
          </div>
          <div>
            <SectionIntro
              eyebrow="Location advantages"
              title="Right on the growth corridor of GST Road"
              text="Green Paradise sits in Thimmavaram, just off the Chennai–Trichy highway near the Paranur toll gate. Hospitals, schools and the region's biggest employers are a short drive away."
            />
            <div className="mt-9 grid gap-4 sm:grid-cols-2">
              {GREEN_PARADISE_NEARBY.map((g, gi) => {
                const Icon = ICON[g.icon];
                const items = compact ? g.items.slice(0, 3) : g.items;
                return (
                  <div key={g.group} data-reveal="up" style={{ ['--d' as string]: `${gi * 80}ms` }} className="rounded-[20px] border border-navy-900/10 bg-white p-5 shadow-[0_14px_30px_-24px_rgba(13,40,68,0.5)]">
                    <p className="flex items-center gap-2.5 font-display text-lg font-semibold text-navy-900">
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-navy-900 text-gold-400">
                        <Icon size={17} />
                      </span>
                      {g.group}
                    </p>
                    <ul className="mt-3.5 space-y-2.5">
                      {items.map((it) => (
                        <li key={it.name} className="flex items-start justify-between gap-3 text-sm">
                          <span className="leading-snug text-charcoal-700">{it.name}</span>
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-gold-500/15 px-2.5 py-0.5 text-xs font-semibold text-navy-900">
                            <Clock size={11} /> {it.min} min
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
            <div data-reveal="up" className="mt-6 rounded-[20px] bg-sand-100 p-5">
              <p className="text-sm font-semibold text-navy-900">Easy connections from the site</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {GREEN_PARADISE_CONNECTIONS.map((c) => (
                  <li key={c} className="rounded-full bg-white px-3.5 py-1.5 text-xs font-medium text-navy-900 ring-1 ring-navy-900/10">
                    {c}
                  </li>
                ))}
              </ul>
            </div>
            <div data-reveal="up" className="mt-8">
              <Button href={GREEN_PARADISE_MAPS_URL} external>
                <Navigation size={17} /> Open in Google Maps
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
