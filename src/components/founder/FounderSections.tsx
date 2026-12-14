import Image from '@/components/ui/Img';
import { ArrowRight, ArrowUpRight, CalendarCheck, Download, Eye, Handshake, Instagram, LayoutTemplate, Play, Quote, Users } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { Button } from '@/components/ui/Button';
import { IconTile } from '@/components/ui/IconTile';
import { ReelButton } from '@/components/founder/ReelPlayer';
import {
  FOUNDER,
  FOUNDER_GUIDE_URL,
  FOUNDER_HANDLE,
  FOUNDER_INSIGHT,
  FOUNDER_INSTAGRAM,
  FOUNDER_JOURNEY,
  FOUNDER_MESSAGE_REEL,
  FOUNDER_MOMENTS,
  FOUNDER_PRINCIPLES,
  FOUNDER_REELS,
  FOUNDER_STATS,
  FOUNDER_STORY,
  instagramPostUrl,
} from '@/lib/founder';
import { cn } from '@/lib/utils/cn';
import { StarScatter } from '@/components/brand/StarScatter';

const STAT_ICONS = { years: Handshake, layouts: LayoutTemplate, families: Users } as const;
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'];

/** Short gold-and-navy rule used under every page title on the site. */
function Rule({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn('flex items-center gap-1.5', className)}>
      <span className="h-1 w-14 rounded-full bg-gold-500" />
      <span className="h-1 w-3 rounded-full bg-navy-900" />
    </span>
  );
}

function SectionTitle({ eyebrow, title, text, center, onDark }: { eyebrow: string; title: React.ReactNode; text?: string; center?: boolean; onDark?: boolean }) {
  return (
    <div className={cn('max-w-2xl', center && 'mx-auto text-center')}>
      <Eyebrow center={center} onDark={onDark}>{eyebrow}</Eyebrow>
      <h2 data-reveal="up" className={cn('h-section mt-5', onDark ? 'text-white' : 'text-navy-900')}>
        {title}
      </h2>
      {text && (
        <p data-reveal="up" className={cn('t-lead mt-5', onDark ? 'text-white/75' : 'text-charcoal-700')}>
          {text}
        </p>
      )}
    </div>
  );
}

