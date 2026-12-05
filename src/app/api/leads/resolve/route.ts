import { NextResponse } from 'next/server';
import { FieldValue } from 'firebase-admin/firestore';
import { adminDb, isAdminConfigured } from '@/lib/firebase/admin';
import { normalizeIndianMobile } from '@/lib/utils/phone';
import { COLLECTIONS } from '@/lib/firebase/types';

export const runtime = 'nodejs';

/**
 * POST /api/leads/resolve   { mobile: string }  ->  { leadId: string }
 *
 * Why this exists instead of a client-side Firestore query:
 * Firestore security rules cannot inspect a query's where() filters, so
 * "let the public query leads WHERE mobileNumber == X" is impossible to
 * express safely — granting list access to `leads` would expose EVERY
 * lead's phone number. Rules therefore deny all public access to `leads`,
 * and this trusted server route performs the lookup instead.
 *
 * It returns ONLY the opaque document id. The phone number never travels
 * back to the browser and never appears in a URL.
 */
export async function POST(request: Request) {
  if (!isAdminConfigured) {
    return NextResponse.json(
      { error: 'Server is not configured.' },
      { status: 503 }
    );
  }

  let mobile: unknown;
  try {
    const body = await request.json();
    mobile = body?.mobile;
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  if (typeof mobile !== 'string') {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  // Re-validate on the server — never trust client-side validation alone.
  const mobileNumber = normalizeIndianMobile(mobile);
  if (!mobileNumber) {
    return NextResponse.json(
      { error: 'Please enter a valid mobile number.' },
      { status: 400 }
    );
  }

  try {
    const db = adminDb();
    const leads = db.collection(COLLECTIONS.leads);

    const existing = await leads
      .where('mobileNumber', '==', mobileNumber)
      .limit(1)
      .get();

    if (!existing.empty) {
      const docRef = existing.docs[0].ref;
      await docRef.update({
        lastActiveAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
        totalBrochureViews: FieldValue.increment(1),
      });
      return NextResponse.json({ leadId: existing.docs[0].id });
    }

    const created = await leads.add({
      mobileNumber,
      totalBrochureViews: 1,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      lastActiveAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ leadId: created.id });
  } catch (err) {
    // Never surface raw Firebase errors to the visitor.
    console.error('[leads/resolve]', err);
    return NextResponse.json(
      { error: 'Something went wrong. Please try again.' },
      { status: 500 }
    );
  }
}
