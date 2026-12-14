'use client';

import { useEffect, useState } from 'react';
import Image from '@/components/ui/Img';
import { ArrowLeft, ArrowRight, CalendarCheck, Download, Globe2, MessageSquareText } from 'lucide-react';
import { useBrochureGate } from '@/components/brochures/useBrochureGate';
import type { BrochureListItem } from '@/components/brochures/BrochureLibrary';
import { NriSupport } from './NriSupport';
import { trackEvent } from '@/lib/analytics';
import { cn } from '@/lib/utils/cn';

const HIDE_KEY = 'vsProjectBarHidden';

/**
 * Bottom bar on a project page (like premium developer sites):
 * Enquire now · Book a site visit · [project logo] · Download brochure · NRI support.
 * Slides in after the first screen; can be tucked away with the arrow.
 */
export function ProjectActionBar({
  projectId,
  projectName,
  logo,
  brochure,
  phone,
  email,
}: {
  projectId: string;
  projectName: string;
  logo?: { src: string; w: number; h: number };
  brochure?: BrochureListItem | null;
  phone?: string;
  email?: string;
}) {
  const gate = useBrochureGate();
  const [shown, setShown] = useState(false);
  const [tucked, setTucked] = useState(false);
  const [nri, setNri] = useState(false);

  useEffect(() => {
    try {
      setTucked(sessionStorage.getItem(HIDE_KEY) === '1');
    } catch {}
    const onScroll = () => setShown(window.scrollY > 420);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle('has-project-bar', !tucked);
    return () => document.documentElement.classList.remove('has-project-bar');
  }, [tucked]);

  const tuck = (v: boolean) => {
    setTucked(v);
    try {
      sessionStorage.setItem(HIDE_KEY, v ? '1' : '0');
    } catch {}
  };
  const enquire = () => {
    trackEvent('project_bar_enquire', { project: projectId });
    window.dispatchEvent(new CustomEvent('vs:open-enquiry', { detail: { projectId } }));
  };
  const visit = () => {
    trackEvent('project_bar_visit', { project: projectId });
    const el = document.getElementById('enquire');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    else window.location.href = `/enquire?project=${encodeURIComponent(projectId)}`;
  };
  const download = () => {
    trackEvent('project_bar_brochure', { project: projectId });
    if (brochure) gate.open(brochure);
    else window.location.href = '/brochures';
  };
  const openNri = () => {
    trackEvent('project_bar_nri', { project: projectId });
    setNri(true);
  };

  const item = 'inline-flex items-center gap-2 whitespace-nowrap px-3 py-2 text-[13px] font-semibold uppercase tracking-[0.12em] text-navy-900 transition-colors hover:text-brand-600 xl:px-4';
  const visible = shown && !tucked;

  return (
    <>
      {/* ---------------- desktop ---------------- */}
      <div
        className={cn(
          'fixed inset-x-0 bottom-0 z-[120] hidden transition-transform duration-500 ease-premium lg:block',
          visible ? 'translate-y-0' : 'translate-y-[110%]'
        )}
        aria-hidden={!visible}
      >
        <div className="relative border-t border-navy-900/10 bg-white/95 shadow-[0_-18px_40px_-28px_rgba(13,40,68,0.55)] backdrop-blur-md">
          <div className="mx-auto grid h-[68px] max-w-[1180px] grid-cols-[1fr_auto_1fr] items-center px-6">
            <div className="flex items-center justify-end gap-1">
              <button type="button" onClick={enquire} className={item}>
                <MessageSquareText size={16} className="text-gold-600" /> Enquire now
              </button>
              <span aria-hidden className="h-5 w-px bg-navy-900/10" />
              <button type="button" onClick={visit} className={item}>
                <CalendarCheck size={16} className="text-gold-600" /> Book a site visit
              </button>
            </div>
            {/* raised logo tab */}
            <div className="relative mx-6 flex h-full w-[210px] items-end justify-center">
              <span className="absolute -top-7 left-1/2 flex h-[92px] w-[230px] -translate-x-1/2 items-center justify-center rounded-t-[22px] border border-b-0 border-navy-900/10 bg-white px-5 shadow-[0_-14px_30px_-22px_rgba(13,40,68,0.6)]">
                {logo ? (
                  <Image src={logo.src} alt={projectName} width={logo.w} height={logo.h} sizes="190px" unoptimized={logo.src.endsWith('.svg')} className="h-auto w-[190px]" />
                ) : (
                  <span className="font-serif text-xl font-semibold text-navy-900">{projectName}</span>
                )}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button type="button" onClick={download} className={item}>
                <Download size={16} className="text-gold-600" /> Download brochure
              </button>
              <span aria-hidden className="h-5 w-px bg-navy-900/10" />
              <button type="button" onClick={openNri} className={cn(item, 'text-[#C0392B] hover:text-[#a52f22]')}>
                <Globe2 size={16} /> NRI support
              </button>
              <button type="button" onClick={() => tuck(true)} aria-label="Hide this bar" className="ml-2 grid h-9 w-9 place-items-center rounded-full text-navy-900/60 transition-colors hover:bg-sand-100 hover:text-navy-900">
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>
      {/* tucked: small tab to bring it back */}
      <button
        type="button"
        onClick={() => tuck(false)}
        className={cn(
          'fixed bottom-6 right-0 z-[120] hidden items-center gap-2 rounded-l-xl bg-navy-900 py-3 pl-3 pr-4 text-xs font-semibold uppercase tracking-[0.12em] text-white shadow-soft transition-transform duration-500 lg:flex',
          shown && tucked ? 'translate-x-0' : 'translate-x-full'
        )}
        aria-label="Show quick actions"
      >
        <ArrowLeft size={16} className="text-gold-400" /> Quick actions
      </button>

      {/* ---------------- phones and tablets ---------------- */}
      <nav aria-label={`${projectName} quick actions`} className="fixed inset-x-0 bottom-0 z-[140] border-t border-navy-900/10 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_30px_-20px_rgba(13,40,68,0.5)] backdrop-blur-md lg:hidden">
        <div className="grid h-16 grid-cols-5 items-stretch">
          <MobileItem onClick={enquire} label="Enquire" Icon={MessageSquareText} />
          <MobileItem onClick={visit} label="Site visit" Icon={CalendarCheck} />
          <div className="relative flex items-end justify-center">
            <span className="absolute -top-5 flex h-[66px] w-[108px] items-center justify-center rounded-t-2xl border border-b-0 border-navy-900/10 bg-white px-2 shadow-[0_-10px_20px_-14px_rgba(13,40,68,0.6)]">
              {logo ? <Image src={logo.src} alt={projectName} width={logo.w} height={logo.h} sizes="98px" unoptimized={logo.src.endsWith('.svg')} className="h-auto w-[98px]" /> : null}
            </span>
          </div>
          <MobileItem onClick={download} label="Brochure" Icon={Download} />
          <MobileItem onClick={openNri} label="NRI" Icon={Globe2} accent />
        </div>
      </nav>

      <NriSupport open={nri} onClose={() => setNri(false)} projectName={projectName} phone={phone} email={email} />
      {gate.modal}
    </>
  );
}

function MobileItem({ onClick, label, Icon, accent }: { onClick: () => void; label: string; Icon: typeof Download; accent?: boolean }) {
  return (
    <button type="button" onClick={onClick} className={cn('flex flex-col items-center justify-center gap-1 text-[11px] font-semibold', accent ? 'text-[#C0392B]' : 'text-navy-900')}>
      <Icon size={19} className={accent ? '' : 'text-gold-600'} />
      {label}
    </button>
  );
}
