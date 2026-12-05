'use client';

import { useCallback, useState } from 'react';
import { MobileGateModal } from './MobileGateModal';
import { copyBrochureLeadToSheet, resolveLead } from '@/lib/firebase/leads';
import { isFirebaseConfigured } from '@/lib/firebase/client';
import { normalizeIndianMobile } from '@/lib/utils/phone';
import { startSession, markDownloaded, generateSessionId } from '@/lib/firebase/analytics';
import { trackEvent } from '@/lib/analytics';
import type { BrochureListItem } from './BrochureLibrary';

/**
 * The "enter your mobile number, then the PDF opens" step, shared by the
 * brochure library and the brochure card on each project page. Returns a
 * function to open it for a brochure and the modal to render.
 */
export function useBrochureGate() {
  const [gateFor, setGateFor] = useState<BrochureListItem | null>(null);

  const submit = useCallback(
    async (mobile: string): Promise<string> => {
      if (!gateFor) throw new Error('LEAD_RESOLVE_FAILED');
      if (!normalizeIndianMobile(mobile)) throw new Error('INVALID_MOBILE');
      const brochure = gateFor;
      // The team gets the number in the Google Sheet either way.
      copyBrochureLeadToSheet(mobile, brochure.title, brochure.projectId).catch(() => {});
      if (isFirebaseConfigured) {
        // Server route dedupes and returns only an opaque lead id.
        const leadId = await resolveLead(mobile);
        // Admin still sees who opened which brochure. Never blocks opening it.
        startSession({ leadId, brochureId: brochure.id, projectId: brochure.projectId, sessionId: generateSessionId() })
          .then((sessionDocId) => markDownloaded(sessionDocId))
          .catch(() => {});
      }
      trackEvent('file_download', {
        file_name: brochure.title,
        file_extension: 'pdf',
        project: brochure.projectName || brochure.projectId || '',
      });
      return brochure.pdfUrl;
    },
    [gateFor]
  );

  const modal = <MobileGateModal brochure={gateFor} open={Boolean(gateFor)} onClose={() => setGateFor(null)} onSubmit={submit} />;
  return { open: setGateFor, modal };
}
