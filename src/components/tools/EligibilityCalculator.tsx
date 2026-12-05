'use client';

import { useMemo, useState } from 'react';
import { inr } from '@/components/emi/emi-math';
import { eligibility } from '@/lib/tools-math';
import { Field, Headline, Money, Note, Rows, ToolCard, words } from './kit';

export function EligibilityCalculator() {
  const [income, setIncome] = useState(75_000);
  const [existing, setExisting] = useState(0);
  const [rate, setRate] = useState(8.5);
  const [years, setYears] = useState(20);
  const [age, setAge] = useState(32);
  const [foir, setFoir] = useState(50);
  const r = useMemo(() => eligibility({ income, existingEmi: existing, rate, years, age, retireAge: 60, foir }), [income, existing, rate, years, age, foir]);

  return (
    <ToolCard
      inputs={
        <>
          <Field id="inc" label="Net monthly income" caption="Take-home pay. Add a co-applicant’s income to borrow more." value={income} min={10_000} max={10_00_000} step={1_000} prefix="₹" minLabel="₹10,000" maxLabel="₹10 Lakh" onChange={setIncome} />
          <Field id="ex" label="EMIs you already pay" value={existing} min={0} max={5_00_000} step={500} prefix="₹" minLabel="₹0" maxLabel="₹5 Lakh" onChange={setExisting} />
          <Field id="rate" label="Interest rate" value={rate} min={5} max={15} step={0.05} decimals={2} suffix="%" minLabel="5%" maxLabel="15%" onChange={setRate} />
          <Field id="yrs" label="Loan tenure" value={years} min={1} max={30} step={1} suffix="yrs" minLabel="1 year" maxLabel="30 years" onChange={setYears} />
          <Field id="age" label="Your age" value={age} min={21} max={65} step={1} suffix="yrs" minLabel="21" maxLabel="65" onChange={setAge} />
          <Field id="foir" label="Share of income for EMIs" caption="Banks usually allow 40% to 60%, more on higher incomes." value={foir} min={30} max={70} step={1} suffix="%" minLabel="30%" maxLabel="70%" onChange={setFoir} />
        </>
      }
      results={
        <>
          <Headline label="You could borrow up to" sub={r.maxEmi > 0 ? `at an EMI of ${inr(r.maxEmi)} for ${r.years} years` : 'Your current EMIs already use the share banks allow.'}>
            <Money value={r.loan} />
          </Headline>
          <Rows
            rows={[
              { k: 'Income for all EMIs', v: inr((income * foir) / 100) },
              { k: 'Less EMIs you already pay', v: `− ${inr(existing)}` },
              { k: 'EMI available for this loan', v: inr(r.maxEmi) },
              { k: 'Tenure used', v: `${r.years} years${r.cappedByAge ? ' (to age 60)' : ''}` },
              { k: 'Eligible loan', v: words(r.loan), strong: true },
            ]}
          />
          <Note onDark>
            An estimate. Banks also look at your credit score, job and the property. Plot loans are usually limited to 70% to 80% of the plot value, and home loans
            to 75% to 90% depending on the price.
          </Note>
        </>
      }
    />
  );
}
