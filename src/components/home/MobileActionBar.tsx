'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Phone, MessageCircle, CalendarCheck } from 'lucide-react';
import { WHATSAPP_DIGITS } from '@/lib/whatsapp';

/**
 * Bottom action bar on phones and small tablets. Call uses the first phone in
 * Admin -> Site Settings; WhatsApp uses the WhatsApp number (src/lib/whatsapp.ts).
 */
export function MobileActionBar({ phone }: { phone?: string }) {
  const tel = phone?.replace(/\s/g, '');
  const wa = WHATSAPP_DIGITS;
  const pathname = usePathname();
  // A project page has its own bar (enquire, visit, brochure, NRI support).
  if (pathname && /^\/projects\/[^/]+\/?$/.test(pathname)) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-[140] border-t border-navy-900/10 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_30px_-20px_rgba(13,40,68,0.5)] backdrop-blur-md lg:hidden">
      <div className={`grid h-16 ${phone ? 'grid-cols-3' : 'grid-cols-1'}`}>
        {phone && (
          <>
            <a
              href={`tel:${tel}`}
              className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-navy-900"
            >
              <Phone size={18} className="text-gold-600" />
              Call
            </a>
            <a
              href={`https://wa.me/${wa}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center justify-center gap-1 border-x border-navy-900/10 text-[11px] font-semibold text-navy-900"
            >
              <MessageCircle size={18} className="text-[#25D366]" />
              WhatsApp
            </a>
          </>
        )}
        <Link
          href="/enquire"
          className="flex flex-col items-center justify-center gap-1 bg-brand-600 text-[11px] font-semibold text-white"
        >
          <CalendarCheck size={18} />
          Book a visit
        </Link>
      </div>
    </div>
  );
}
