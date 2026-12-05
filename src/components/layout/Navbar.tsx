'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CalendarCheck, ChevronDown, ChevronRight, Menu, MessageCircle, Phone, X } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { cn } from '@/lib/utils/cn';
import { TOOLS } from '@/lib/tools';
import { ToolIcon } from '@/components/tools/ToolIcon';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/projects', label: 'Projects' },
  { href: '/amenities', label: 'Amenities' },
  { href: '/brochures', label: 'Brochures' },
  { href: '/about', label: 'About Us' },
  { href: '/tools', label: 'Tools' },
  { href: '/contact', label: 'Contact' },
];

const LOGO = '/brand/vishthaw-logo.png';

/**
 * Site header: one white bar with the logo, links and the blue
 * "Book a site visit" button. Phones get a call button and a slide-in menu.
 */
export function Navbar({
  logoUrl: _logoUrl,
  phone,
  email: _email,
  social: _social,
}: {
  logoUrl?: string;
  phone?: string;
  email?: string;
  social?: { facebook?: string; instagram?: string; youtube?: string };
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setMenuOpen(false), [pathname]);

  useEffect(() => {
    const { overflow } = document.body.style;
    document.body.style.overflow = menuOpen ? 'hidden' : overflow;
    return () => {
      document.body.style.overflow = overflow;
    };
  }, [menuOpen]);

  const tel = phone?.replace(/\s/g, '');
  const wa = phone?.replace(/[^0-9]/g, '');
  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : href === '/tools' ? pathname.startsWith('/tools') || pathname.startsWith('/emi-calculator') : pathname.startsWith(href);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-[150]">
        {/* main bar */}
        <div className={cn('border-b bg-white/95 backdrop-blur-md transition-shadow duration-500', scrolled ? 'border-navy-900/10 shadow-[0_10px_30px_-20px_rgba(13,40,68,0.45)]' : 'border-transparent')}>
          <Container>
            <div className="flex h-[72px] items-center justify-between gap-6 lg:h-[78px]">
              <Link href="/" className="flex shrink-0 items-center" aria-label="Vishthaw Promoters home">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={LOGO} alt="Vishthaw Promoters" width={400} height={87} className="h-9 w-auto sm:h-10 lg:h-11" />
              </Link>

              <nav className="hidden items-center gap-1 lg:flex">
                {NAV_LINKS.map((link) => {
                  const active = isActive(link.href);
                  const cls = cn(
                    'relative inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-2 text-[14.5px] font-medium transition-colors xl:px-3.5 xl:text-[15px]',
                    active ? 'text-brand-600' : 'text-navy-900 hover:bg-sand-100 hover:text-brand-600'
                  );
                  const dot = <span className={cn('absolute bottom-0.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-gold-500 transition-transform duration-300', active ? 'scale-100' : 'scale-0')} />;
                  if (link.href === '/tools') {
                    return (
                      <div key={link.href} className="group/tools relative">
                        <Link href={link.href} className={cls} aria-haspopup="true">
                          {link.label} <ChevronDown size={14} className="transition-transform duration-300 group-hover/tools:rotate-180" />
                          {dot}
                        </Link>
                        {/* calculators menu (hover / keyboard focus) */}
                        <div className="invisible absolute left-1/2 top-full z-50 w-[560px] -translate-x-1/2 translate-y-2 pt-3 opacity-0 transition-all duration-300 group-focus-within/tools:visible group-focus-within/tools:translate-y-0 group-focus-within/tools:opacity-100 group-hover/tools:visible group-hover/tools:translate-y-0 group-hover/tools:opacity-100">
                          <div className="overflow-hidden rounded-2xl border border-navy-900/10 bg-white shadow-[0_30px_60px_-24px_rgba(13,40,68,0.45)]">
                            <p className="border-b border-navy-900/10 bg-sand-100 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-700">Calculators & tools</p>
                            <ul className="grid grid-cols-2 gap-1 p-2">
                              {TOOLS.map((t) => (
                                <li key={t.slug}>
                                  <Link href={t.href} className="group/item flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-sand-100">
                                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-navy-900 text-gold-400 transition-colors group-hover/item:bg-gold-500 group-hover/item:text-navy-950">
                                      <ToolIcon icon={t.icon} size={17} />
                                    </span>
                                    <span className="text-sm font-medium leading-snug text-navy-900">{t.title}</span>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    );
                  }
                  return (
                    <Link key={link.href} href={link.href} className={cls}>
                      {link.label}
                      {dot}
                    </Link>
                  );
                })}
              </nav>

              <div className="flex items-center gap-2">
                <Link
                  href="/enquire"
                  className="hidden items-center gap-2 whitespace-nowrap rounded-lg bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(16,108,182,0.75)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-700 sm:inline-flex"
                >
                  <CalendarCheck size={16} /> Book a site visit
                </Link>
                {phone && (
                  <a href={`tel:${tel}`} aria-label={`Call ${phone}`} className="grid h-11 w-11 place-items-center rounded-lg bg-sand-100 text-navy-900 ring-1 ring-navy-900/10 sm:hidden">
                    <Phone size={19} />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setMenuOpen((v) => !v)}
                  aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                  aria-expanded={menuOpen}
                  className="grid h-11 w-11 place-items-center rounded-lg bg-navy-900 text-white lg:hidden"
                >
                  {menuOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
              </div>
            </div>
          </Container>
        </div>
      </header>

      {/* mobile menu: slides in from the right */}
      <div className={cn('fixed inset-0 z-[160] lg:hidden', menuOpen ? 'pointer-events-auto' : 'pointer-events-none')} aria-hidden={!menuOpen}>
        <div onClick={() => setMenuOpen(false)} className={cn('absolute inset-0 bg-navy-950/50 backdrop-blur-sm transition-opacity duration-500', menuOpen ? 'opacity-100' : 'opacity-0')} />
        <div className={cn('absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col overflow-y-auto bg-white shadow-2xl transition-transform duration-500 ease-premium', menuOpen ? 'translate-x-0' : 'translate-x-full')}>
          <div className="bg-chevrons flex items-center justify-between border-b border-navy-900/10 px-5 py-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={LOGO} alt="Vishthaw Promoters" width={400} height={87} className="h-9 w-auto" />
            <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu" className="grid h-10 w-10 place-items-center rounded-lg bg-navy-900 text-white">
              <X size={19} />
            </button>
          </div>
          <nav className="flex flex-col px-3 py-4">
            {NAV_LINKS.map((link, i) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  style={{ transitionDelay: menuOpen ? `${60 + i * 40}ms` : '0ms' }}
                  className={cn(
                    'flex items-center justify-between rounded-xl px-4 py-3.5 font-display text-xl font-semibold transition-all duration-500',
                    active ? 'bg-navy-900 text-white' : 'text-navy-900 hover:bg-sand-100',
                    menuOpen ? 'translate-x-0 opacity-100' : 'translate-x-6 opacity-0'
                  )}
                >
                  {link.label}
                  <ChevronRight size={18} className={active ? 'text-gold-400' : 'text-gold-600/60'} />
                </Link>
              );
            })}
          </nav>
          <div className="mt-auto space-y-3 border-t border-navy-900/10 p-5">
            <Link href="/enquire" className="flex items-center justify-center gap-2 rounded-lg bg-brand-600 py-3.5 font-semibold text-white">
              <CalendarCheck size={18} /> Book a site visit
            </Link>
            {phone && (
              <div className="grid grid-cols-2 gap-3">
                <a href={`tel:${tel}`} className="flex items-center justify-center gap-2 rounded-lg border-2 border-brand-600 py-3 text-sm font-semibold text-brand-600">
                  <Phone size={16} /> Call
                </a>
                <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-lg bg-[#25D366] py-3 text-sm font-semibold text-white">
                  <MessageCircle size={16} /> WhatsApp
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
