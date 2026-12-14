import Link from 'next/link';
import { TOOLS } from '@/lib/tools';
import { ArrowRight, ArrowUpRight, Clock, Facebook, Instagram, Linkedin, Mail, MapPin, Phone, Youtube } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import type { SiteSettings } from '@/lib/firebase/types';
import { DEVELOPER, SITE_NAME, SITE_TAGLINE } from '@/lib/site-config';
import { BRANCH_OFFICE } from '@/lib/company';
import { StarScatter } from '@/components/brand/StarScatter';

const EXPLORE = [
  { href: '/projects', label: 'Projects' },
  { href: '/amenities', label: 'Amenities' },
  { href: '/brochures', label: 'Brochures' },
  { href: '/about', label: 'About us' },
  { href: '/founder', label: 'Our founder' },
  { href: '/guides/vastu-west-facing-homes', label: 'Vastu guide' },
  { href: '/contact', label: 'Contact us' },
  { href: '/enquire', label: 'Book a site visit' },
];

/**
 * Footer: a blue "book a visit" strip on top, then four columns on deep
 * navy with the chevron texture. Contact details come from Site Settings.
 */
export function Footer({
  settings,
  projects = [],
}: {
  settings?: SiteSettings | null;
  projects?: { id: string; name: string }[];
}) {
  const contact = settings?.contact;
  const social = settings?.social;
  const socials = [
    { href: social?.facebook, label: 'Facebook', Icon: Facebook },
    { href: social?.instagram, label: 'Instagram', Icon: Instagram },
    { href: social?.linkedin, label: 'LinkedIn', Icon: Linkedin },
    { href: social?.youtube, label: 'YouTube', Icon: Youtube },
  ].filter((s) => s.href);

  return (
    <footer className="relative isolate overflow-hidden bg-[#0b223d] text-white/70">
      <StarScatter tone="light" seed={41} className="absolute inset-0 -z-10" />
      <div aria-hidden className="absolute -left-40 top-0 -z-10 h-[420px] w-[420px] rounded-full bg-gold-500/[0.07] blur-3xl" />

      {/* top strip */}
      <div className="relative isolate bg-[#0e61a4]">
        <StarScatter tone="light" seed={43} spacing={80} minSize={10} maxSize={18} className="absolute inset-0 -z-10" />
        <Container className="flex flex-col items-start justify-between gap-5 py-8 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-2xl font-semibold text-white">Ready to see Green Paradise?</p>
            <p className="mt-1 text-sm text-white/85">Free guided site visits, any day that suits your family.</p>
          </div>
          <Link
            href="/enquire"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-white px-6 py-3.5 text-[15px] font-semibold text-brand-600 shadow-[0_10px_24px_-12px_rgba(0,0,0,0.35)] transition-all hover:-translate-y-0.5 hover:bg-gold-400 hover:text-navy-950"
          >
            Book a site visit <ArrowRight size={17} />
          </Link>
        </Container>
      </div>

      <Container className="pb-10 pt-14">
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-[1.25fr_0.7fr_0.85fr_1.05fr_1.25fr] lg:gap-x-8">
          {/* brand */}
          <div className="col-span-2 lg:col-span-1">
            <Link href="/" aria-label="Vishthaw Promoters home" className="inline-block">
              {/* transparent logo with white lettering, for the navy footer */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/vishthaw-logo-light.png" alt="Vishthaw Promoters" width={400} height={87} className="h-12 w-auto" />
            </Link>
            <p className="mt-6 max-w-xs text-sm leading-relaxed">
              DTCP approved residential layouts with clear titles and ready infrastructure. Trusted by 2,500+ families since 2008.
            </p>
            {socials.length > 0 && (
              <div className="mt-6 flex gap-2.5">
                {socials.map(({ href, label, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="grid h-10 w-10 place-items-center rounded-lg bg-white/10 text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-gold-500 hover:text-navy-950"
                  >
                    <Icon size={17} />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* explore */}
          <div>
            <p className="font-display text-lg font-semibold text-white">Explore</p>
            <span aria-hidden className="mt-2 block h-0.5 w-10 bg-gold-500" />
            <ul className="mt-5 space-y-3 text-sm">
              {EXPLORE.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="transition-colors hover:text-gold-400">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* projects */}
          <div>
            <p className="font-display text-lg font-semibold text-white">Projects</p>
            <span aria-hidden className="mt-2 block h-0.5 w-10 bg-gold-500" />
            <ul className="mt-5 space-y-3 text-sm">
              {projects.slice(0, 5).map((p) => (
                <li key={p.id}>
                  <Link href={`/projects/${p.id}`} className="group inline-flex items-center gap-1.5 transition-colors hover:text-gold-400">
                    {p.name}
                    <ArrowUpRight size={13} className="opacity-0 transition-opacity group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/projects#completed" className="transition-colors hover:text-gold-400">
                  Completed projects
                </Link>
              </li>
            </ul>
          </div>

          {/* calculators & tools */}
          <div className="col-span-2 sm:col-span-1">
            <p className="font-display text-lg font-semibold text-white">Calculators &amp; tools</p>
            <span aria-hidden className="mt-2 block h-0.5 w-10 bg-gold-500" />
            <ul className="mt-5 space-y-3 text-sm">
              {TOOLS.map((t) => (
                <li key={t.slug}>
                  <Link href={t.href} className="transition-colors hover:text-gold-400">
                    {t.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* contact */}
          <div className="col-span-2 lg:col-span-1">
            <p className="font-display text-lg font-semibold text-white">Get in touch</p>
            <span aria-hidden className="mt-2 block h-0.5 w-10 bg-gold-500" />
            <ul className="mt-5 space-y-3.5 text-sm">
              {contact?.phones?.map((ph) => (
                <li key={ph}>
                  <a href={`tel:${ph.replace(/\s/g, '')}`} className="flex items-center gap-3 transition-colors hover:text-gold-400">
                    <Phone size={15} className="shrink-0 text-gold-400" /> {ph}
                  </a>
                </li>
              ))}
              {contact?.email && (
                <li>
                  <a href={`mailto:${contact.email}`} className="flex items-center gap-3 break-words transition-colors hover:text-gold-400">
                    <Mail size={15} className="shrink-0 text-gold-400" /> {contact.email.replace('@', '​@')}
                  </a>
                </li>
              )}
              {contact?.address && (
                <li className="flex items-start gap-3">
                  <MapPin size={15} className="mt-0.5 shrink-0 text-gold-400" />
                  <span>
                    <span className="block text-[11px] uppercase tracking-[0.14em] text-white/45">Head office</span>
                    {contact.address}
                  </span>
                </li>
              )}
              <li className="flex items-start gap-3">
                <MapPin size={15} className="mt-0.5 shrink-0 text-gold-400" />
                <span>
                  <span className="block text-[11px] uppercase tracking-[0.14em] text-white/45">{contact?.address ? 'Branch office' : 'Office'}</span>
                  {BRANCH_OFFICE}
                </span>
              </li>
              {contact?.hours && (
                <li className="flex items-start gap-3">
                  <Clock size={15} className="mt-0.5 shrink-0 text-gold-400" /> {contact.hours}
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-7 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE_NAME}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href="/privacy" className="transition-colors hover:text-gold-400">
              Privacy policy
            </Link>
            <span className="text-gold-400">{SITE_TAGLINE}</span>
            {DEVELOPER && (
              <a href={DEVELOPER.url} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-gold-400">
                Website by {DEVELOPER.name}
              </a>
            )}
          </div>
        </div>
      </Container>
    </footer>
  );
}
