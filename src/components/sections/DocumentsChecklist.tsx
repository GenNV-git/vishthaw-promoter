import { Check } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SectionIntro } from './SectionIntro';

export const DOCUMENTS = [
  { t: 'DTCP layout approval', d: 'Confirms the layout meets town planning rules for roads and open space.' },
  { t: 'Approved layout plan', d: 'The sanctioned plan with your plot number, size and road widths marked.' },
  { t: 'Title and parent documents', d: 'Show how the land reached the current owner, link by link.' },
  { t: 'Encumbrance certificate', d: 'Shows the land is free of registered loans or claims.' },
  { t: 'Patta', d: 'The revenue record that names the owner of the land.' },
  { t: 'Sale deed draft', d: 'We share the draft before registration so you or your lawyer can read every line.' },
];

export function DocumentsChecklist() {
  return (
    <section className="relative overflow-hidden bg-sand-100 py-20 md:py-28">
      <div aria-hidden className="bg-blueprint absolute inset-0 opacity-70" />
      <Container className="relative">
        <div className="grid gap-12 lg:grid-cols-[5fr_7fr] lg:gap-20">
          <SectionIntro
            eyebrow="Legal clarity"
            title="Documents we walk you through"
            text="Ask any developer for these before you buy. We put them on the table at the first meeting and explain what each one proves."
          />
          <ul className="grid gap-4 sm:grid-cols-2">
            {DOCUMENTS.map((x, i) => (
              <li
                key={x.t}
                data-reveal="up"
                style={{ ['--d' as string]: `${i * 80}ms` }}
                className="group flex gap-4 rounded-2xl border border-white bg-white p-5 shadow-[0_16px_34px_-28px_rgba(13,40,68,0.6)] transition-all duration-500 ease-premium hover:-translate-y-1 hover:border-brand-600/30 hover:shadow-[0_24px_40px_-28px_rgba(13,40,68,0.55)] sm:block sm:p-6"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-gold-400 transition-colors duration-500 group-hover:bg-gold-500 group-hover:text-navy-950">
                  <Check size={16} strokeWidth={2.4} />
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold text-navy-900 sm:mt-4">{x.t}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-charcoal-700">{x.d}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
