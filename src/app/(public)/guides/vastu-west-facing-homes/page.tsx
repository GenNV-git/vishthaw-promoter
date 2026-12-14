import type { Metadata } from 'next';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  Compass,
  Droplets,
  FileCheck2,
  Home,
  IndianRupee,
  Lightbulb,
  Mountain,
  Palette,
  Route,
  Ruler,
  Sun,
  Sunset,
  Trees,
  Waves,
  X,
  Zap,
} from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { JsonLd } from '@/components/seo/JsonLd';
import { VastuHeroArt } from '@/components/guides/VastuHeroArt';
import { PadaDiagram, SunPath, ZoneGrid } from '@/components/guides/VastuDiagrams';
import { ShareBar } from '@/components/guides/ShareBar';
import { GUIDES, guideDate } from '@/lib/guides';
import { ORG_ID, breadcrumbLd } from '@/lib/seo/structured-data';
import { SITE_NAME, absoluteUrl } from '@/lib/site-config';
import { pageMeta } from '@/lib/seo/root-metadata';
import { whatsappUrl } from '@/lib/whatsapp';

const GUIDE = GUIDES.find((g) => g.slug === 'vastu-west-facing-homes')!;
const TITLE = 'Vastu for West-Facing Homes and Plots: A Practical Guide';
const DESCRIPTION =
  'Is a west-facing house good as per Vastu? Where to place the main door (Sugriva, Pushpadanta, Varuna padas), a room-by-room plan, benefits, a buyer checklist for west-facing plots and what to avoid.';

const base = pageMeta(TITLE, DESCRIPTION, GUIDE.href);
export const metadata: Metadata = {
  ...base,
  openGraph: { ...base.openGraph, type: 'article', publishedTime: GUIDE.updated },
};

const TOC = [
  { id: 'is-it-good', label: 'Is a west-facing home good?' },
  { id: 'confirm', label: 'Confirm your plot faces west' },
  { id: 'main-door', label: 'Where the main door goes' },
  { id: 'rooms', label: 'Room-by-room plan' },
  { id: 'benefits', label: 'Benefits' },
  { id: 'checklist', label: 'Buyer checklist' },
  { id: 'avoid', label: 'Things to avoid' },
  { id: 'colours', label: 'Colours & finishing' },
  { id: 'faqs', label: 'FAQs' },
];

const MYTHS = [
  {
    myth: 'West-facing homes bring bad luck.',
    fact: 'Vastu treats all four directions as usable. What matters is where the door sits on the west wall and how the rooms are arranged behind it.',
  },
  {
    myth: 'Only east- or north-facing plots are worth buying.',
    fact: 'Planned well, a west-facing home is just as comfortable, and in many layouts the plot costs a little less.',
  },
];

const ROOMS: { space: string; best: string; avoid: string }[] = [
  { space: 'Main door', best: 'West wall: Sugriva, Pushpadanta or Varuna pada', avoid: 'The south-west and north-west corners' },
  { space: 'Living room', best: 'North, north-east or north-west', avoid: 'South-west' },
  { space: 'Kitchen', best: 'South-east, cooking facing east; north-west as a second choice', avoid: 'North-east' },
  { space: 'Master bedroom', best: 'South-west (top floor in a two-storey home)', avoid: 'North-east, south-east' },
  { space: "Children's room", best: 'West or north-west', avoid: 'South-west corner' },
  { space: 'Guest room', best: 'North-west', avoid: 'South-west' },
  { space: 'Pooja room', best: 'North-east (east is fine too)', avoid: 'Under the staircase, sharing a wall with a toilet' },
  { space: 'Dining', best: 'West, close to the kitchen', avoid: '—' },
  { space: 'Toilets & bathrooms', best: 'West or north-west', avoid: 'North-east, south-west, the centre' },
  { space: 'Staircase', best: 'South, south-west or west, climbing clockwise', avoid: 'North-east, the centre' },
  { space: 'Sump & borewell', best: 'North-east', avoid: 'South-west' },
  { space: 'Overhead tank', best: 'South-west (or west)', avoid: 'North-east' },
  { space: 'Septic tank', best: 'North-west', avoid: 'North-east, south-west' },
];

