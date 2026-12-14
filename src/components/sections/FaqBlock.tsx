import { ArrowRight, Headphones } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { SectionIntro } from '@/components/sections/SectionIntro';
import { Faq } from '@/components/sections/Faq';
import { StarScatter } from '@/components/brand/StarScatter';

/** FAQ section: heading and a help card on the left, the accordion on the right. */
export function FaqBlock({ phone }: { phone?: string }) {
  return (
    <section className="relative overflow-hidden bg-ivory-100 py-20 md:py-28">
      <div aria-hidden className="bg-dots absolute -left-10 bottom-10 h-72 w-72 [mask-image:radial-gradient(closest-side,#000,transparent)]" />
      <Container className="relative">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <SectionIntro eyebrow="FAQ" title="Questions buyers ask us" text="Clear answers on approvals, documents, loans and site visits, so you can decide with confidence." />
            <div data-reveal="up" className="relative mt-9 overflow-hidden rounded-[24px] bg-gradient-to-br from-navy-900 to-navy-950 p-6 text-white sm:p-7">
              <StarScatter tone="light" seed={19} spacing={90} className="absolute inset-0" />
              <Headphones size={30} className="relative text-gold-400" />
              <p className="relative mt-4 font-display text-xl font-semibold">Still have questions?</p>
              <p className="relative mt-1.5 text-sm leading-relaxed text-white/80">We are here to help. Tell us what you are looking for and we will call you back.</p>
              <div className="relative mt-5 flex flex-wrap gap-3">
                <Button href="/contact" variant="gold" className="py-3">
                  Contact us <ArrowRight size={16} />
                </Button>
                {phone && (
                  <a href={`tel:${phone.replace(/\s/g, '')}`} className="inline-flex items-center rounded-lg px-2 py-3 text-sm font-semibold text-white underline-offset-4 hover:underline">
                    {phone}
                  </a>
                )}
              </div>
            </div>
          </div>
          <Faq />
        </div>
      </Container>
    </section>
  );
}
