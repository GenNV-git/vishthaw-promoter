'use client';

import { useEffect, useState } from 'react';
import { setTrackingOff, trackingOff } from '@/lib/visits';

/** Privacy page: lets a visitor stop the website recording their visits on this device. */
export function VisitOptOut() {
  const [off, setOff] = useState<boolean | null>(null);
  useEffect(() => setOff(trackingOff()), []);
  if (off === null) return null;
  return (
    <button
      type="button"
      onClick={() => {
        setTrackingOff(!off);
        setOff(!off);
      }}
      className="mt-4 rounded-full border border-navy-900/20 px-5 py-2 text-sm font-semibold text-navy-900 transition-colors hover:border-gold-500 hover:text-brand-700"
    >
      {off ? 'Visits from this device are not recorded. Turn recording back on' : 'Stop recording my visits on this device'}
    </button>
  );
}
