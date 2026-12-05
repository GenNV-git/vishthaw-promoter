'use client';

import { useMemo, useState } from 'react';
import { inr } from '@/components/emi/emi-math';
import { affordability } from '@/lib/tools-math';
import { Field, Headline, Money, Note, Rows, Segmented, ToolCard, words } from './kit';

export function AffordabilityCalculator() {
  const [kind, setKind] = useState<'plot' | 'home'>('plot');
  const [income, setIncome] = useState(75_000);
  const [existing, setExisting] = useState(0);
  const [savings, setSavings] = useState(10_00_000);
  const [rate, setRate] = useState(8.5);
  const [years, setYears] = useState(20);
  const [foir, setFoir] = useState(50);
  const [costPct, setCostPct] = useState(9);
  const r = useMemo(
    () => affordability({ income, existingEmi: existing, savings, rate, years, foir, costPct, kind }),
    [income, existing, savings, rate, years, foir, costPct, kind]
  );

  return (
    <ToolCard
      inputs={
        <>
          <div>
            <p className="mb-3 text-[15px] font-medium text-navy-900">You are buying</p>
            <Segmented
              label="You are buying"
              value={kind}
              onChange={setKind}
              options={[
                { k: 'plot', label: 'A plot' },
                { k: 'home', label: 'A home' },
              ]}
            />
          </div>
          <Field id="inc" label="Net monthly income" value={income} min={10_000} max={10_00_000} step={1_000} prefix="₹" minLabel="₹10,000" maxLabel="₹10 Lakh" onChange={setIncome} />
          <Field id="sav" label="Savings you can put in" caption={`${words(savings)} for the down payment and registration`} value={savings} min={50_000} max={5_00_00_000} step={50_000} prefix="₹" minLabel="₹50,000" maxLabel="₹5 Cr" onChange={setSavings} />
          <Field id="ex" label="EMIs you already pay" value={existing} min={0} max={5_00_000} step={500} prefix="₹" minLabel="₹0" maxLabel="₹5 Lakh" onChange={setExisting} />
          <Field id="rate" label="Interest rate" value={rate} min={5} max={15} step={0.05} decimals={2} suffix="%" minLabel="5%" maxLabel="15%" onChange={setRate} />
          <Field id="yrs" label="Loan tenure" value={years} min={1} max={30} step={1} suffix="yrs" minLabel="1 year" maxLabel="30 years" onChange={setYears} />
          <div className="grid gap-6 sm:grid-cols-2">
            <Field id="foir" label="Income for EMIs" value={foir} min={30} max={70} step={1} suffix="%" slider={false} onChange={setFoir} />
            <Field id="cost" label="Stamp duty + registration" value={costPct} min={0} max={12} step={0.5} decimals={1} suffix="%" slider={false} onChange={setCostPct} />
          </div>
        </>
      }
      results={
        <>
          <Headline
            label={kind === 'plot' ? 'Plot budget you can afford' : 'Home budget you can afford'}
            sub={
              r.price > 0
                ? r.limitedBy === 'ltv'
                  ? `Limited by your savings: banks lend up to ${kind === 'plot' ? '75%' : '75% to 90%'} of the price.`
                  : 'Limited by your income: the EMI banks allow.'
                : 'Add savings or income to see a budget.'
            }
          >
            <Money value={r.price} />
          </Headline>
          <Rows
            rows={[
              { k: 'Loan', v: words(r.loan) },
              { k: 'Down payment', v: words(r.down) },
              { k: `Stamp duty and registration (${costPct}%)`, v: words(r.costs) },
              { k: 'Monthly EMI', v: inr(r.emi) },
              { k: 'Most EMI your income allows', v: inr(r.maxEmi) },
              { k: 'Total budget', v: words(r.price), strong: true },
            ]}
          />
          <Note onDark>
            {kind === 'plot'
              ? 'Plot loans are usually limited to about 75% of the plot price; the rest is your down payment. Vishthaw layouts are DTCP approved, which banks need for a plot loan.'
              : 'RBI caps home loans at 90% of the price up to ₹30 lakh, 80% up to ₹75 lakh and 75% above that.'}
          </Note>
        </>
      }
    />
  );
}
