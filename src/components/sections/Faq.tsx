import { JsonLd } from '@/components/seo/JsonLd';
import { faqLd } from '@/lib/seo/structured-data';
import { Plus } from 'lucide-react';

export const FAQS = [
  {
    q: 'Who is Vishthaw Promoters?',
    a: 'Vishthaw Promoters is a Chennai-based real estate developer that has specialised in residential layout development across Tamil Nadu since 2008. We have completed more than 33 projects and served over 2,500 families. Our largest project covers 43 acres.',
  },
  {
    q: 'What does DTCP approval mean for my plot?',
    a: 'The Directorate of Town and Country Planning checks that a layout meets planning rules: road widths, open space and access. An approved layout means you can register the plot and later apply for permission to build without disputes over the layout itself.',
  },
  {
    q: 'What plot sizes are available at Green Paradise?',
    a: 'Villa plots at Green Paradise, Sri Ramakrishna Nagar, range from 875 to 2,400 sq ft. Availability changes quickly, so call or send an enquiry for the current list and prices.',
  },
  {
    q: 'Can I get a bank loan for a plot?',
    a: 'Most banks offer plot loans on approved layouts. We share the approval copies, layout plan and title documents your bank will ask for, and answer any questions your bank has about the layout.',
  },
  {
    q: 'Which documents will I see before buying?',
    a: 'The layout approval, the parent and title documents, a recent encumbrance certificate and the patta. We go through each one with you before you commit.',
  },
  {
    q: 'How do I visit the site?',
    a: 'Call, message us on WhatsApp or fill in the enquiry form with a day that suits you. A member of our team meets you at the Green Paradise entrance arch and walks the layout with you.',
  },
  {
    q: 'Can people living outside Tamil Nadu or abroad buy?',
    a: 'Yes. Indian citizens anywhere, and NRIs, can buy residential plots. We can share documents by email and arrange registration around your visit.',
  },
];

/** Accessible accordion built on native <details>, as white cards with a blue toggle. */
export function Faq({ items = FAQS }: { items?: { q: string; a: string }[] }) {
  return (
    <div className="space-y-3">
      <JsonLd data={faqLd(items)} />
      {items.map((f, i) => (
        <details
          key={f.q}
          className="faq group rounded-2xl border border-navy-900/10 bg-white px-5 shadow-[0_10px_24px_-22px_rgba(13,40,68,0.6)] transition-colors open:border-gold-500/60 sm:px-6"
          data-reveal="up"
          style={{ ['--d' as string]: `${i * 50}ms` }}
        >
          <summary className="flex items-center justify-between gap-6 py-4 sm:py-5">
            <span className="font-display text-[17px] font-semibold leading-snug text-navy-900 transition-colors group-open:text-navy-900 group-hover:text-navy-900 sm:text-lg">
              {f.q}
            </span>
            <span className="faq-icon grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-navy-900 text-gold-400 transition-transform duration-300 ease-premium">
              <Plus size={16} />
            </span>
          </summary>
          <p className="-mt-1 pb-5 pr-6 leading-relaxed text-charcoal-700">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