/* ================================ HERO ================================ */
export function FounderHero() {
  const p = FOUNDER.portrait;
  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-b from-sand-100 to-white pb-12 pt-[88px] md:pb-20 lg:pt-[118px]">
      <div aria-hidden className="absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full border-[30px] border-navy-900/[0.04]" />
      <Container className="relative">
        <div className="grid items-center gap-6 pt-4 sm:gap-10 sm:pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:pt-16">
          <div className="hero-rise max-w-[600px] pb-4 lg:pb-16">
            <Eyebrow>Founder &amp; Managing Director</Eyebrow>
            <h1 className="mt-4 font-display text-[clamp(2.6rem,1.45rem+4.3vw,5.1rem)] sm:mt-6 font-medium leading-[1.04] tracking-[-0.012em] text-navy-900">
              <span className="block">{FOUNDER.name}</span>
              <span className="mt-1 block font-serif italic text-gold-600">Building a legacy.</span>
            </h1>
            <Rule className="mt-6 sm:mt-7" />
            <p className="t-lead mt-5 text-charcoal-700 sm:mt-6">{FOUNDER.intro}</p>
            <div className="mt-7 grid grid-cols-2 gap-3 sm:mt-9 sm:flex sm:flex-wrap sm:items-center">
              <ReelButton
                code={FOUNDER_MESSAGE_REEL.code}
                title={FOUNDER_MESSAGE_REEL.title}
                ariaLabel="Watch his story"
                className="group inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-3 py-3.5 text-[15px] font-semibold text-white shadow-[0_10px_24px_-12px_rgba(16,108,182,0.8)] transition-all hover:-translate-y-0.5 hover:bg-brand-700 sm:gap-2.5 sm:px-6"
              >
                <Play size={15} fill="currentColor" /> Watch his story
              </ReelButton>
              <a
                href={FOUNDER_INSTAGRAM}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg border-2 border-navy-900/15 bg-white px-3 py-3 text-[15px] font-semibold text-navy-900 transition-colors hover:border-brand-600 hover:text-brand-600 sm:gap-2.5 sm:px-6"
              >
                <Instagram size={17} /> <span className="sm:hidden">Instagram</span>
                <span className="hidden sm:inline">Follow on Instagram</span>
              </a>
            </div>
            <p className="mt-5 text-sm text-charcoal-500">
              @{FOUNDER_HANDLE} · {FOUNDER.followers} followers
            </p>
          </div>

          {/* portrait */}
          <figure className="hero-in relative order-first mx-auto w-full max-w-[330px] self-end sm:max-w-[460px] lg:order-none lg:mr-0 lg:max-w-[540px]" style={{ animationDelay: 'calc(var(--splash-delay) + 0.1s)' }}>
            <span aria-hidden className="absolute bottom-0 left-1/2 aspect-square w-[92%] -translate-x-1/2 rounded-t-full bg-gradient-to-b from-ivory-200 to-sand-200" />
            <span aria-hidden className="absolute bottom-0 left-1/2 aspect-square w-[92%] -translate-x-1/2 rounded-t-full border-2 border-b-0 border-gold-500/60 [transform:translate(-50%,-14px)]" />
            <span aria-hidden className="bg-dots-gold absolute left-0 top-10 hidden h-20 w-20 rounded-lg sm:block" />
            <Image src={p.src} alt={FOUNDER.portraitAlt} width={p.w} height={p.h} priority sizes="(min-width: 1024px) 540px, 92vw" className="relative h-auto w-full" />
            <figcaption className="absolute -right-2 bottom-3 rounded-2xl bg-white/95 px-4 py-2.5 shadow-soft ring-1 ring-navy-900/10 backdrop-blur sm:bottom-6 sm:right-2 sm:px-5 sm:py-3.5">
              <span className="block font-display text-lg font-semibold leading-tight text-navy-900 sm:text-xl">{FOUNDER.name}</span>
              <span className="mt-0.5 block text-[11.5px] text-charcoal-500 sm:text-xs">
                {FOUNDER.role}, {FOUNDER.company}
              </span>
            </figcaption>
          </figure>
        </div>

        <dl className="relative mt-8 grid grid-cols-3 gap-px overflow-hidden rounded-[20px] bg-sand-200 shadow-[0_30px_60px_-30px_rgba(13,40,68,0.35)] ring-1 ring-navy-900/10 sm:mt-0 sm:rounded-[24px]">
          {FOUNDER_STATS.map((s, i) => {
            const Icon = STAT_ICONS[s.icon];
            return (
              <div key={s.label} data-reveal="up" style={{ ['--d' as string]: `${i * 80}ms` }} className="flex items-center gap-4 bg-white px-3 py-4 sm:p-7">
                <IconTile size="md" className="hidden sm:inline-grid">
                  <Icon aria-hidden size={22} strokeWidth={1.8} />
                </IconTile>
                <div>
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="font-display text-[26px] font-semibold leading-none text-navy-900 sm:text-4xl">
                    {s.value.replace(/\+$/, '')}
                    {s.value.endsWith('+') && <span className="text-gold-500">+</span>}
                  </dd>
                  <dd className="mt-1.5 text-[12px] leading-snug text-charcoal-700 sm:text-sm">{s.label}</dd>
                </div>
              </div>
            );
          })}
        </dl>
      </Container>
    </section>
  );
}

