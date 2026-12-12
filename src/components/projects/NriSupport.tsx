'use client';

import { Globe2, Mail, MessageCircle, Phone, Video, FileCheck2, Landmark, CalendarClock } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { WHATSAPP_DIGITS } from '@/lib/whatsapp';

const POINTS = [
  { Icon: Video, t: 'Live video site tour', d: 'Walk the layout with us on a WhatsApp video call, at a time that suits your time zone.' },
  { Icon: FileCheck2, t: 'Documents by email', d: 'Layout approval, title documents, EC and patta shared as PDFs for you or your lawyer to check.' },
  { Icon: Landmark, t: 'Pay from your NRE/NRO account', d: 'Bank transfers through normal banking channels, with receipts for every payment.' },
  { Icon: CalendarClock, t: 'Register without flying in', d: 'We guide you through registering by power of attorney if you cannot travel.' },
];

/** "NRI support" panel: how we help buyers living abroad, with direct contact. */
export function NriSupport({ open, onClose, projectName, phone, email }: { open: boolean; onClose: () => void; projectName: string; phone?: string; email?: string }) {
  const wa = WHATSAPP_DIGITS;
  const digits = (phone ?? '').replace(/\D/g, '');
  const call = digits.length === 10 ? `91${digits}` : digits;
  const text = encodeURIComponent(`Hi Vishthaw, I live abroad and I am interested in ${projectName}. Please share details and a time for a video tour.`);
  return (
    <Modal open={open} onClose={onClose} labelledBy="nri-title" sheet className="max-w-[560px] p-0">
      <div className="relative overflow-hidden bg-navy-950 px-7 pb-7 pt-8 text-white">
        <div aria-hidden className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gold-500/20 blur-3xl" />
        <span className="relative grid h-12 w-12 place-items-center rounded-xl bg-gold-500 text-navy-950">
          <Globe2 size={22} />
        </span>
        <h2 id="nri-title" className="relative mt-5 font-serif text-[28px] font-semibold leading-tight">
          Buying from abroad? <span className="italic text-gold-400">We make it simple.</span>
        </h2>
        <p className="relative mt-2 text-sm text-white/70">NRIs buy Vishthaw plots every year. Here is how we help you buy {projectName} from wherever you live.</p>
      </div>
      <ul className="grid gap-4 px-7 py-6 sm:grid-cols-2">
        {POINTS.map(({ Icon, t, d }) => (
          <li key={t} className="flex gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-navy-900 text-gold-400">
              <Icon size={17} />
            </span>
            <span>
              <span className="block text-sm font-semibold text-navy-900">{t}</span>
              <span className="mt-0.5 block text-[13px] leading-snug text-charcoal-700">{d}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="grid gap-3 border-t border-navy-900/10 px-7 py-6 sm:grid-cols-3">
        {wa && (
          <a href={`https://wa.me/${wa}?text=${text}`} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-lg bg-[#25D366] py-3 text-sm font-semibold text-white">
            <MessageCircle size={16} /> WhatsApp
          </a>
        )}
        {digits && (
          <a href={`tel:+${call}`} className="flex items-center justify-center gap-2 rounded-lg bg-brand-600 py-3 text-sm font-semibold text-white hover:bg-brand-700">
            <Phone size={16} /> +91 call
          </a>
        )}
        {email && (
          <a href={`mailto:${email}?subject=${encodeURIComponent(`NRI enquiry: ${projectName}`)}`} className="flex items-center justify-center gap-2 rounded-lg border-2 border-navy-900/15 py-3 text-sm font-semibold text-navy-900 hover:border-navy-900/40">
            <Mail size={16} /> Email
          </a>
        )}
      </div>
    </Modal>
  );
}