const BENEFITS = [
  { Icon: Sunset, title: 'Golden evenings at the front', text: 'Your sit-out, front garden and main door catch the late-afternoon sun, right when the family is home.' },
  { Icon: Sun, title: 'Soft mornings at the back', text: 'The east-side backyard gets the gentle morning light: ideal for a kitchen garden, tulsi and drying clothes.' },
  { Icon: IndianRupee, title: 'More plot for your budget', text: 'In many layouts west-facing plots are priced a little below east- and north-facing ones.' },
  { Icon: BadgeCheck, title: 'Stability, traditionally', text: 'Vastu links the west with Varuna and Saturn: steady effort, steady returns. It is often said to suit business owners and professionals.' },
];

const CHECKLIST = [
  { Icon: FileCheck2, title: 'Approval & documents', text: 'DTCP or RERA approval, and the plot number on the layout matching your sale documents.' },
  { Icon: Compass, title: 'True facing', text: 'Check with a compass, not the sunset. Note the exact degree: a tilted plot may be north-west or south-west facing.' },
  { Icon: Route, title: 'Road width', text: 'How wide the west road is today, whether it is black-top, and any plan to widen it.' },
  { Icon: Ruler, title: 'Shape of the plot', text: 'Square or rectangular is best. Avoid a cut or missing north-east corner.' },
  { Icon: Mountain, title: 'Slope & drainage', text: 'Ground that falls gently towards the north or east, and a clear path for rainwater.' },
  { Icon: AlertTriangle, title: 'Road hitting the plot', text: 'See whether a road ends straight into your plot (veedhi shoola) and ask your consultant about it.' },
  { Icon: Sun, title: 'Sun & breeze', text: 'Plan sunshades or trees for the afternoon sun on the front, and windows for cross-ventilation.' },
  { Icon: Droplets, title: 'Water', text: 'Ground-water depth in the area, and room for a sump and borewell in the north-east.' },
  { Icon: Zap, title: 'Power', text: 'An EB line close by, and no transformer or pole right in front of your gate.' },
  { Icon: Home, title: 'What is around', text: 'What sits opposite the plot: open drains, noisy commercial buildings or a bare compound wall.' },
];

const AVOID = [
  'A main door in the south-west corner (Pitru pada) or the far north-west corner.',
  'A kitchen or toilet in the north-east.',
  'A staircase, lift or heavy overhead tank in the north-east or the centre.',
  'An underground sump, borewell or septic tank in the south-west.',
  'A cut, missing corner or extension at the south-west; keep that corner full and solid.',
  'Clutter, shoe racks or dustbins right at the main door.',
  'A bare west front with no shade: the afternoon sun will heat the front rooms.',
];

const FAQS = [
  {
    q: 'Is a west-facing house good as per Vastu?',
    a: 'Yes. Vastu does not call any direction bad. A west-facing house works well when the main door is in the Sugriva, Pushpadanta or Varuna pada of the west wall and the rooms follow the usual zones: master bedroom in the south-west, kitchen in the south-east and pooja room in the north-east.',
  },
  {
    q: 'Where should the main door be in a west-facing house?',
    a: 'Divide the west wall into nine equal parts. Counting from the south-west corner, the 3rd, 4th and 5th parts (Sugriva, Pushpadanta and Varuna) are the most widely recommended. Avoid the corners. Some consultants count from the north-west instead, so go by the names and confirm before the door frame is fixed.',
  },
  {
    q: 'Which rashi suits a west-facing house?',
    a: 'By tradition, west-facing homes are said to suit Mithuna (Gemini), Tula (Libra) and Kumbha (Aquarius). An astrologer reads your whole chart, so treat this as a general belief rather than a rule.',
  },
  {
    q: 'Where should the kitchen be in a west-facing house?',
    a: 'The south-east is the first choice, with the cook facing east. The north-west is the usual alternative. Avoid the north-east.',
  },
  {
    q: 'Are west-facing plots cheaper?',
    a: 'Often a little, because many buyers ask for east or north first. That can mean a larger plot for the same budget. Ask us for current prices at Green Paradise.',
  },
  {
    q: 'Will a west-facing house be too hot?',
    a: 'The front gets the afternoon sun, so plan for it: a deep sit-out or portico, sunshades over the windows, light exterior colours and a tree or two on the west side keep the front rooms cool.',
  },
];