/* =============================== STORY ================================ */
export function FounderStory() {
  return (
    <section className="bg-white py-20 md:py-28">
      <Container>
        <SectionTitle center eyebrow="The man behind Vishthaw" title="Doing things the right way, since 2008" />
        <div className="mt-14 grid items-start gap-12 lg:mt-16 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
          <figure data-reveal="up" className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-navy-900 via-navy-950 to-navy-950 p-8 text-white shadow-[0_40px_80px_-40px_rgba(13,40,68,0.8)] sm:p-10">
            <span aria-hidden className="absolute -bottom-24 -right-16 h-56 w-56 rounded-full bg-gold-500/20 blur-3xl" />
            <StarScatter tone="light" seed={31} spacing={100} className="absolute inset-0" />
            <Quote aria-hidden size={40} strokeWidth={1.3} className="relative text-gold-400" />
            <blockquote className="relative mt-5 font-serif text-[clamp(1.6rem,1.2rem+1.3vw,2.3rem)] font-medium italic leading-[1.28] text-gold-400">
              {FOUNDER.quote}
            </blockquote>
            <figcaption className="relative mt-8 flex items-center gap-4">
              <span aria-hidden className="h-px w-10 bg-gold-500" />
              <span>
                <span className="block font-display text-xl font-semibold text-white">{FOUNDER.name}</span>
                <span className="text-sm text-white/60">{FOUNDER.role}</span>
              </span>
            </figcaption>
          </figure>

          <div>
            <div className="space-y-5 text-[16.5px] leading-[1.8] text-charcoal-700">
              {FOUNDER_STORY.map((t, i) => (
                <p key={i} data-reveal="up" style={{ ['--d' as string]: `${i * 90}ms` }}>
                  {t}
                </p>
              ))}
            </div>
            <ul data-reveal="up" className="mt-8 flex flex-wrap gap-2">
              {FOUNDER.values.map((v) => (
                <li key={v} className="inline-flex items-center gap-2 rounded-lg bg-white px-3.5 py-2 text-sm font-semibold text-navy-900 ring-1 ring-navy-900/10">
                  <span aria-hidden className="h-2 w-2 rounded-full bg-gold-500" />
                  {v}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ============================== JOURNEY =============================== */
export function FounderJourney() {
  return (
    <section className="bg-ivory-100 py-20 md:py-28">
      <Container className="grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionTitle
            eyebrow="The journey"
            title={
              <>
                From one layout <span className="font-serif italic text-gold-600">to 33+ projects</span>
              </>
            }
            text="Eighteen years, 33+ projects and over 2,500 families, built one honest conversation at a time."
          />
          <figure data-reveal="up" className="relative mt-8 max-w-[340px] sm:max-w-[400px] lg:mt-10">
            <div aria-hidden className="absolute -bottom-4 -right-4 left-8 top-8 rounded-[24px] bg-gradient-to-br from-navy-900 to-navy-950" />
            <div aria-hidden className="bg-dots-gold absolute -left-4 -top-4 h-20 w-20 rounded-lg" />
            <div className="relative overflow-hidden rounded-[22px] border-[5px] border-white bg-white shadow-soft">
              <Image src="/img/founder/stage-speech.webp" alt="S K Karthikeyan speaking at a real estate conference" width={1066} height={1600} sizes="(min-width: 640px) 400px, 340px" className="h-[300px] w-full rounded-[17px] object-cover object-[50%_25%] sm:h-[420px]" />
            </div>
          </figure>
        </div>

        <ol className="relative">
          <span aria-hidden className="absolute bottom-6 left-[8px] top-3 w-px bg-navy-900/15" />
          {FOUNDER_JOURNEY.map((step, i) => (
            <li key={step.title} data-reveal="up" style={{ ['--d' as string]: `${(i % 3) * 70}ms` }} className="relative pb-10 pl-12 last:pb-0">
              <span aria-hidden className="absolute left-0 top-[12px] grid h-[17px] w-[17px] place-items-center rounded-full border border-gold-500 bg-white">
                <span className="h-[7px] w-[7px] rounded-full bg-gold-500" />
              </span>
              <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-gold-700">{step.year}</p>
              <h3 className="mt-2 font-display text-[26px] font-semibold leading-snug text-navy-900">{step.title}</h3>
              <p className="mt-2 max-w-xl text-[15.5px] leading-relaxed text-charcoal-700">{step.text}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

/* ============================== INSIGHTS ============================== */
export function FounderInsights() {
  return (
    <section id="insights" className="scroll-mt-20 bg-white py-20 md:py-28">
      <Container>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionTitle
            eyebrow="Real estate insights"
            title={
              <>
                Land, explained <span className="font-serif italic text-gold-600">in plain words</span>
              </>
            }
            text="On Instagram he answers the questions buyers really ask: how land is measured, where Chennai is growing and when to buy."
          />
          <a
            href={FOUNDER_INSTAGRAM}
            target="_blank"
            rel="noopener noreferrer"
            data-reveal="up"
            className="inline-flex shrink-0 items-center gap-2.5 self-start rounded-lg border-2 border-navy-900/15 bg-white px-5 py-2.5 text-[15px] font-semibold text-navy-900 transition-colors hover:border-brand-600 hover:text-brand-600 lg:self-auto"
          >
            <Instagram size={17} /> @{FOUNDER_HANDLE}
            <ArrowUpRight size={15} className="opacity-60" />
          </a>
        </div>

        <div className="mt-12 grid gap-6 lg:mt-14 lg:grid-cols-4">
          <div className="-mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-2 [scrollbar-width:none] md:-mx-8 md:px-8 lg:col-span-3 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden">
            {FOUNDER_REELS.map((r, i) => (
              <div key={r.code} className="w-[72%] shrink-0 snap-start sm:w-[44%] lg:w-auto">
                <ReelButton
                  code={r.code}
                  title={r.title}
                  className="group relative block aspect-[4/5] w-full overflow-hidden rounded-[18px] bg-navy-900 text-left shadow-[0_24px_50px_-30px_rgba(13,40,68,0.7)]"
                >
                  <Image src={r.cover} alt="" fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 44vw, 72vw" className="object-cover object-top transition-transform duration-700 ease-premium group-hover:scale-[1.03]" />
                  <span className="absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gold-500 text-navy-950 shadow-[0_14px_30px_-10px_rgba(13,40,68,0.8)] transition-transform duration-300 group-hover:scale-110">
                    <Play size={20} fill="currentColor" className="ml-0.5" />
                  </span>
                  <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-md bg-white/95 px-2.5 py-1 text-xs font-semibold text-navy-900">
                    <Eye size={13} className="text-brand-600" /> {r.views} views
                  </span>
                </ReelButton>
                <p className="mt-4 text-[12px] font-semibold uppercase tracking-[0.16em] text-gold-700">
                  {r.topic}
                  {i === 0 && <span className="text-charcoal-500"> · Most watched</span>}
                </p>
                <h3 className="mt-1.5 font-display text-[22px] font-semibold leading-snug text-navy-900">{r.title}</h3>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-charcoal-700">{r.hook}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:flex lg:flex-col">
            <a
              href={instagramPostUrl(FOUNDER_INSIGHT.code)}
              target="_blank"
              rel="noopener noreferrer"
              data-reveal="up"
              className="group flex flex-1 flex-col rounded-[18px] bg-white p-6 shadow-[0_18px_40px_-30px_rgba(13,40,68,0.6)] ring-1 ring-navy-900/10 transition-shadow hover:shadow-soft"
            >
              <Quote aria-hidden size={30} strokeWidth={1.4} className="text-gold-600" />
              <p className="mt-4 font-display text-[24px] font-medium italic leading-[1.2] text-navy-900">{FOUNDER_INSIGHT.question}</p>
              <p className="mt-3 text-[14.5px] leading-relaxed text-charcoal-700">{FOUNDER_INSIGHT.answer}</p>
              <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-brand-600">
                Read the post <ArrowUpRight size={15} className="transition-transform group-hover:rotate-45" />
              </span>
            </a>
            <a
              href={FOUNDER_GUIDE_URL}
              target="_blank"
              rel="noopener noreferrer"
              data-reveal="up"
              className="group relative overflow-hidden rounded-[18px] bg-gradient-to-br from-navy-900 to-navy-950 p-6 text-white"
            >
              <span aria-hidden className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gold-500/20 blur-2xl" />
              <span className="relative grid h-11 w-11 place-items-center rounded-xl bg-gold-500 text-navy-950"><Download aria-hidden size={20} strokeWidth={1.8} /></span>
              <p className="relative mt-4 text-[12px] font-semibold uppercase tracking-[0.16em] text-gold-400">Free guide</p>
              <p className="relative mt-1.5 font-display text-[21px] font-semibold leading-snug text-white">Kanchipuram, Chengalpattu &amp; Thiruvallur Investment Guide 2026</p>
              <span className="relative mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-400">
                Download <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
              </span>
            </a>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ============================= PRINCIPLES ============================= */
export function FounderPrinciples() {
  return (
    <section className="bg-ivory-100 py-20 md:py-28">
      <Container>
        <SectionTitle center eyebrow="Vision & values" title="What he stands for" text="Four ideas have shaped every Vishthaw layout, from the first plot in 2008 to Green Paradise today." />
        <ol className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FOUNDER_PRINCIPLES.map((pr, i) => (
            <li key={pr.title} data-reveal="up" style={{ ['--d' as string]: `${i * 80}ms` }} className="rounded-[22px] bg-white p-7 shadow-[0_18px_40px_-30px_rgba(13,40,68,0.6)] ring-1 ring-navy-900/10 transition-transform duration-500 ease-premium hover:-translate-y-1">
              <span className="font-serif text-[40px] italic leading-none text-gold-500">{ROMAN[i]}</span>
              <h3 className="mt-5 font-display text-[24px] font-semibold leading-tight text-navy-900">{pr.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-charcoal-700">{pr.text}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

/* ============================== MOMENTS =============================== */
export function FounderMomentsGallery() {
  return (
    <section className="bg-white py-20 md:py-28">
      <Container>
        <SectionTitle center eyebrow="Recognition & moments" title="On stage, on site, among people" />
        {/* Justified rows: photos read left to right in the order listed, each keeping its own shape. */}
        <div className="mt-10 flex flex-wrap gap-x-3 gap-y-6 [--row:118px] sm:mt-14 sm:gap-x-5 sm:gap-y-8 sm:[--row:220px] lg:[--row:250px]">
          {FOUNDER_MOMENTS.map((m) => {
            const ratio = m.w / m.h;
            const size = { flexGrow: ratio, flexBasis: `calc(${ratio.toFixed(3)} * var(--row))` };
            const inner = (
              <>
                <span className="block overflow-hidden rounded-[14px] bg-white p-1 shadow-[0_16px_36px_-26px_rgba(13,40,68,0.7)] ring-1 ring-navy-900/10 sm:rounded-[18px] sm:p-1.5">
                  <Image src={m.src} alt={`${m.title}: ${m.caption}`} width={m.w} height={m.h} sizes="(min-width: 1024px) 33vw, 50vw" className="h-auto w-full rounded-[10px] sm:rounded-[13px] transition-transform duration-700 ease-premium group-hover:scale-[1.02]" />
                </span>
                <span className="mt-2.5 flex items-start justify-between gap-2 sm:mt-3.5 sm:gap-3">
                  <span>
                    <span className="block font-display text-[16px] font-semibold leading-tight text-navy-900 sm:text-[20px]">{m.title}</span>
                    <span className="mt-1 block text-[12.5px] leading-snug text-charcoal-500 sm:text-[14px]">{m.caption}</span>
                  </span>
                  {m.code && <Instagram aria-label="On Instagram" size={16} className="mt-1 hidden shrink-0 sm:block text-charcoal-500 transition-colors group-hover:text-brand-600" />}
                </span>
              </>
            );
            return m.code ? (
              <a key={m.src} href={instagramPostUrl(m.code)} target="_blank" rel="noopener noreferrer" data-reveal="up" style={size} className="group block min-w-0">
                {inner}
              </a>
            ) : (
              <figure key={m.src} data-reveal="up" style={size} className="group block min-w-0">
                {inner}
              </figure>
            );
          })}
          {/* keeps the last row from stretching one photo across the page */}
          <span aria-hidden className="h-0" style={{ flexGrow: 4, flexBasis: 0 }} />
        </div>
      </Container>
    </section>
  );
}

/* ================================ CTA ================================= */
export function FounderCta() {
  return (
    <section className="bg-white pb-20 md:pb-28">
      <Container>
        <div className="relative isolate overflow-hidden rounded-[32px] bg-gradient-to-br from-navy-900 via-navy-950 to-navy-950 px-6 py-14 text-center text-white shadow-[0_40px_80px_-40px_rgba(13,40,68,0.8)] sm:px-12 md:py-16">
          <StarScatter tone="light" seed={37} className="absolute inset-0 -z-10" />
          <div aria-hidden className="absolute -right-20 -top-24 -z-10 h-72 w-72 rounded-full border-[36px] border-white/[0.06]" />
          <div aria-hidden className="absolute -bottom-28 left-1/3 -z-10 h-64 w-64 rounded-full bg-gold-500/25 blur-3xl" />
          <Eyebrow center onDark>
            Meet him in person
          </Eyebrow>
          <h2 data-reveal="up" className="h-section mx-auto mt-5 max-w-3xl text-white">
            Walk the land <span className="font-serif italic text-gold-400">with the founder</span>
          </h2>
          <p data-reveal="up" className="t-lead mx-auto mt-5 max-w-2xl text-white/80">
            Visit Vishthaw Green Paradise near Thimmavaram, Chengalpattu. See the plots, check the documents and ask every question you have.
          </p>
          <div data-reveal="up" className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Button href="/enquire" variant="gold">
              <CalendarCheck size={17} /> Book a site visit
            </Button>
            <Button href="/projects/green-paradise" variant="outlineLight">
              See Green Paradise <ArrowRight size={17} />
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
