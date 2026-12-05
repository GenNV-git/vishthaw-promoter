import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { trackEvent } from '@/lib/analytics';
import { isFirebaseConfigured, requireDb } from './client';
import { LEADS_WEBHOOK_URL } from '@/lib/site-config';
import { COLLECTIONS, type EnquirySource } from './types';
import { normalizeIndianMobile } from '../utils/phone';
import { readDistance } from '../distance';
import { readSnapshot } from '../visits';

/**
 * Resolves a mobile number to a lead id via the trusted server route.
 *
 * The browser never reads or writes the `leads` collection directly —
 * security rules deny it outright (see firestore.rules), because Firestore
 * rules can't restrict a query to "only my own phone number". All dedupe
 * happens in /api/leads/resolve.
 *
 * Returns the opaque lead document id; the phone number is never echoed
 * back and never placed in a URL.
 */
export async function resolveLead(rawMobile: string): Promise<string> {
  if (!normalizeIndianMobile(rawMobile)) {
    throw new Error('INVALID_MOBILE');
  }

  const res = await fetch('/api/leads/resolve', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mobile: rawMobile }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data?.error || 'LEAD_RESOLVE_FAILED');
  }

  const { leadId } = await res.json();
  if (!leadId) throw new Error('LEAD_RESOLVE_FAILED');
  return leadId as string;
}

/* ------------------------------------------------------------------ */
/* ENQUIRIES — public create is allowed (validated in security rules)  */
/* ------------------------------------------------------------------ */

export interface EnquiryInput {
  name: string;
  mobileNumber: string;
  email?: string;
  projectId?: string;
  message?: string;
  source: EnquirySource;
}

/** A brochure download, copied to the Google Sheet so the team can call back. */
export async function copyBrochureLeadToSheet(rawMobile: string, brochureTitle: string, projectId?: string) {
  const mobileNumber = normalizeIndianMobile(rawMobile);
  if (!mobileNumber || !LEADS_WEBHOOK_URL) return;
  await sendToSheet(
    { name: 'Brochure download', mobileNumber, projectId, message: `Opened brochure: ${brochureTitle}`, source: 'enquire' },
    mobileNumber,
    'brochure'
  );
}

/**
 * Sends a copy of the enquiry to the Google Sheet (Apps Script web app) the
 * previous website used. The field names cover every form that sheet
 * already receives. `no-cors` means we cannot read the reply, so a request
 * that leaves the browser counts as sent.
 */
async function sendToSheet(input: EnquiryInput, mobileNumber: string, purpose: string = input.source) {
  if (!LEADS_WEBHOOK_URL) throw new Error('NO_WEBHOOK');
  const body = new URLSearchParams({
    name: input.name.trim(),
    firstName: input.name.trim(),
    mobile: mobileNumber,
    phone: mobileNumber,
    email: input.email?.trim() || '',
    propertyType: input.projectId || 'General enquiry',
    project: input.projectId || '',
    purpose,
    source: `website: ${purpose}`,
    message: input.message?.trim() || '',
    page: typeof window !== 'undefined' ? window.location.pathname : '',
  });
  await fetch(LEADS_WEBHOOK_URL, { method: 'POST', mode: 'no-cors', body });
}

async function saveToFirestore(input: EnquiryInput, mobileNumber: string) {
  const db = requireDb();
  const distanceCheck = readDistance();
  const visitor = readSnapshot();
  return addDoc(collection(db, COLLECTIONS.enquiries), {
    name: input.name.trim(),
    mobileNumber,
    email: input.email?.trim() || null,
    projectId: input.projectId || null,
    message: input.message?.trim() || null,
    source: input.source,
    status: 'new',
    // "How far is it from me?" result, if they checked (town + distance, no GPS)
    ...(distanceCheck ? { distanceCheck } : {}),
    // this visit: IP, approximate location, device, how they found the site
    ...(visitor ? { visitor } : {}),
    createdAt: serverTimestamp(),
  });
}

/**
 * Saves an enquiry to Admin -> Enquiries (Firestore, when Firebase is set
 * up) and to the Google Sheet. It counts as sent if either one worked.
 */
export async function submitEnquiry(input: EnquiryInput) {
  const mobileNumber = normalizeIndianMobile(input.mobileNumber);
  if (!mobileNumber) {
    throw new Error('INVALID_MOBILE');
  }

  const [saved, sheet] = await Promise.allSettled([
    isFirebaseConfigured ? saveToFirestore(input, mobileNumber) : Promise.reject(new Error('NO_FIREBASE')),
    LEADS_WEBHOOK_URL ? sendToSheet(input, mobileNumber) : Promise.reject(new Error('NO_WEBHOOK')),
  ]);
  if (saved.status === 'rejected' && sheet.status === 'rejected') {
    throw saved.reason instanceof Error && saved.reason.message !== 'NO_FIREBASE' ? saved.reason : sheet.reason;
  }

  // Google Analytics: a lead (no personal details are sent).
  trackEvent('generate_lead', {
    form: input.source,
    project_id: input.projectId || undefined,
    plot_booking: /^Plot booking/i.test(input.message ?? '') || undefined,
  });
  return saved.status === 'fulfilled' ? saved.value : null;
}
