'use client';

import { useMemo, useState } from 'react';
import { inr } from '@/components/emi/emi-math';
import { prepayment } from '@/lib/tools-math';
import { Field, Headline, LineChart, Money, Note, Rows, Segmented, ToolCard, words } from './kit';

const span = (m: number) => {
  if (!Number.isFinite(m)) return '—';
  const y = Math.floor(m / 12);
  const mm = m % 12;
  return [y ? `${y} yr${y > 1 ? 's' : ''}` : '', mm ? `${mm} mo` : ''].filter(Boolean).join(' ') || '0 mo';
};

export function PrepaymentCalculator() {
  const [balance, setBalance] = useState(30_00_000);
  const [rate, setRate] = useState(8.5);
  const [years, setYears] = useState(15);
  const [lump, setLump] = useState(2_00_000);
  const [extra, setExtra] = useState(0);
  const [mode, setMode] = useState<'tenure' | 'emi'>('tenure');
  const r = useMemo(() => prepayment({ balance, rate, years, lump: Math.min(lump, balance), extraMonthly: extra, mode }), [balance, rate, years, lump, extra, mode]);
  const len = Math.max(r.before.yearly.length, r.after.yearly.length);
  const pad = (a: number[]) => [...a, ...Array(Math.max(0, len - a.length)).fill(0)];

  return (
    <ToolCard
      inputs={
        <>
          <Field id="bal" label="Loan outstanding today" caption={words(balance)} value={balance} min={1_00_000} max={5_00_00_000} step={50_000} prefix="₹" minLabel="₹1 Lakh" maxLabel="₹5 Cr" onChange={setBalance} />
          <Field id="rate" label="Interest rate" value={rate} min={5} max={15} step={0.05} decimals={2} suffix="%" minLabel="5%" maxLabel="15%" onChange={setRate} />
          <Field id="yrs" label="Years left on the loan" value={years} min={1} max={30} step={1} suffix="yrs" minLabel="1 year" maxLabel="30 years" onChange={setYears} />
          <Field id="lump" label="One-time part-payment" caption={words(lump)} value={lump} min={0} max={balance} step={10_000} prefix="₹" minLabel="₹0" maxLabel={words(balance)} onChange={setLump} />
          <Field id="extra" label="Extra every month (optional)" value={extra} min={0} max={1_00_000} step={500} prefix="₹" minLabel="₹0" maxLabel="₹1 Lakh" onChange={setExtra} />
          <div>
            <p className="mb-3 text-[15px] font-medium text-navy-900">After the part-payment</p>
            <Segmented
              label="After the part-payment"
              value={mode}
              onChange={setMode}
              options={[
                { k: 'tenure', label: 'Keep EMI, finish sooner' },
                { k: 'emi', label: 'Keep tenure, lower EMI' },
              ]}
            />
          </div>
        </>
      }
      results={
        <>
          <Headline label="Interest you save" sub={r.monthsSaved > 0 ? `and you are debt-free ${span(r.monthsSaved)} sooner` : mode === 'emi' ? `EMI drops from ${inr(r.baseEmi)} to ${inr(r.newEmi)}` : undefined}>
            <Money value={r.interestSaved} />
          </Headline>
          <LineChart
            labels={Array.from({ length: len }, (_, i) => (i === 0 ? 'Today' : `Yr ${i}`))}
            series={[
              { name: 'Loan left, as it is', color: '#9FB4CC', values: pad(r.before.yearly) },
              { name: 'With part-payment', color: '#F9C51F', values: pad(r.after.yearly) },
            ]}
          />
          <Rows
            rows={[
              { k: 'EMI now', v: inr(r.baseEmi) },
              { k: 'EMI after', v: inr(r.newEmi + extra) },
              { k: 'Time left now', v: span(r.before.months) },
              { k: 'Time left after', v: span(r.after.months) },
              { k: 'Interest still to pay now', v: words(r.before.interest) },
              { k: 'Interest after part-payment', v: words(r.after.interest), strong: true },
            ]}
          />
          <Note onDark>Banks charge no prepayment penalty on floating-rate home loans taken by individuals. Check your loan terms if your rate is fixed.</Note>
        </>
      }
    />
  );
}
