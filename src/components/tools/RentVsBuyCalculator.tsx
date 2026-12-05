'use client';

import { useMemo, useState } from 'react';
import { inr } from '@/components/emi/emi-math';
import { rentVsBuy } from '@/lib/tools-math';
import { Field, Headline, LineChart, Money, Note, Rows, ToolCard, words } from './kit';
import { ChevronDown } from 'lucide-react';

export function RentVsBuyCalculator() {
  const [price, setPrice] = useState(50_00_000);
  const [downPct, setDownPct] = useState(20);
  const [rate, setRate] = useState(8.5);
  const [loanYears, setLoanYears] = useState(20);
  const [rent, setRent] = useState(15_000);
  const [years, setYears] = useState(10);
  const [rentGrowth, setRentGrowth] = useState(5);
  const [appreciation, setAppreciation] = useState(6);
  const [invest, setInvest] = useState(8);
  const [upkeepPct, setUpkeepPct] = useState(0.5);
  const [costPct, setCostPct] = useState(9);
  const [more, setMore] = useState(false);

  const r = useMemo(
    () => rentVsBuy({ price, downPct, costPct, rate, loanYears, rent, rentGrowth, appreciation, invest, upkeepPct, years }),
    [price, downPct, costPct, rate, loanYears, rent, rentGrowth, appreciation, invest, upkeepPct, years]
  );
  const buyAhead = r.buy >= r.rent;
  const gap = Math.abs(r.buy - r.rent);

  return (
    <ToolCard
      inputs={
        <>
          <Field id="price" label="Property price" caption={words(price)} value={price} min={5_00_000} max={5_00_00_000} step={1_00_000} prefix="₹" minLabel="₹5 Lakh" maxLabel="₹5 Cr" onChange={setPrice} />
          <Field id="rent" label="Monthly rent for a similar home" value={rent} min={2_000} max={2_00_000} step={500} prefix="₹" minLabel="₹2,000" maxLabel="₹2 Lakh" onChange={setRent} />
          <Field id="down" label="Down payment" caption={words((price * downPct) / 100)} value={downPct} min={10} max={100} step={1} suffix="%" minLabel="10%" maxLabel="100%" onChange={setDownPct} />
          <Field id="rate" label="Loan interest rate" value={rate} min={5} max={15} step={0.05} decimals={2} suffix="%" minLabel="5%" maxLabel="15%" onChange={setRate} />
          <Field id="years" label="Compare over" value={years} min={1} max={30} step={1} suffix="yrs" minLabel="1 year" maxLabel="30 years" onChange={setYears} />
          <button type="button" onClick={() => setMore((v) => !v)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900" aria-expanded={more}>
            {more ? 'Fewer assumptions' : 'More assumptions'} <ChevronDown size={16} className={more ? 'rotate-180 transition-transform' : 'transition-transform'} />
          </button>
          {more && (
            <div className="space-y-8 border-t border-navy-900/10 pt-8">
              <Field id="ly" label="Loan tenure" value={loanYears} min={1} max={30} step={1} suffix="yrs" minLabel="1 year" maxLabel="30 years" onChange={setLoanYears} />
              <Field id="rg" label="Rent increase each year" value={rentGrowth} min={0} max={15} step={0.5} decimals={1} suffix="%" minLabel="0%" maxLabel="15%" onChange={setRentGrowth} />
              <Field id="ap" label="Property value growth each year" value={appreciation} min={0} max={15} step={0.5} decimals={1} suffix="%" minLabel="0%" maxLabel="15%" onChange={setAppreciation} />
              <Field id="inv" label="Return on money you invest instead" value={invest} min={0} max={15} step={0.5} decimals={1} suffix="%" minLabel="0%" maxLabel="15%" onChange={setInvest} />
              <Field id="up" label="Maintenance and tax each year" caption="As a share of the property value" value={upkeepPct} min={0} max={3} step={0.1} decimals={1} suffix="%" minLabel="0%" maxLabel="3%" onChange={setUpkeepPct} />
              <Field id="cost" label="Stamp duty and registration" value={costPct} min={0} max={12} step={0.5} decimals={1} suffix="%" minLabel="0%" maxLabel="12%" onChange={setCostPct} />
            </div>
          )}
        </>
      }
      results={
        <>
          <Headline label={`After ${years} year${years > 1 ? 's' : ''}`} sub={`What you would own: buying ${words(r.buy)} vs renting ${words(r.rent)}`}>
            <span className={buyAhead ? 'text-gold-400' : 'text-white'}>{buyAhead ? 'Buying' : 'Renting'}</span> is ahead by <Money value={gap} />
          </Headline>
          <LineChart
            labels={r.buyNw.map((_, i) => (i === 0 ? 'Today' : `Yr ${i}`))}
            series={[
              { name: 'If you buy', color: '#F9C51F', values: r.buyNw },
              { name: 'If you rent and invest', color: '#9FB4CC', values: r.rentNw },
            ]}
          />
          <Rows
            rows={[
              { k: 'Monthly EMI', v: inr(r.emi) },
              { k: 'Rent today', v: inr(rent) },
              { k: `EMIs paid in ${years} yrs`, v: words(r.totalEmi) },
              { k: `Rent paid in ${years} yrs`, v: words(r.totalRent) },
              { k: 'Property value then', v: words(r.value) },
              { k: 'Loan still to repay', v: words(r.balance) },
            ]}
          />
          <Note onDark>
            Whoever spends less each month invests the difference, and the renter invests the down payment and registration money instead. Growth and returns are
            assumptions, not promises.
          </Note>
        </>
      }
    />
  );
}
