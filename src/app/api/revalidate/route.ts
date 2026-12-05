import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { adminAuth, isAdminConfigured } from '@/lib/firebase/admin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/revalidate  (Authorization: Bearer <Firebase ID token of an admin>)
 *
 * Called by the admin dashboard after every save (projects, brochures,
 * amenities, site settings, plot availability), so the public pages show
 * the change straight away instead of after their one-minute refresh.
 * Only signed-in admins (custom claim admin == true) can trigger it.
 */
export async function POST(request: Request) {
  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim();
  if (!token) return NextResponse.json({ ok: false, error: 'Sign in required.' }, { status: 401 });
  if (!isAdminConfigured) return NextResponse.json({ ok: false, error: 'Server not configured.' }, { status: 503 });

  try {
    const user = await adminAuth().verifyIdToken(token);
    if (user.admin !== true) return NextResponse.json({ ok: false, error: 'Admins only.' }, { status: 403 });
  } catch {
    return NextResponse.json({ ok: false, error: 'Sign in again.' }, { status: 401 });
  }

  // every public page reads from the same few collections, so refresh them all
  revalidatePath('/', 'layout');
  return NextResponse.json({ ok: true, at: Date.now() });
}