function SectionHead({ id, n, title }: { id: string; n: number; title: string }) {
  return (
    <h2 id={id} className="scroll-mt-28 font-display text-[28px] font-semibold leading-tight text-navy-900 sm:text-[34px]">
      <span className="mb-2 block font-sans text-xs font-bold uppercase tracking-[0.2em] text-brand-600">{String(n).padStart(2, '0')}</span>
      {title}
    </h2>
  );
}

const P = ({ children }: { children: React.ReactNode }) => <p className="mt-4 text-[16.5px] leading-[1.75] text-charcoal-700">{children}</p>;

export default function VastuWestFacingGuide() {
  const shareUrl = absoluteUrl(GUIDE.href);
  return (
    <>
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: TITLE,
            description: DESCRIPTION,
            datePublished: GUIDE.updated,
            dateModified: GUIDE.updated,
            mainEntityOfPage: shareUrl,
            author: { '@id': ORG_ID },
            publisher: { '@id': ORG_ID },
            inLanguage: 'en-IN',
          },
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: FAQS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
          },
          breadcrumbLd([
            { name: 'Home', path: '/' },
            { name: 'Guides', path: '/guides' },
            { name: 'Vastu for west-facing homes', path: GUIDE.href },
          ]),
        ]}
      />

      {/* ============================== HERO ============================== */}
      <section className="relative isolate overflow-hidden bg-gradient-to-b from-white via-[#f3f7fb] to-[#ebf2f9] pb-14 pt-[104px] md:pb-20 lg:pt-[128px]">
        <div aria-hidden className="absolute -left-40 bottom-0 -z-10 h-[34rem] w-[34rem] rounded-full bg-[#f08a3c]/[0.10] blur-3xl" />
        <div aria-hidden className="absolute -right-24 -top-24 -z-10 h-[26rem] w-[26rem] rounded-full bg-brand-500/[0.14] blur-3xl" />
        <div aria-hidden className="bg-chevrons absolute inset-0 -z-10 opacity-70 [mask-image:radial-gradient(ellipse_70%_70%_at_80%_0%,#000_10%,transparent_70%)]" />
        <Container>
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-charcoal-500">
            <Link href="/" className="hover:text-brand-600">Home</Link>
            <ChevronRight size={14} aria-hidden />
            <Link href="/guides" className="hover:text-brand-600">Guides</Link>
            <ChevronRight size={14} aria-hidden />
            <span className="font-medium text-brand-600">Vastu for west-facing homes</span>
          </nav>
          <div className="mt-8 grid items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-2 rounded-full bg-brand-600/[0.14] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-brand-600 ring-1 ring-brand-600/30">
                <Compass size={14} /> Buyer guide · Vastu
              </span>
              <h1 className="mt-5 font-display text-[clamp(34px,5vw,58px)] font-semibold leading-[1.04] tracking-[-0.01em] text-navy-900">
                Vastu for <span className="italic text-brand-600">west-facing</span> homes and plots
              </h1>
              <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-charcoal-700">
                On a west-facing plot the road, and so your gate, is on the west. Many buyers are told to stay away from them. Vastu itself says
                no such thing: what it cares about is where the door sits on that west wall and how the rooms are arranged behind it. Here is the
                traditional guidance in plain words, plus the practical checks we walk every buyer through.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-charcoal-500">
                <span className="inline-flex items-center gap-1.5"><CalendarDays size={15} className="text-brand-600" /> Updated {guideDate(GUIDE.updated)}</span>
                <span className="inline-flex items-center gap-1.5"><Clock size={15} className="text-brand-600" /> {GUIDE.readMins} min read</span>
                <span>By {SITE_NAME}</span>
              </div>
              <ShareBar url={shareUrl} title={TITLE} tone="light" className="mt-6" />
            </div>
            <div className="relative">
              <div className="relative overflow-hidden rounded-[28px] bg-white p-2 shadow-[0_40px_80px_-40px_rgba(16,108,182,0.6)] ring-1 ring-navy-900/[0.06] sm:p-3">
                <div className="rounded-[22px] bg-gradient-to-b from-[#0b2442] via-[#14355a] to-[#3a2a3a]">
                  <VastuHeroArt className="block h-auto w-full" />
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ============================== BODY ============================== */}
      <section className="bg-[#f7f9fc] py-14 md:py-20">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-16">
            {/* table of contents */}
            <aside className="lg:sticky lg:top-28 lg:self-start">
              <details className="group rounded-2xl bg-white p-5 shadow-[0_18px_40px_-30px_rgba(13,40,68,0.6)] ring-1 ring-navy-900/5 lg:open:pb-5" open>
                <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-bold uppercase tracking-[0.18em] text-navy-900">
                  In this guide
                  <ChevronRight size={16} className="transition-transform group-open:rotate-90 lg:hidden" />
                </summary>
                <ol className="mt-4 space-y-1">
                  {TOC.map((t, i) => (
                    <li key={t.id}>
                      <a href={`#${t.id}`} className="flex gap-3 rounded-lg px-2 py-1.5 text-sm text-charcoal-700 transition-colors hover:bg-brand-600/[0.07] hover:text-brand-700">
                        <span className="w-5 shrink-0 font-semibold text-brand-600">{i + 1}</span>
                        {t.label}
                      </a>
                    </li>
                  ))}
                </ol>
              </details>
            </aside>

            <article className="min-w-0 max-w-3xl">
              {/* 1 */}
              <SectionHead id="is-it-good" n={1} title="Is a west-facing home good as per Vastu?" />
              <P>
                Yes. In Vastu Shastra no direction is bad by itself. The west is the zone of <strong className="text-navy-900">Varuna</strong>, the lord of
                water and rain, and of the planet <strong className="text-navy-900">Saturn (Shani)</strong>. Traditionally it stands for stability and for
                gains that come from steady, honest effort.
              </P>
              <P>
                How a west-facing home turns out depends on placement: the main door in the right part of the west wall, heavier rooms in the south-west,
                and light, open space in the north-east. Get those right and the facing stops mattering.
              </P>
              <div className="mt-7 grid gap-4 sm:grid-cols-2">
                {MYTHS.map((m, i) => (
                  <div key={i} data-reveal="up" style={{ ['--d' as string]: `${i * 90}ms` }} className="rounded-2xl bg-white p-5 shadow-[0_18px_40px_-30px_rgba(13,40,68,0.55)] ring-1 ring-navy-900/5">
                    <p className="flex items-start gap-2 text-sm font-semibold text-[#b4473a]">
                      <X size={17} className="mt-0.5 shrink-0" /> Myth: {m.myth}
                    </p>
                    <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-charcoal-700">
                      <Check size={17} className="mt-0.5 shrink-0 text-emerald-600" />
                      <span><strong className="text-navy-900">Fact:</strong> {m.fact}</span>
                    </p>
                  </div>
                ))}
              </div>

              {/* 2 */}
              <div className="mt-16">
                <SectionHead id="confirm" n={2} title="First, confirm your plot really faces west" />
                <P>
                  Stand inside the plot and face the road. If you are looking west, the plot is west-facing. A few things make this easy to get wrong:
                </P>
                <ul className="mt-5 space-y-3">
                  {[
                    'Use a compass or a calibrated compass app, and hold it away from cars, EB poles and steel rods, which pull the needle.',
                    'Do not go by the sunset. Around Chennai the sun sets noticeably north of west in summer and south of west in winter.',
                    'If the road runs at an angle, the plot may really be north-west or south-west facing, and the guidance changes. Note the exact degree.',
                  ].map((t) => (
                    <li key={t} className="flex gap-3 text-[16px] leading-relaxed text-charcoal-700">
                      <span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-600 text-white">
                        <Check size={12} strokeWidth={3} />
                      </span>
                      {t}
                    </li>
                  ))}
                </ul>
                <p className="mt-5 rounded-xl bg-brand-600 px-5 py-4 text-sm leading-relaxed text-white shadow-[0_14px_30px_-16px_rgba(16,108,182,0.9)]">
                  <Lightbulb size={16} className="mr-2 inline text-gold-300" />
                  On a site visit, ask us to check the facing of any plot with you before you decide.
                </p>
              </div>

              {/* 3 */}
              <div className="mt-16">
                <SectionHead id="main-door" n={3} title="Where the main door goes: the nine padas" />
                <P>
                  Vastu divides each outer wall into nine equal parts called <em>padas</em>, each linked with a deity. On the west wall, counting from the
                  south-west corner towards the north-west, they run: Pitru, Dauvarika, Sugriva, Pushpadanta, Varuna, Asura, Shosha, Papayakshma and Roga.
                </P>
                <figure className="mt-7 overflow-hidden rounded-[22px] bg-white p-3 shadow-[0_24px_50px_-34px_rgba(13,40,68,0.6)] ring-1 ring-navy-900/5 sm:p-6">
                  <PadaDiagram className="mx-auto block h-auto w-full max-w-[520px]" />
                  <figcaption className="mt-2 text-center text-xs text-charcoal-500">
                    West wall of a west-facing home, counted from the south-west corner (bottom) to the north-west (top).
                  </figcaption>
                </figure>
                <P>
                  The 3rd, 4th and 5th parts, <strong className="text-navy-900">Sugriva, Pushpadanta and Varuna</strong>, are the most widely recommended
                  places for the main door, and Sugriva and Pushpadanta are the ones named most often as the best. Keep the door away from the corners,
                  especially the south-west.
                </P>
                <div className="mt-5 rounded-xl border-l-4 border-brand-600 bg-white px-5 py-4 text-sm leading-relaxed text-charcoal-700 shadow-sm">
                  <strong className="text-navy-900">Good to know:</strong> some books and consultants number the padas from the north-west corner instead,
                  which changes the numbers. Go by the names, and confirm with your consultant before the door frame is fixed.
                </div>
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {[
                    'Make the main door the largest door in the house.',
                    'Let it open inwards, swinging clockwise.',
                    'Keep the entrance bright after sunset and free of clutter.',
                    'A solid wooden door with a raised threshold is the traditional choice.',
                  ].map((t) => (
                    <li key={t} className="flex gap-2.5 rounded-xl bg-white px-4 py-3 text-sm text-charcoal-700 ring-1 ring-navy-900/5">
                      <Check size={16} className="mt-0.5 shrink-0 text-brand-600" /> {t}
                    </li>
                  ))}
                </ul>
              </div>

              {/* 4 */}
              <div className="mt-16">
                <SectionHead id="rooms" n={4} title="A room-by-room plan" />
                <P>
                  Behind a west-facing door the rest of the house follows the same zones as any Vastu home: the south-west carries the most weight, the
                  south-east holds fire, the north-east stays light and sacred, and the north-west handles movement and guests.
                </P>
                <div className="mt-7 space-y-8">
                  <ZoneGrid className="mx-auto max-w-[560px]" />
                  <div className="overflow-hidden rounded-2xl bg-white shadow-[0_18px_40px_-30px_rgba(13,40,68,0.55)] ring-1 ring-navy-900/5">
                    <table className="w-full text-left text-[13.5px]">
                      <thead className="bg-brand-600 text-white">
                        <tr>
                          <th className="px-3 py-2.5 font-semibold sm:px-4">Space</th>
                          <th className="px-3 py-2.5 font-semibold sm:px-4">Best zone</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ROOMS.map((r, i) => (
                          <tr key={r.space} className={i % 2 ? 'bg-brand-600/[0.04]' : undefined}>
                            <td className="px-3 py-2.5 align-top font-semibold text-navy-900 sm:px-4">{r.space}</td>
                            <td className="px-3 py-2.5 align-top text-charcoal-700 sm:px-4">
                              {r.best}
                              {r.avoid !== '—' && <span className="mt-0.5 block text-xs text-[#b4473a]">Avoid: {r.avoid}</span>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                <P>
                  Keep the north and east sides more open, with bigger windows and lower construction, and let the south and west carry the heavier,
                  taller parts of the house. Ideally the floor and the land slope gently towards the north-east.
                </P>
              </div>

              {/* 5 */}
              <div className="mt-16">
                <SectionHead id="benefits" n={5} title="Benefits of a west-facing home" />
                <figure className="mt-7 overflow-hidden rounded-[22px] bg-white p-3 shadow-[0_24px_50px_-34px_rgba(13,40,68,0.6)] ring-1 ring-navy-900/5 sm:p-5">
                  <SunPath className="block h-auto w-full" />
                </figure>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {BENEFITS.map(({ Icon, title, text }, i) => (
                    <div key={title} data-reveal="up" style={{ ['--d' as string]: `${i * 80}ms` }} className="group rounded-2xl bg-white p-5 shadow-[0_18px_40px_-30px_rgba(13,40,68,0.55)] ring-1 ring-navy-900/5 transition-transform duration-300 hover:-translate-y-1">
                      <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-600 text-white shadow-[0_10px_20px_-10px_rgba(16,108,182,0.9)] transition-colors group-hover:bg-gold-500 group-hover:text-navy-950">
                        <Icon size={20} />
                      </span>
                      <h3 className="mt-4 text-lg font-semibold text-navy-900">{title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-charcoal-700">{text}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 6 */}
              <div className="mt-16">
                <SectionHead id="checklist" n={6} title="Buyer checklist for a west-facing plot" />
                <P>Vastu is one part of a good purchase. Before you book any plot, west-facing or not, walk through these ten checks.</P>
                <ol className="mt-7 grid gap-3 sm:grid-cols-2">
                  {CHECKLIST.map(({ Icon, title, text }, i) => (
                    <li key={title} data-reveal="up" style={{ ['--d' as string]: `${(i % 2) * 80}ms` }} className="flex gap-4 rounded-2xl bg-white p-4 ring-1 ring-navy-900/5 sm:p-5">
                      <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-600/[0.14] text-brand-600">
                        <Icon size={18} />
                        <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-brand-600 text-[10px] font-bold text-white">{i + 1}</span>
                      </span>
                      <span>
                        <span className="block font-semibold text-navy-900">{title}</span>
                        <span className="mt-1 block text-sm leading-relaxed text-charcoal-700">{text}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* 7 */}
              <div className="mt-16">
                <SectionHead id="avoid" n={7} title="Things to avoid in a west-facing house" />
                <ul className="mt-7 space-y-3">
                  {AVOID.map((t, i) => (
                    <li key={t} data-reveal="up" style={{ ['--d' as string]: `${i * 50}ms` }} className="flex gap-3 rounded-xl bg-white px-4 py-3.5 text-[15.5px] leading-relaxed text-charcoal-700 ring-1 ring-[#b4473a]/15">
                      <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#b4473a]/10 text-[#b4473a]">
                        <X size={14} strokeWidth={3} />
                      </span>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>

              {/* 8 */}
              <div className="mt-16">
                <SectionHead id="colours" n={8} title="Colours and finishing touches" />
                <div className="mt-7 grid gap-4 sm:grid-cols-3">
                  {[
                    { Icon: Palette, title: 'Front & exterior', text: 'Light, reflective shades such as white, cream, pale grey or sky blue keep the west face cooler and suit Varuna’s water element.', swatch: ['#ffffff', '#f3ead7', '#dfe5ea', '#d1e3f1'] },
                    { Icon: Waves, title: 'Inside', text: 'Keep the north-east the lightest part of the house. Earthy beige, terracotta or soft brown suit the south-west master bedroom.', swatch: ['#f7f3ea', '#e8d6b8', '#c98a5c', '#8a5a3c'] },
                    { Icon: Trees, title: 'Garden & light', text: 'Taller trees on the south and west give shade; keep tulsi and small plants to the north-east or east. Light the entrance well at dusk.', swatch: ['#2f6b45', '#4f9e63', '#9fd3a6', '#f9c51f'] },
                  ].map(({ Icon, title, text, swatch }) => (
                    <div key={title} className="rounded-2xl bg-white p-5 ring-1 ring-navy-900/5">
                      <Icon size={20} className="text-brand-600" />
                      <h3 className="mt-3 font-semibold text-navy-900">{title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-charcoal-700">{text}</p>
                      <div className="mt-4 flex gap-1.5" aria-hidden>
                        {swatch.map((c) => (
                          <span key={c} className="h-6 flex-1 rounded-md ring-1 ring-navy-900/10" style={{ background: c }} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* CTA */}
              <div className="relative isolate mt-16 overflow-hidden rounded-[26px] bg-gradient-to-br from-brand-500 via-brand-600 to-brand-600 p-7 text-white shadow-[0_40px_70px_-40px_rgba(16,108,182,0.9)] sm:p-10">
                <div aria-hidden className="bg-chevrons-light absolute inset-0 -z-10 opacity-60" />
                <div aria-hidden className="absolute -right-20 -top-20 -z-10 h-64 w-64 rounded-full bg-gold-400/25 blur-3xl" />
                <p className="relative text-xs font-bold uppercase tracking-[0.2em] text-gold-300">Plan your home with us</p>
                <h2 className="relative mt-3 font-display text-[28px] font-semibold leading-tight sm:text-[34px]">
                  Looking for a west-facing plot near Chengalpattu?
                </h2>
                <p className="relative mt-3 max-w-xl text-white/85">
                  Vishthaw Green Paradise is a DTCP approved layout with black-top roads, clear documents and plots facing different directions. Tell us the
                  facing you want and we will shortlist the plots and check them with you on site.
                </p>
                <div className="relative mt-7 flex flex-col gap-3 sm:flex-row">
                  <Button href="/enquire" variant="white">
                    Book a site visit <ArrowRight size={17} />
                  </Button>
                  <Button href="/projects/green-paradise" variant="outlineLight">
                    See Green Paradise
                  </Button>
                  <a
                    href={whatsappUrl('Hi, I am looking for a west-facing plot at Green Paradise. Please share the available plots.')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold text-white underline-offset-4 hover:text-gold-300 hover:underline"
                  >
                    Ask on WhatsApp
                  </a>
                </div>
              </div>

              {/* 9 */}
              <div className="mt-16">
                <SectionHead id="faqs" n={9} title="Frequently asked questions" />
                <div className="mt-7 space-y-3">
                  {FAQS.map((f, i) => (
                    <details key={f.q} className="group rounded-2xl bg-white px-5 py-4 ring-1 ring-navy-900/5 open:shadow-[0_18px_40px_-30px_rgba(13,40,68,0.55)]" open={i === 0}>
                      <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-semibold text-navy-900">
                        {f.q}
                        <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-600 text-white transition-transform group-open:rotate-45">
                          <span className="text-lg leading-none">+</span>
                        </span>
                      </summary>
                      <p className="mt-3 text-[15px] leading-relaxed text-charcoal-700">{f.a}</p>
                    </details>
                  ))}
                </div>
              </div>

              <p className="mt-12 rounded-xl bg-sand-100 px-5 py-4 text-xs leading-relaxed text-charcoal-500">
                Vastu Shastra is a traditional system and consultants read it in different ways. Use this guide as a starting point, and confirm your plan
                with a qualified Vastu consultant and your architect before you build.
              </p>

              <div className="mt-10 border-t border-navy-900/10 pt-8">
                <ShareBar url={shareUrl} title={TITLE} tone="light" />
                <p className="mt-8 text-xs font-bold uppercase tracking-[0.18em] text-charcoal-500">Plan the numbers too</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {[
                    { href: '/emi-calculator', label: 'Home loan EMI calculator' },
                    { href: '/tools', label: 'Land area & stamp duty tools' },
                    { href: '/brochures', label: 'Green Paradise brochure' },
                  ].map((l) => (
                    <Link key={l.href} href={l.href} className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-medium text-brand-600 ring-1 ring-brand-600/35 transition-colors hover:bg-brand-600 hover:text-white">
                      {l.label} <ArrowRight size={14} />
                    </Link>
                  ))}
                </div>
              </div>
            </article>
          </div>
        </Container>
      </section>
    </>
  );
}
