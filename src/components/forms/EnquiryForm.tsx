'use client';

import { useState } from 'react';
import { Loader2, CheckCircle2, ArrowRight, Lock } from 'lucide-react';
import { prefetchLeads, submitEnquiry } from '@/lib/leads-client';
import { isValidIndianMobile } from '@/lib/utils/phone';
import type { EnquirySource } from '@/lib/firebase/types';
import { cn } from '@/lib/utils/cn';

/**
 * Only id + name cross the server->client boundary - never the full Project
 * record. Firestore Timestamp fields (createdAt/updatedAt) aren't plain
 * objects, and Next.js warns (correctly) about passing those from a Server
 * Component into a Client Component like this form.
 */
export type ProjectOption = { id: string; name: string };

const inputClass =
  'peer w-full rounded-xl border border-navy-900/10 bg-sand-100/50 px-4 py-3 text-[15px] text-charcoal-900 placeholder:text-charcoal-500/80 transition-[border-color,background-color,box-shadow] duration-300 focus:border-brand-600 focus:bg-white focus:shadow-[0_0_0_4px_rgba(13,40,68,0.12)] focus:outline-none';

const labelClass = 'mb-2 block text-[13px] font-medium text-navy-800';

export function EnquiryForm({
  projects,
  source,
  defaultProjectId = '',
  title,
  subtitle,
  className,
}: {
  projects: ProjectOption[];
  source: EnquirySource;
  defaultProjectId?: string;
  title?: string;
  subtitle?: string;
  className?: string;
}) {
  const [values, setValues] = useState({
    name: '',
    mobileNumber: '',
    email: '',
    projectId: defaultProjectId,
    message: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  function set(field: keyof typeof values, value: string) {
    setValues((v) => ({ ...v, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: '' }));
  }

  function validate() {
    const next: Record<string, string> = {};
    if (!values.name.trim()) next.name = 'Please enter your name.';
    if (!isValidIndianMobile(values.mobileNumber))
      next.mobileNumber = 'Please enter a valid mobile number.';
    if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))
      next.email = 'Please enter a valid email address.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (status === 'sending') return;
    if (!validate()) return;

    setStatus('sending');
    try {
      // Only send a project id that is actually one of the listed projects.
      const projectId = projects.some((p) => p.id === values.projectId) ? values.projectId : '';
      await submitEnquiry({ ...values, projectId, source });
      setStatus('sent');
    } catch {
      // Raw Firebase errors are never shown to the visitor.
      setStatus('error');
    }
  }

  const shell = cn(
    'relative overflow-hidden rounded-3xl border border-navy-900/10 bg-white p-6 shadow-[0_30px_60px_-35px_rgba(13,40,68,0.45)] sm:p-9',
    className
  );

  if (status === 'sent') {
    return (
      <div className={cn(shell, 'text-center')}>
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gold-500/15">
          <CheckCircle2 className="text-gold-600" size={34} />
        </span>
        <h3 className="h-card mt-5 text-navy-900">Thank you{values.name ? `, ${values.name.trim().split(' ')[0]}` : ''}</h3>
        <p className="mt-3 text-charcoal-700">
          Your enquiry has reached our team. We&apos;ll call you back shortly.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} onFocusCapture={prefetchLeads} noValidate className={shell}>
      <div aria-hidden className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-gold-300 via-gold-500 to-gold-600" />
      {(title || subtitle) && (
        <div className="mb-7">
          {title && <h3 className="h-card text-navy-900">{title}</h3>}
          {subtitle && <p className="mt-2 text-sm leading-relaxed text-charcoal-700">{subtitle}</p>}
        </div>
      )}

      <div className="mb-5">
        <label htmlFor={`eq-name-${source}`} className={labelClass}>
          Full name
        </label>
        <input
          id={`eq-name-${source}`}
          autoComplete="name"
          className={inputClass}
          value={values.name}
          onChange={(e) => set('name', e.target.value)}
          placeholder="Your full name"
          aria-invalid={Boolean(errors.name)}
        />
        {errors.name && <p className="mt-1.5 text-sm text-red-600">{errors.name}</p>}
      </div>

      <div className="mb-5 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`eq-mobile-${source}`} className={labelClass}>
            Mobile number
          </label>
          <input
            id={`eq-mobile-${source}`}
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            className={inputClass}
            value={values.mobileNumber}
            onChange={(e) => set('mobileNumber', e.target.value)}
            placeholder="+91 00000 00000"
            aria-invalid={Boolean(errors.mobileNumber)}
          />
          {errors.mobileNumber && <p className="mt-1.5 text-sm text-red-600">{errors.mobileNumber}</p>}
        </div>
        <div>
          <label htmlFor={`eq-email-${source}`} className={labelClass}>
            Email <span className="font-normal text-charcoal-500">(optional)</span>
          </label>
          <input
            id={`eq-email-${source}`}
            type="email"
            autoComplete="email"
            className={inputClass}
            value={values.email}
            onChange={(e) => set('email', e.target.value)}
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email && <p className="mt-1.5 text-sm text-red-600">{errors.email}</p>}
        </div>
      </div>

      {projects.length > 0 && (
        <div className="mb-5">
          <label htmlFor={`eq-project-${source}`} className={labelClass}>
            Project of interest
          </label>
          <select
            id={`eq-project-${source}`}
            className={inputClass}
            value={values.projectId}
            onChange={(e) => set('projectId', e.target.value)}
          >
            <option value="">Any project</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="mb-6">
        <label htmlFor={`eq-message-${source}`} className={labelClass}>
          Message <span className="font-normal text-charcoal-500">(optional)</span>
        </label>
        <textarea
          id={`eq-message-${source}`}
          rows={4}
          className={`${inputClass} resize-y`}
          value={values.message}
          onChange={(e) => set('message', e.target.value)}
          placeholder="Plot size, budget, or a good day for a site visit."
        />
      </div>

      <button
        type="submit"
        disabled={status === 'sending'}
        className="group flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-7 py-4 text-[15px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(16,108,182,0.75)] transition-all duration-300 ease-premium hover:-translate-y-0.5 hover:bg-brand-700 disabled:translate-y-0 disabled:opacity-70"
      >
        {status === 'sending' ? (
          <>
            <Loader2 size={16} className="animate-spin" /> Sending…
          </>
        ) : (
          <>
            Request a call back
            <ArrowRight size={16} className="text-white transition-transform duration-300 group-hover:translate-x-1" />
          </>
        )}
      </button>

      {status === 'error' && (
        <p role="alert" className="mt-4 text-sm text-red-600">
          Something went wrong. Please try again, or call us directly.
        </p>
      )}

      <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-charcoal-500">
        <Lock size={13} className="mt-0.5 shrink-0" />
        By submitting, you agree to be contacted by Vishthaw Promoters about this enquiry.
      </p>
    </form>
  );
}
