import Image from '@/components/ui/Img';
import { Eye, Target } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { PageHeader } from '@/components/layout/PageHeader';
import { SectionIntro } from '@/components/sections/SectionIntro';
import { IconTile } from '@/components/ui/IconTile';
import { StatsBar } from '@/components/sections/StatsBar';
import { FounderBlock } from '@/components/sections/FounderBlock';
import { FounderMoments } from '@/components/sections/FounderMoments';
import { FounderInvite } from '@/components/sections/FounderInvite';
import { CompletedProjects } from '@/components/sections/CompletedProjects';
import { WhyChoose } from '@/components/sections/WhyChoose';
import { FamiliesGallery } from '@/components/sections/FamiliesGallery';
import { ProcessTimeline } from '@/components/sections/ProcessTimeline';
import { CtaBand } from '@/components/sections/CtaBand';
import { MEDIA } from '@/lib/media';
import { loadSettings, paragraphs } from '@/lib/site-data';
import { pageMeta } from '@/lib/seo/root-metadata';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbLd } from '@/lib/seo/structured-data';

export const revalidate = 60;

export const metadata = pageMeta(
  'About Us – Our Founder and Story',
  'Meet Karthikeyan K, founder of Vishthaw Promoters, and see the 33+ projects delivered for 2,500+ families since 2008.',
  '/about'
);

export default async function AboutPage() {
  const settings = await loadSettings();
  const story = paragraphs(settings.aboutText);
  const phones = settings.contact?.phones ?? [];
  const home = MEDIA.moments[3]; // the CNI award; the SIREF photo leads the page header

  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'About Us', path: '/about' }])} />
      <PageHeader
        breadcrumb="About Us"
        title={settings.aboutTitle || 'About Vishthaw Promoters'}
        description="Building trust and creating futures through legally clear, well-planned residential layouts since 2008."
        image={MEDIA.moments[0].src}
        imageSize={{ w: MEDIA.moments[0].w, h: MEDIA.moments[0].h }}
        imageAlt={MEDIA.moments[0].alt}
      />
      <StatsBar overlap={false} />

      {/* Story */}
      <section className="relative overflow-hidden bg-white py-20 md:py-28">
        <Container>
          <div className="grid items-center gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
            <div>
              <SectionIntro eyebrow="Our story" title="From one layout in 2008 to 33+ projects today" />
              <div className="mt-7 space-y-5">
                {story.map((t, i) => (
                  <p key={i} data-reveal="up" style={{ ['--d' as string]: `${i * 80}ms` }} className={i === 0 ? 't-lead text-charcoal-900' : 'leading-relaxed text-charcoal-700'}>
                    {t}
                  </p>
                ))}
              </div>
              <div className="mt-10 grid gap-4 sm:grid-cols-2">
                {[
                  { Icon: Eye, k: 'Our vision', v: 'To be the trusted real estate partner for better living and lasting value.' },
                  { Icon: Target, k: 'Our mission', v: 'Empowering better living and financial growth by creating communities that appreciate in value over time.' },
                ].map(({ Icon, k, v }, i) => (
                  <div key={k} data-reveal="up" style={{ ['--d' as string]: `${120 + i * 90}ms` }} className="rounded-[22px] border border-navy-900/10 bg-sand-100/60 p-6">
                    <IconTile>
                      <Icon size={21} strokeWidth={1.8} />
                    </IconTile>
                    <p className="mt-4 font-display text-xl font-semibold text-navy-900">{k}</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-charcoal-700">{v}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-[440px]">
              <div aria-hidden className="absolute -bottom-5 -left-5 right-8 top-8 rounded-[30px] bg-gradient-to-br from-gold-400 to-gold-600" />
              <figure data-reveal="scale" className="relative overflow-hidden rounded-[26px] border-[6px] border-white bg-white shadow-soft">
                <Image src={home.src} alt={home.alt} width={home.w} height={home.h} sizes="440px" className="h-auto w-full rounded-[20px]" />
              </figure>
              <div className="absolute -right-3 bottom-8 rounded-2xl bg-white px-5 py-4 shadow-soft">
                <span className="block font-display text-3xl font-semibold leading-none text-navy-900">2008</span>
                <span className="mt-1 block text-xs text-charcoal-500">Founded in Chennai</span>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <FounderBlock full />
      <FounderMoments />
      <FounderInvite />
      <CompletedProjects initial={20} />
      <WhyChoose phone={phones[0]} />
      <FamiliesGallery />
      <ProcessTimeline />
      <CtaBand phones={phones} />
    </>
  );
}
