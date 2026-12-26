import { Phone, MessageCircle, Clock } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { PageHeader } from '@/components/layout/PageHeader';
import { MEDIA } from '@/lib/media';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { loadProjects, loadSettings, phoneLinks } from '@/lib/site-data';
import { pageMeta } from '@/lib/seo/root-metadata';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbLd } from '@/lib/seo/structured-data';

export const revalidate = 60;

export const metadata = pageMeta(
  'Book a Site Visit',
  'Book a site visit to Green Paradise or request a call back from Vishthaw Promoters about DTCP approved villa plots in Chengalpattu.',
  '/enquire'
);

const NEXT = [
  { t: 'We call you back', d: 'A member of our team calls to understand the plot size, budget and timing you have in mind.' },
  { t: 'We fix a site visit', d: 'Pick a day that suits you. We show you the layout, the roads and the exact plots available.' },
  { t: 'You check the documents', d: 'Take the approvals and title documents home, or to your lawyer, before you decide anything.' },
];

export default async function EnquirePage() {
  const [projects, settings] = await Promise.all([loadProjects(), loadSettings()]);
  const phones = settings.contact?.phones ?? [];
  const { tel, wa } = phoneLinks(phones[0]);

  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Book a Site Visit', path: '/enquire' }])} />
      <PageHeader
        breadcrumb="Enquire"
        title="Book a site visit"
        description="Share a few details and our team will call you back to plan a free, guided visit to Green Paradise."
        image={MEDIA.entrance.src}
        imageSize={{ w: MEDIA.entrance.w, h: MEDIA.entrance.h }}
        imageAlt={MEDIA.entrance.alt}
      />
      <section className="bg-white py-16 md:py-24">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
            <EnquiryForm
              projects={projects.map((p) => ({ id: p.id, name: p.name }))}
              source="enquire"
              title="Your details"
              subtitle="Only your name and mobile number are required."
            />

            <div>
              <h2 className="h-card text-navy-900">What happens next</h2>
              <ol className="relative mt-8 space-y-8 before:absolute before:bottom-2 before:left-[19px] before:top-2 before:w-px before:border-l-2 before:border-dashed before:border-navy-900/20 before:bg-transparent">
                {NEXT.map((s, i) => (
                  <li key={s.t} data-reveal="up" style={{ ['--d' as string]: `${i * 100}ms` }} className="relative flex gap-5">
                    <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-900 font-display text-sm font-semibold text-gold-400 ring-4 ring-white">
                      {i + 1}
                    </span>
                    <div className="pt-1.5">
                      <p className="font-semibold text-navy-900">{s.t}</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-charcoal-700">{s.d}</p>
                    </div>
                  </li>
                ))}
              </ol>

              {tel && (
                <div className="relative mt-10 overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 to-navy-950 p-6 text-white sm:p-7">
                  <p className="font-display text-xl font-semibold">Prefer to talk now?</p>
                  {settings.contact?.hours && (
                    <p className="mt-2 flex items-center gap-2 text-sm text-ivory-100/60">
                      <Clock size={15} className="text-gold-400" /> {settings.contact.hours}
                    </p>
                  )}
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <a href={tel} className="flex items-center justify-center gap-2 rounded-lg bg-gold-500 py-3 text-sm font-semibold text-navy-950">
                      <Phone size={16} /> {phones[0]}
                    </a>
                    <a
                      href={wa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 rounded-lg bg-[#25D366] py-3 text-sm font-semibold text-white"
                    >
                      <MessageCircle size={16} /> WhatsApp
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
