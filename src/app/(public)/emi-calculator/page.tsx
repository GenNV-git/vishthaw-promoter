import { ArrowDownToLine, CalendarRange, Percent } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { PageHeader } from '@/components/layout/PageHeader';
import { IconTile } from '@/components/ui/IconTile';
import { EmiCalculator } from '@/components/emi/EmiCalculator';
import { emi, inr, inrWords } from '@/components/emi/emi-math';
import { SectionIntro } from '@/components/sections/SectionIntro';
import { Faq } from '@/components/sections/Faq';
import { CtaBand } from '@/components/sections/CtaBand';
import { loadSettings } from '@/lib/site-data';
import { pageMeta } from '@/lib/seo/root-metadata';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbLd } from '@/lib/seo/structured-data';

export const revalidate = 60;

export const metadata = pageMeta(
  'Plot Loan EMI Calculator',
  'Work out the monthly EMI, total interest and year-by-year repayment for a plot loan. Free, instant and private.',
  '/emi-calculator'
);

const EMI_FAQS = [
  {
    q: 'What is an EMI?',
    a: 'An equated monthly instalment is the fixed amount you repay every month. Each instalment covers that month’s interest and pays off part of the loan itself.',
  },
  {
    q: 'Will my bank charge exactly this EMI?',
    a: 'Treat it as a close estimate. Your lender’s final rate, processing fees, insurance and whether the rate is fixed or floating can all change the actual figure.',
  },
  {
    q: 'Why does most of my early EMI go to interest?',
    a: 'Interest is charged on the amount you still owe, which is highest at the start. As the balance falls, more of each EMI goes to the principal. The yearly breakdown above shows this shift.',
  },
  {
    q: 'Is a longer tenure better?',
    a: 'A longer tenure lowers the monthly EMI but raises the total interest you pay. Move the tenure slider and compare the “Total interest” figure to see the trade-off.',
  },
  {
    q: 'Do you store the numbers I enter?',
    a: 'No. The calculator runs entirely in your browser and nothing you type is sent to us.',
  },
];

export default async function EmiCalculatorPage() {
  const settings = await loadSettings();

  // A worked example, computed rather than typed so it is always right.
  const P = 1_000_000;
  const R = 9;
  const N = 120;
  const ex = emi(P, R, N);

  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Tools', path: '/tools' }, { name: 'Plot Loan EMI Calculator', path: '/emi-calculator' }])} />
      <PageHeader
        breadcrumb="EMI Calculator"
        title="Plot loan EMI calculator"
        description="See your monthly instalment, the total interest and how the loan reduces year by year. Move the sliders or type your own numbers."
        visual={<EmiGraphic />}
      />

      <section className="bg-white py-12 md:py-20">
        <Container>
          <EmiCalculator />
        </Container>
      </section>

      {/* How it works */}
      <section className="bg-white py-20 md:py-28">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
            <SectionIntro
              eyebrow="The maths"
              title="How your EMI is worked out"
              text="Banks use the same standard formula. It spreads the loan and its interest into equal monthly payments over the tenure you choose."
            />
            <div data-reveal="up" className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 to-navy-950 p-6 text-white sm:p-9">
              <p className="text-xs font-medium text-gold-300">The formula</p>
              <p className="mt-4 overflow-x-auto whitespace-nowrap font-display text-xl sm:text-2xl">
                EMI = P × r × (1 + r)<sup>n</sup> ÷ ((1 + r)<sup>n</sup> − 1)
              </p>
              <dl className="mt-7 grid gap-4 text-sm sm:grid-cols-3">
                {[
                  { k: 'P', v: 'The loan amount' },
                  { k: 'r', v: 'Monthly interest rate: yearly rate ÷ 12 ÷ 100' },
                  { k: 'n', v: 'Number of monthly instalments' },
                ].map((x) => (
                  <div key={x.k} className="border-l-2 border-gold-500/60 pl-3">
                    <dt className="font-display text-lg text-gold-300">{x.k}</dt>
                    <dd className="mt-1 leading-relaxed text-ivory-100/70">{x.v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-8 rounded-2xl bg-ivory-100/[0.06] p-5 text-sm leading-relaxed text-ivory-100/80">
                <span className="font-semibold text-ivory-100">Example:</span> a loan of {inrWords(P)} at {R}% a year for{' '}
                {N / 12} years works out to an EMI of about <span className="font-semibold text-gold-300">{inr(ex)}</span>, and{' '}
                {inr(ex * N - P)} in interest over the full term.
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Levers */}
      <section className="bg-sand-100 py-20 md:py-28">
        <Container>
          <SectionIntro center eyebrow="Smart borrowing" title="Three ways to bring your EMI down" />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              {
                Icon: ArrowDownToLine,
                t: 'Pay more upfront',
                d: 'A larger down payment means a smaller loan, which lowers both the EMI and the total interest. Try the “By plot price” tab.',
              },
              {
                Icon: CalendarRange,
                t: 'Choose the tenure carefully',
                d: 'Stretching the loan lowers each EMI but adds interest overall. Pick the shortest tenure whose EMI sits comfortably in your budget.',
              },
              {
                Icon: Percent,
                t: 'Compare lender rates',
                d: 'Even half a percent makes a visible difference over 15 or 20 years. Check offers from more than one bank before you sign.',
              },
            ].map(({ Icon, t, d }, i) => (
              <div
                key={t}
                data-reveal="up"
                style={{ ['--d' as string]: `${i * 90}ms` }}
                className="rounded-3xl border border-navy-900/10 bg-white p-7 transition-all duration-500 ease-premium hover:-translate-y-1 hover:shadow-soft"
              >
                <IconTile>
                  <Icon size={22} strokeWidth={1.7} />
                </IconTile>
                <h3 className="h-card mt-6 text-navy-900">{t}</h3>
                <p className="mt-2.5 leading-relaxed text-charcoal-700">{d}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-white py-20 md:py-28">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20">
            <SectionIntro eyebrow="FAQ" title="EMI questions" text="Quick answers about plot loans and how this calculator works." />
            <Faq items={EMI_FAQS} />
          </div>
        </Container>
      </section>

      <CtaBand
        phones={settings.contact?.phones ?? []}
        title="Found a comfortable EMI? Come and see the plot."
        text="Book a site visit, or call us to talk through plot sizes and prices."
      />
    </>
  );
}

/** Header drawing: a loan donut split into principal (blue) and interest (yellow). */
function EmiGraphic() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[360px]">
      <div aria-hidden className="bg-dots absolute inset-0 rounded-full [mask-image:radial-gradient(closest-side,#000,transparent)]" />
      <svg viewBox="0 0 200 200" className="relative h-full w-full -rotate-90" aria-hidden>
        <circle cx="100" cy="100" r="70" fill="none" stroke="#EEEAE1" strokeWidth="26" />
        <circle cx="100" cy="100" r="70" fill="none" stroke="#0D2844" strokeWidth="26" strokeDasharray="286 440" />
        <circle cx="100" cy="100" r="70" fill="none" stroke="#F9C51F" strokeWidth="26" strokeDasharray="140 440" strokeDashoffset="-290" />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <span>
          <span className="block font-display text-5xl font-semibold text-navy-900">₹</span>
          <span className="block text-sm font-semibold text-navy-900">Monthly EMI</span>
        </span>
      </div>
      <span className="anim-float absolute left-0 top-6 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-navy-900 shadow-soft">● Principal</span>
      <span className="anim-float-slow absolute bottom-8 right-0 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-gold-600 shadow-soft">● Interest</span>
    </div>
  );
}
