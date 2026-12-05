import { FileCheck, Handshake, Phone, Route, ShieldCheck } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SectionIntro } from '@/components/sections/SectionIntro';
import { IconTile } from '@/components/ui/IconTile';

const ITEMS = [
  { Icon: ShieldCheck, t: 'DTCP approved layouts', d: 'Every plot sits in an approved layout with a clear title, so registration and building permission are straightforward.' },
  { Icon: Handshake, t: 'Experience you can visit', d: 'Twenty layouts delivered since 2008, with more than 2,000 families who now own and build on Vishthaw land.' },
  { Icon: Route, t: 'Planned, not random', d: 'Black-top roads, street lights, a park and security are set out before the first plot is sold.' },
  { Icon: FileCheck, t: 'With you after the sale', d: 'Free layout maintenance and lifetime customer support, long after registration day.' },
];

/** WHY-CHOOSE - four promises around a turning "trust ring" graphic. */
export function WhyChoose({ phone }: { phone?: string }) {
  const tel = phone ? `tel:${phone.replace(/\s/g, '')}` : undefined;
  const card = (i: number) => {
    const { Icon, t, d } = ITEMS[i];
    return (
      <div key={t} data-reveal="up" style={{ ['--d' as string]: `${i * 90}ms` }} className="rounded-[22px] border border-navy-900/10 bg-white p-6 shadow-[0_18px_40px_-30px_rgba(13,40,68,0.6)]">
        <div className="flex items-center gap-4">
          <IconTile>
            <Icon size={22} strokeWidth={1.8} />
          </IconTile>
          <span className="font-display text-4xl font-semibold text-gold-500/40">0{i + 1}</span>
        </div>
        <h3 className="mt-5 font-display text-xl font-semibold text-navy-900">{t}</h3>
        <p className="mt-2 text-sm leading-relaxed text-charcoal-700">{d}</p>
      </div>
    );
  };

  return (
    <section className="relative overflow-hidden bg-white py-20 md:py-28">
      <Container>
        <SectionIntro center eyebrow="Why choose us" title="Why families choose Vishthaw" text="Buying land is often the biggest purchase a family makes. For more than 17 years we have worked to make every step of it feel safe and clear." />

        <div className="mt-14 grid items-center gap-6 lg:grid-cols-[1fr_auto_1fr] lg:gap-10">
          <div className="grid gap-6">{[0, 1].map(card)}</div>

          {/* trust ring */}
          <div className="reveal-group relative mx-auto my-4 grid h-64 w-64 place-items-center sm:h-72 sm:w-72">
            <svg viewBox="0 0 300 300" className="anim-spin-slow absolute inset-0 h-full w-full" aria-hidden>
              <circle cx="150" cy="150" r="140" fill="none" stroke="#0D2844" strokeOpacity=".25" strokeWidth="2" strokeDasharray="4 10" />
              <circle cx="150" cy="10" r="7" fill="#F9C51F" />
              <circle cx="290" cy="150" r="5" fill="#0D2844" />
            </svg>
            <svg viewBox="0 0 300 300" className="absolute inset-0 h-full w-full" aria-hidden>
              <circle cx="150" cy="150" r="112" fill="none" stroke="#EEEAE1" strokeWidth="18" />
              <circle cx="150" cy="150" r="112" fill="none" stroke="#0D2844" strokeWidth="18" strokeLinecap="round" transform="rotate(-90 150 150)" className="draw-path" style={{ ['--len' as string]: 704, strokeDasharray: 704 }} />
            </svg>
            <div className="relative grid h-40 w-40 place-items-center rounded-full bg-gradient-to-br from-navy-900 to-navy-950 text-center text-white shadow-[0_30px_60px_-20px_rgba(13,40,68,0.8)] sm:h-44 sm:w-44">
              <span>
                <svg viewBox="0 0 40 26" className="mx-auto h-6 w-9" aria-hidden>
                  <path d="M4 4 L20 22 L36 4" fill="none" stroke="#F9C51F" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
                </svg>
                <span className="mt-1 block font-display text-4xl font-semibold leading-none">17+</span>
                <span className="mt-1 block text-xs uppercase tracking-[0.16em] text-white/75">Years of trust</span>
              </span>
            </div>
          </div>

          <div className="grid gap-6">{[2, 3].map(card)}</div>
        </div>

        {tel && (
          <div data-reveal="up" className="mt-12 flex justify-center">
            <a href={tel} className="inline-flex items-center gap-3 rounded-lg bg-brand-600 px-6 py-3.5 font-semibold text-white shadow-[0_10px_24px_-10px_rgba(16,108,182,0.75)] transition hover:-translate-y-0.5 hover:bg-brand-700">
              <Phone size={18} /> Talk to us: {phone}
            </a>
          </div>
        )}
      </Container>
    </section>
  );
}
