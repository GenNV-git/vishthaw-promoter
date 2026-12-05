import { CalendarCheck, FileSearch, MessageSquareText, Stamp } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SectionIntro } from '@/components/sections/SectionIntro';

const STEPS = [
  { Icon: MessageSquareText, t: 'Tell us what you need', d: 'Call, WhatsApp or send the form with your budget and preferred plot size.' },
  { Icon: CalendarCheck, t: 'Visit the site', d: 'We meet you at the Green Paradise arch and walk the layout with your family.' },
  { Icon: FileSearch, t: 'Check the documents', d: 'Go through the approvals and title papers with us, and with your lawyer or bank.' },
  { Icon: Stamp, t: 'Register your plot', d: 'We prepare the paperwork and stay with you through registration day.' },
];

/** PROCESS - four steps joined by a drawn dashed path (horizontal on desktop, vertical on phones). */
export function ProcessTimeline() {
  return (
    <section className="relative overflow-hidden bg-sand-100 py-20 md:py-28">
      <Container>
        <SectionIntro center eyebrow="How it works" title="From first call to your own plot" text="Here is exactly what happens, and who you will deal with, at each step." />
        <ol className="reveal-group relative mt-16 grid gap-10 lg:grid-cols-4 lg:gap-6">
          {/* connector */}
          <svg aria-hidden viewBox="0 0 1000 60" preserveAspectRatio="none" className="absolute left-[12%] right-[12%] top-6 hidden h-14 w-[76%] lg:block">
            <path d="M0 30 C 160 -10, 340 70, 500 30 S 840 -10, 1000 30" fill="none" stroke="#0D2844" strokeOpacity=".35" strokeWidth="3" strokeDasharray="10 10" />
          </svg>
          <span aria-hidden className="absolute bottom-6 left-8 top-6 w-px border-l-2 border-dashed border-navy-900/20 lg:hidden" />
          {STEPS.map(({ Icon, t, d }, i) => (
            <li key={t} data-reveal="up" style={{ ['--d' as string]: `${i * 120}ms` }} className="relative flex gap-5 lg:block lg:text-center">
              <span className="relative z-10 grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white text-navy-900 shadow-[0_16px_30px_-18px_rgba(13,40,68,0.9)] ring-1 ring-navy-900/10 lg:mx-auto">
                <Icon size={26} strokeWidth={1.7} />
                <span className="absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full bg-gold-500 text-xs font-bold text-navy-950 ring-4 ring-sand-100">{i + 1}</span>
              </span>
              <div className="lg:mt-6">
                <h3 className="font-display text-xl font-semibold text-navy-900">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal-700 lg:mx-auto lg:max-w-[240px]">{d}</p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
