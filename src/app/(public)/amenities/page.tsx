import Image from '@/components/ui/Img';
import { Building2, Lamp, Route, ShieldCheck, Trees, Zap } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { PageHeader } from '@/components/layout/PageHeader';
import { SectionIntro } from '@/components/sections/SectionIntro';
import { AmenitiesGrid } from '@/components/sections/AmenitiesGrid';
import { CtaBand } from '@/components/sections/CtaBand';
import { IconTile } from '@/components/ui/IconTile';
import { LayoutIllustration } from '@/components/graphics/LayoutIllustration';
import { MEDIA } from '@/lib/media';
import { loadAmenities, loadSettings } from '@/lib/site-data';
import { pageMeta } from '@/lib/seo/root-metadata';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbLd } from '@/lib/seo/structured-data';

export const revalidate = 60;

export const metadata = pageMeta(
  'Amenities – Roads, Lighting, Security, Park and More',
  'Black-top roads, street lights, electricity lines, 24×7 security, CCTV and a park at Vishthaw Green Paradise villa plots in Chengalpattu.',
  '/amenities'
);

const SPECS = [
  { Icon: Route, k: '23 – 40 ft', v: 'Black-top roads to every plot' },
  { Icon: Lamp, k: 'Every road', v: 'Street lights from the arch inwards' },
  { Icon: Zap, k: 'Laid', v: 'Electricity lines along the roads' },
  { Icon: ShieldCheck, k: '24 × 7', v: 'Security and CCTV at the entrance' },
  { Icon: Trees, k: 'Central', v: 'Park for children and elders' },
  { Icon: Building2, k: 'Gated', v: 'One arch, one watched entrance' },
];

export default async function AmenitiesPage() {
  const [amenities, settings] = await Promise.all([loadAmenities(), loadSettings()]);
  const photos = [MEDIA.site[3], MEDIA.site[0], MEDIA.site[4], MEDIA.site[5], MEDIA.site[2], MEDIA.site[6], MEDIA.site[1]];

  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Amenities', path: '/amenities' }])} />
      <PageHeader
        breadcrumb="Amenities"
        title="Infrastructure in place, not promised"
        description="Roads, lights, power, security and a park are laid before plots go on sale, so the only thing left to plan is your home."
        visual={<LayoutIllustration className="py-6" />}
      />

      {/* specs strip */}
      <section className="bg-white pb-6 pt-4">
        <Container>
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
            {SPECS.map(({ Icon, k, v }, i) => (
              <li key={v} data-reveal="up" style={{ ['--d' as string]: `${i * 60}ms` }} className="rounded-2xl border border-navy-900/10 bg-white p-4 text-center shadow-[0_12px_30px_-24px_rgba(13,40,68,0.6)]">
                <IconTile size="sm" className="mx-auto">
                  <Icon size={18} />
                </IconTile>
                <p className="mt-3 font-display text-lg font-semibold text-navy-900">{k}</p>
                <p className="mt-0.5 text-xs leading-snug text-charcoal-700">{v}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <AmenitiesGrid amenities={amenities} eyebrow="What every plot comes with" title="Amenities at Green Paradise" autoplay leaf />

      {/* real photos */}
      <section className="bg-white py-20 md:py-28">
        <Container>
          <SectionIntro center eyebrow="On the ground" title="Already built, not on paper" text="Photos from the site: laid black-top roads, plot marker stones and homes families have already built." />
          {/* justified rows: every photo keeps its own shape, rows line up */}
          <div className="mt-10 flex flex-wrap gap-2.5 [--row:92px] sm:mt-12 sm:gap-4 sm:[--row:200px]">
            {photos.map((p, i) => (
              <figure
                key={p.src}
                data-reveal="up"
                style={{ ['--d' as string]: `${(i % 3) * 80}ms`, flexGrow: p.w / p.h, flexBasis: `calc(${(p.w / p.h).toFixed(3)} * var(--row))` }}
                className="overflow-hidden rounded-xl bg-white shadow-[0_16px_36px_-26px_rgba(13,40,68,0.7)] ring-2 ring-white sm:rounded-2xl sm:ring-4"
              >
                <Image src={p.src} alt={p.alt} width={p.w} height={p.h} sizes="(min-width: 1024px) 40vw, (min-width: 640px) 60vw, 50vw" className="h-auto w-full" />
              </figure>
            ))}
          </div>
        </Container>
      </section>

      <CtaBand phones={settings.contact?.phones ?? []} title="See the infrastructure for yourself" />
    </>
  );
}
