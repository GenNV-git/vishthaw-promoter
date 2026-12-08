import type * as Leads from '@/lib/firebase/leads';
import type * as Visits from '@/lib/firebase/analytics';

/*
 * Form helpers for the public pages. The Firebase SDK behind them is large,
 * so it is downloaded only when a visitor starts filling in a form (see
 * prefetchLeads) or sends one, never as part of loading a page.
 */
const leads = () => import('@/lib/firebase/leads');
const visits = () => import('@/lib/firebase/analytics');

/** Start fetching the form code in the background (call on first focus). */
export function prefetchLeads() {
  void leads();
}

export type { EnquiryInput } from '@/lib/firebase/leads';

export async function submitEnquiry(...args: Parameters<typeof Leads.submitEnquiry>) {
  return (await leads()).submitEnquiry(...args);
}

export async function copyBrochureLeadToSheet(...args: Parameters<typeof Leads.copyBrochureLeadToSheet>) {
  return (await leads()).copyBrochureLeadToSheet(...args);
}

export async function resolveLead(...args: Parameters<typeof Leads.resolveLead>) {
  return (await leads()).resolveLead(...args);
}

export async function startSession(...args: Parameters<typeof Visits.startSession>) {
  return (await visits()).startSession(...args);
}

export async function markDownloaded(...args: Parameters<typeof Visits.markDownloaded>) {
  return (await visits()).markDownloaded(...args);
}

/** Opaque per-opening id. Not derived from the phone number. */
export function generateSessionId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `s_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}
