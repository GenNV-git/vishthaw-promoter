'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ExternalLink, FileText, Loader2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { isValidIndianMobile } from '@/lib/utils/phone';
import type { BrochureListItem } from './BrochureLibrary';

/**
 * Collects a mobile number before revealing a brochure. No OTP.
 * Submits to the parent, which resolves it to a lead id server-side —
 * the number never reaches a URL or the client-side Firestore SDK.
 *
 * The brochure then opens as a PDF in a NEW TAB, not inside the website.
 * Browsers only allow a new tab straight from a tap/click, so the tab is
 * opened at the moment of submitting and pointed at the PDF once the
 * number is saved. If the browser blocks it anyway, the modal shows an
 * "Open brochure" button (a normal link) instead.
 */
export function MobileGateModal({
  brochure,
  open,
  onClose,
  onSubmit,
}: {
  brochure: BrochureListItem | null;
  open: boolean;
  onClose: () => void;
  /** Saves the number and returns the PDF link to open. */
  onSubmit: (mobile: string) => Promise<string>;
}) {
  const [mobile, setMobile] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  // Set when the PDF could not be opened automatically (pop-up blocked).
  const [readyUrl, setReadyUrl] = useState<string | null>(null);

  // Reset between openings so one brochure's error can't leak into the next.
  useEffect(() => {
    if (open) {
      setMobile('');
      setError(null);
      setSubmitting(false);
      setReadyUrl(null);
    }
  }, [open, brochure?.id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;

    if (!isValidIndianMobile(mobile)) {
      setError('Please enter a valid mobile number.');
      return;
    }

    setError(null);
    setSubmitting(true);
    // Open the tab now, while we still have the visitor's tap.
    let tab: Window | null = null;
    try {
      tab = window.open('', '_blank');
      if (tab) {
        tab.opener = null;
        tab.document.title = 'Opening brochure…';
        tab.document.body.style.cssText = 'margin:0;display:grid;place-items:center;height:100vh;background:#F9FAFB;color:#0D2844;font:15px system-ui,sans-serif';
        tab.document.body.textContent = 'Opening the Vishthaw brochure…';
      }
    } catch {
      tab = null;
    }
    try {
      const url = await onSubmit(mobile);
      if (tab && !tab.closed) {
        tab.location.replace(url);
        onClose();
      } else {
        // Pop-up blocked: let them open it with one more tap.
        setReadyUrl(url);
        setSubmitting(false);
      }
    } catch (err) {
      tab?.close();
      // Never surface a raw Firebase/network error to the visitor.
      setError(
        err instanceof Error && err.message !== 'LEAD_RESOLVE_FAILED'
          ? err.message
          : 'Something went wrong. Please try again.'
      );
      setSubmitting(false);
    }
  }

  const projectName = brochure?.projectName || brochure?.title || 'this project';

  return (
    <Modal open={open} onClose={onClose} labelledBy="brochure-gate-title">
      <h2
        id="brochure-gate-title"
        className="pr-8 font-display text-2xl font-semibold text-navy-900"
      >
        Explore {projectName}
      </h2>
      <span aria-hidden className="mt-4 flex items-center gap-1.5"><span className="h-1 w-10 rounded-full bg-navy-900" /><span className="h-1 w-4 rounded-full bg-gold-500" /></span>
      <p className="mt-4 text-sm text-charcoal-700">
        Enter your mobile number to access the complete project brochure.
      </p>

      {readyUrl ? (
        <div className="mt-6">
          <p className="flex items-center gap-2 text-sm text-navy-900">
            <FileText size={16} className="text-gold-600" /> Thank you. Your brochure is ready.
          </p>
          <a
            href={readyUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onClose()}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-6 py-3.5 text-[15px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(16,108,182,0.75)] hover:bg-brand-700 transition-transform duration-300 ease-premium hover:-translate-y-0.5"
          >
            Open brochure <ExternalLink size={15} />
          </a>
        </div>
      ) : (
      <form onSubmit={handleSubmit} className="mt-6" noValidate>
        <label htmlFor="brochure-mobile" className="sr-only">
          Mobile number
        </label>
        <div
          className={`flex items-center overflow-hidden rounded-lg border bg-sand-100/60 transition-colors ${
            error ? 'border-red-500/70' : 'border-navy-900/10 focus-within:border-brand-600 focus-within:bg-white'
          }`}
        >
          <span className="select-none border-r border-navy-900/10 px-4 py-3.5 text-sm font-semibold text-navy-900">
            +91
          </span>
          <input
            id="brochure-mobile"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            value={mobile}
            onChange={(e) => {
              setMobile(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Enter mobile number"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'brochure-mobile-error' : undefined}
            className="w-full bg-transparent px-4 py-3.5 text-[16px] text-navy-900 placeholder:text-charcoal-500/70 focus:outline-none"
          />
        </div>

        {error && (
          <p id="brochure-mobile-error" role="alert" className="mt-2 text-sm text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-6 py-3.5 text-[15px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(16,108,182,0.75)] hover:bg-brand-700 transition-transform duration-300 ease-premium hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-70"
        >
          {submitting ? (
            <>
              <Loader2 size={16} className="animate-spin" /> Opening…
            </>
          ) : (
            <>
              View Brochure <ArrowRight size={15} />
            </>
          )}
        </button>
      </form>
      )}

      <p className="mt-5 text-xs leading-relaxed text-charcoal-500">
        Your mobile number is collected to provide brochure access and relevant
        property communication. By continuing, you agree to our{' '}
        <Link href="/privacy" className="text-brand-600 underline underline-offset-2">
          Privacy Policy
        </Link>
        .
      </p>
    </Modal>
  );
}
