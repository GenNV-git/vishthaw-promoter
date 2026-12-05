'use client';

import { useMemo, useState } from 'react';
import { inr } from '@/components/emi/emi-math';
import { WOMEN_CONCESSION_LIMIT, stampDuty } from '@/lib/tools-math';
import { Field, Headline, Money, Note, Rows, Segmented, ToolCard, words } from './kit';

export function StampDutyCalculator() {
  const [sale, setSale] = useState(25_00_000);
  const [gv, setGv] = useState(0);
  const [buyer, setBuyer] = useState<'man' | 'woman' | 'joint'>('man');
  const [stampPct, setStampPct] = useState(7);
  const [regPct, setRegPct] = useState(2);
  const r = useMemo(() => stampDuty({ saleValue: sale, guidelineValue: gv, stampPct, regPct, buyer }), [sale, gv, stampPct, regPct, buyer]);

  return (
    <ToolCard
      inputs={
        <>
          <Field id="sale" label="Sale value" caption={words(sale)} value={sale} min={1_00_000} max={5_00_00_000} step={50_000} prefix="₹" minLabel="₹1 Lakh" maxLabel="₹5 Cr" onChange={setSale} />
          <Field
            id="gv"
            label="Guideline value"
            caption="Optional. From tnreginet.gov.in for the survey number. Duty is charged on whichever is higher."
            value={gv}
            min={0}
            max={5_00_00_000}
            step={50_000}
            prefix="₹"
            slider={false}
            onChange={setGv}
          />
          <div>
            <p className="mb-3 text-[15px] font-medium text-navy-900">Buyer</p>
            <Segmented
              label="Buyer"
              value={buyer}
              onChange={setBuyer}
              options={[
                { k: 'man', label: 'Man' },
                { k: 'woman', label: 'Woman' },
                { k: 'joint', label: 'Joint' },
              ]}
            />
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <Field id="sd" label="Stamp duty" value={stampPct} min={0} max={10} step={0.5} decimals={2} suffix="%" slider={false} onChange={setStampPct} />
            <Field id="rf" label="Registration fee" value={regPct} min={0} max={6} step={0.5} decimals={2} suffix="%" slider={false} onChange={setRegPct} />
          </div>
          <Note>
            Sale deed in Tamil Nadu: 7% stamp duty and a 2% registration fee, as listed on the Registration Department&apos;s Duty and Fees page. Women
            buying property worth up to {inr(WOMEN_CONCESSION_LIMIT)} get 1% off the registration fee. Rates can change, so confirm with the sub-registrar or
            your document writer before you pay.
          </Note>
        </>
      }
      results={
        <>
          <Headline label="Total to pay at registration" sub={`${((r.total / Math.max(1, r.base)) * 100).toFixed(2)}% of ${words(r.base)}`}>
            <Money value={r.total} />
          </Headline>
          <Rows
            rows={[
              { k: r.usedGuideline ? 'Charged on (guideline value is higher)' : 'Charged on (sale value)', v: inr(r.base) },
              { k: `Stamp duty (${stampPct}%)`, v: <Money value={r.stamp} /> },
              { k: `Registration fee (${r.regPct}%)`, v: <Money value={r.reg} /> },
              ...(r.concession > 0 ? [{ k: 'Women’s concession applied', v: `−${r.concession}%` }] : []),
              { k: 'Total', v: <Money value={r.total} />, strong: true },
            ]}
          />
          <Note onDark>Not included: e-stamping service charges, CD and scanning fees, and your document writer or lawyer. Ask us for a full cost sheet for any Vishthaw plot.</Note>
        </>
      }
    />
  );
}
