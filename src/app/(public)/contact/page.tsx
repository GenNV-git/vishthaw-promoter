import { Phone, Mail, MapPin, Clock, MessageCircle, Navigation } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { PageHeader } from '@/components/layout/PageHeader';
import { MEDIA } from '@/lib/media';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { SectionIntro } from '@/components/sections/SectionIntro';
import { Faq } from '@/components/sections/Faq';
import { loadProjects, loadSettings, phoneLinks } from '@/lib/site-data';
import { pageMeta } from '@/lib/seo/root-metadata';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbLd } from '@/lib/seo/structured-data';
import { BRANCH_OFFICE, GREEN_PARADISE_DIRECTIONS_URL } from '@/lib/company';
import { WHATSAPP_NUMBER } from '@/lib/whatsapp';

export const revalidate = 60;

export const metadata = pageMeta(
  'Contact Us – Chennai and Maraimalai Nagar Offices',
  'Call, WhatsApp, email or visit the Vishthaw Promoters team in Maraimalai Nagar to ask about Green Paradise plots or book a site visit.',
  '/contact'
);

export default async function ContactPage() {
  const [settings, projects] = await Promise.all([loadSettings(), loadProjects()]);
  const contact = settings.contact;
  const phones = contact?.phones ?? [];
  const { tel, wa } = phoneLinks(phones[0]);
  const directions = GREEN_PARADISE_DIRECTIONS_URL;

  const cards = [
    tel && { Icon: Phone, k: 'Call us', v: phones[0], href: tel },
    wa && { Icon: MessageCircle, k: 'WhatsApp', v: WHATSAPP_NUMBER, href: wa, external: true },
    contact?.email && { Icon: Mail, k: 'Email', v: contact.email, href: `mailto:${contact.email}` },
    directions && { Icon: Navigation, k: 'Visit the site', v: 'Directions to Green Paradise', href: directions, external: true },
  ].filter(Boolean) as { Icon: typeof Phone; k: string; v: string; href: string; external?: boolean }[];

  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }])} />
      <PageHeader
        breadcrumb="Contact Us"
        title="Contact Vishthaw Promoters"
        description="Call, message or drop by. Tell us what you are looking for and we will take it from there."
        image={MEDIA.entrance.src}
        imageSize={{ w: MEDIA.entrance.w, h: MEDIA.entrance.h }}
        imageAlt={MEDIA.entrance.alt}
      />

      {cards.length > 0 && (
        <section className="relative z-10 bg-white pt-10 md:pt-14">
          <Container>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {cards.map(({ Icon, k, v, href, external }, i) => (
                <a
                  key={k}
                  href={href}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  data-reveal="up"
                  style={{ ['--d' as string]: `${i * 70}ms` }}
                  className="group rounded-2xl border border-navy-900/10 bg-white p-4 shadow-[0_14px_34px_-26px_rgba(13,40,68,0.7)] transition-all duration-500 ease-premium hover:-translate-y-1 hover:border-brand-600/40 hover:shadow-soft sm:p-6"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 transition-colors group-hover:bg-gold-500">
                    <Icon size={19} className="text-gold-400 transition-colors group-hover:text-navy-950" />
                  </span>
                  <p className="mt-4 text-xs text-charcoal-500">{k}</p>
                  <p className="mt-0.5 break-words text-sm font-semibold text-navy-900 sm:text-[15px]">{v}</p>
                </a>
              ))}
            </div>
          </Container>
        </section>
      )}

      <section className="relative overflow-hidden bg-white py-16 md:py-24">
        <div aria-hidden className="bg-dots pointer-events-none absolute -right-20 top-10 h-72 w-72 opacity-60" />
        <Container className="relative">
          <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            <EnquiryForm
              projects={projects.map((p) => ({ id: p.id, name: p.name }))}
              source="contact"
              title="Send us a message"
              subtitle="Leave your details and our team will call you back."
            />

            <div>
              <SectionIntro eyebrow="Offices" title="Reach us directly" />
              <ul className="mt-7 space-y-4 text-charcoal-700">
                {phones.map((ph) => (
                  <li key={ph}>
                    <a href={`tel:${ph.replace(/\s/g, '')}`} className="flex items-center gap-3.5 transition-colors hover:text-brand-700">
                      <Phone size={18} className="shrink-0 text-gold-600" /> {ph}
                    </a>
                  </li>
                ))}
                {contact?.address && (
                  <li className="flex items-start gap-3.5">
                    <MapPin size={18} className="mt-0.5 shrink-0 text-gold-600" />
                    <span>
                      <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-gold-600">Head office</span>
                      {contact.address}
                    </span>
                  </li>
                )}
                <li className="flex items-start gap-3.5">
                  <MapPin size={18} className="mt-0.5 shrink-0 text-gold-600" />
                  <span>
                    <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-gold-600">{contact?.address ? 'Branch office' : 'Office'}</span>
                    {BRANCH_OFFICE}
                  </span>
                </li>
                <li className="flex items-start gap-3.5">
                  <MapPin size={18} className="mt-0.5 shrink-0 text-gold-600" />
                  <span>
                    <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-gold-600">Site</span>
                    Green Paradise, Sri Ramakrishna Nagar, Thimmavaram, Chengalpattu
                  </span>
                </li>
                {contact?.hours && (
                  <li className="flex items-start gap-3.5">
                    <Clock size={18} className="mt-0.5 shrink-0 text-gold-600" /> {contact.hours}
                  </li>
                )}
              </ul>

              {contact?.mapEmbedUrl && (
                <div data-reveal="up" className="mt-9 overflow-hidden rounded-3xl border-4 border-white shadow-soft ring-1 ring-navy-900/10">
                  <iframe
                    src={contact.mapEmbedUrl}
                    title="Green Paradise location map"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-[300px] w-full border-0 sm:h-[340px]"
                  />
                </div>
              )}
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-sand-100 py-20 md:py-28">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20">
            <SectionIntro eyebrow="FAQ" title="Before you call" text="Answers to the questions we hear most often." />
            <Faq />
          </div>
        </Container>
      </section>
    </>
  );
}
