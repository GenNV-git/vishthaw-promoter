import { ArrowRight, FileText, MessageCircle, Phone } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { WHATSAPP_DIGITS } from '@/lib/whatsapp';
import { StarScatter } from '@/components/brand/StarScatter';

/** Closing call to action on a slightly deeper Vishthaw-blue chevron panel (#0E61A4), with every phone number from Site Settings. */
export function CtaBand({
  phones,
  title = 'Come and walk the plots with us',
  text = 'Book a free guided site visit to Green Paradise, or read the full project brochure first.',
}: {
  phones: string[];
  title?: string;
  text?: string;
}) {
  const wa = WHATSAPP_DIGITS;
  return (
    <section className="relative bg-white py-16 md:py-24">
      <Container>
        <div className="relative isolate overflow-hidden rounded-[32px] bg-[#0e61a4] px-6 py-12 text-white shadow-[0_40px_80px_-40px_rgba(16,108,182,0.85)] sm:px-12 sm:py-16">
          <StarScatter tone="light" seed={11} className="absolute inset-0 -z-10" />
          <div aria-hidden className="absolute -right-20 -top-24 -z-10 h-72 w-72 rounded-full border-[36px] border-white/[0.06]" />
          <div aria-hidden className="absolute -bottom-28 left-1/3 -z-10 h-64 w-64 rounded-full bg-gold-400/20 blur-3xl" />

          <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <h2 data-reveal="up" className="h-section text-white">{title}</h2>
              <p data-reveal="up" style={{ ['--d' as string]: '80ms' }} className="t-lead mt-4 max-w-xl text-white/90">
                {text}
              </p>
              <div data-reveal="up" style={{ ['--d' as string]: '160ms' }} className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button href="/enquire" variant="white">
                  Book a site visit <ArrowRight size={17} />
                </Button>
                <Button href="/brochures" variant="outlineLight">
                  <FileText size={17} /> View brochure
                </Button>
              </div>
            </div>

            {phones.length > 0 && (
              <div data-reveal="up" style={{ ['--d' as string]: '200ms' }} className="rounded-[22px] bg-white p-5 text-navy-900 shadow-lg sm:p-6">
                <p className="font-display text-lg font-semibold text-navy-900">Talk to our team</p>
                <ul className="mt-3 divide-y divide-navy-900/10">
                  {phones.map((ph) => (
                    <li key={ph}>
                      <a href={`tel:${ph.replace(/\s/g, '')}`} className="flex items-center gap-3 py-3 font-semibold transition-colors hover:text-brand-600">
                        <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-600 text-white">
                          <Phone size={16} />
                        </span>
                        {ph}
                      </a>
                    </li>
                  ))}
                </ul>
                {wa && (
                  <a
                    href={`https://wa.me/${wa}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 flex items-center justify-center gap-2 rounded-lg bg-[#25D366] py-3 text-sm font-semibold text-white transition hover:brightness-95"
                  >
                    <MessageCircle size={17} /> Chat on WhatsApp
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
