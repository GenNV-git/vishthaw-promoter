import { emi } from '@/components/emi/emi-math';

/* ------------------------------------------------------------------
   Maths behind the calculators. Plain functions so they can be checked
   on their own (see scripts/check-tools.mjs).
   ------------------------------------------------------------------ */

/* ----------------------------- land area ----------------------------- */

export type AreaUnit = 'sqft' | 'sqm' | 'sqyd' | 'cent' | 'ground' | 'acre' | 'hectare';

/** Square feet in one unit (Tamil Nadu usage: 1 cent = 435.6 sq ft, 1 ground = 2,400 sq ft). */
export const SQFT_PER: Record<AreaUnit, number> = {
  sqft: 1,
  sqm: 10.7639104,
  sqyd: 9,
  cent: 435.6,
  ground: 2400,
  acre: 43560,
  hectare: 107639.104,
};

export const AREA_UNITS: { k: AreaUnit; label: string; short: string }[] = [
  { k: 'sqft', label: 'Square feet', short: 'sq ft' },
  { k: 'sqm', label: 'Square metres', short: 'sq m' },
  { k: 'sqyd', label: 'Square yards (gaj)', short: 'sq yd' },
  { k: 'cent', label: 'Cents', short: 'cent' },
  { k: 'ground', label: 'Grounds', short: 'ground' },
  { k: 'acre', label: 'Acres', short: 'acre' },
  { k: 'hectare', label: 'Hectares', short: 'ha' },
];

export function convertArea(value: number, from: AreaUnit, to: AreaUnit) {
  return (value * SQFT_PER[from]) / SQFT_PER[to];
}

/* ----------------------------- stamp duty ---------------------------- */

export interface StampInput {
  saleValue: number;
  guidelineValue: number; // 0 = not known
  stampPct: number;
  regPct: number;
  buyer: 'man' | 'woman' | 'joint';
}

/** Tamil Nadu: 1% off the registration fee for women buyers on property up to ₹10 lakh (from 1 April 2025). */
export const WOMEN_CONCESSION_LIMIT = 10_00_000;

export function stampDuty(i: StampInput) {
  const base = Math.max(i.saleValue, i.guidelineValue || 0);
  const concession = i.buyer === 'woman' && base <= WOMEN_CONCESSION_LIMIT ? Math.min(1, i.regPct) : 0;
  const regPct = Math.max(0, i.regPct - concession);
  const stamp = (base * i.stampPct) / 100;
  const reg = (base * regPct) / 100;
  return { base, stamp, reg, regPct, concession, total: stamp + reg, usedGuideline: (i.guidelineValue || 0) > i.saleValue };
}

/* ---------------------------- loan helpers --------------------------- */

/** Loan you can repay with `payment` a month. */
export function loanFor(payment: number, annualRate: number, months: number) {
  if (payment <= 0 || months <= 0) return 0;
  const r = annualRate / 12 / 100;
  if (r === 0) return payment * months;
  return (payment * (1 - Math.pow(1 + r, -months))) / r;
}

/** Balance left after `paid` monthly instalments. */
export function balanceAfter(principal: number, annualRate: number, months: number, paid: number) {
  const r = annualRate / 12 / 100;
  const e = emi(principal, annualRate, months);
  if (r === 0) return Math.max(0, principal - e * paid);
  const f = Math.pow(1 + r, paid);
  return Math.max(0, principal * f - (e * (f - 1)) / r);
}

/* ----------------------------- prepayment ---------------------------- */

export interface PrepayInput {
  balance: number;
  rate: number;
  years: number;
  lump: number;
  extraMonthly: number;
  mode: 'tenure' | 'emi';
}

function run(balance: number, rate: number, pay: number, maxMonths = 600) {
  const r = rate / 12 / 100;
  let b = balance;
  let interest = 0;
  let months = 0;
  const yearly: number[] = [balance];
  while (b > 0.5 && months < maxMonths) {
    const i = b * r;
    if (pay <= i) return { months: Infinity, interest: Infinity, yearly };
    interest += i;
    b = Math.max(0, b + i - pay);
    months++;
    if (months % 12 === 0) yearly.push(b);
  }
  if (months % 12 !== 0) yearly.push(0);
  return { months, interest, yearly };
}

export function prepayment(i: PrepayInput) {
  const n = Math.round(i.years * 12);
  const baseEmi = emi(i.balance, i.rate, n);
  const before = run(i.balance, i.rate, baseEmi);
  const left = Math.max(0, i.balance - i.lump);
  const newEmi = i.mode === 'emi' ? emi(left, i.rate, n) : baseEmi;
  const after = left > 0 ? run(left, i.rate, newEmi + i.extraMonthly) : { months: 0, interest: 0, yearly: [0] };
  return {
    baseEmi,
    newEmi,
    before,
    after,
    interestSaved: Math.max(0, before.interest - after.interest),
    monthsSaved: Math.max(0, before.months - after.months),
  };
}

/* ----------------------------- eligibility --------------------------- */

export interface EligibilityInput {
  income: number; // net monthly, all applicants
  existingEmi: number;
  rate: number;
  years: number;
  age: number;
  retireAge: number;
  foir: number; // % of income banks allow for all EMIs
}

export function eligibility(i: EligibilityInput) {
  const yearsLeft = Math.max(0, i.retireAge - i.age);
  const years = Math.max(0, Math.min(i.years, yearsLeft));
  const maxEmi = Math.max(0, (i.income * i.foir) / 100 - i.existingEmi);
  const loan = loanFor(maxEmi, i.rate, years * 12);
  return { years, maxEmi, loan, cappedByAge: years < i.years };
}

/* ---------------------------- affordability -------------------------- */

/** Highest loan as a share of price. RBI home-loan limits, or a flat cap for plot loans. */
export function ltvFor(price: number, kind: 'home' | 'plot') {
  if (kind === 'plot') return 0.75;
  if (price <= 30_00_000) return 0.9;
  if (price <= 75_00_000) return 0.8;
  return 0.75;
}

export interface AffordInput {
  income: number;
  existingEmi: number;
  savings: number; // cash for down payment + registration
  rate: number;
  years: number;
  foir: number;
  costPct: number; // stamp duty + registration etc. as % of price
  kind: 'home' | 'plot';
}

export function affordability(i: AffordInput) {
  const maxEmi = Math.max(0, (i.income * i.foir) / 100 - i.existingEmi);
  const incomeLoan = loanFor(maxEmi, i.rate, i.years * 12);
  const c = i.costPct / 100;
  // Highest price where the cash needed (price + costs - loan) fits the savings,
  // and the loan fits both the income limit and the bank's loan-to-value cap.
  let best = { price: 0, loan: 0 };
  let limitedBy: 'income' | 'ltv' | 'savings' = 'savings';
  const step = 10_000;
  const top = (i.savings + incomeLoan) / (1 + c);
  for (let p = Math.floor(top / step) * step; p >= step; p -= step) {
    const need = Math.max(0, p * (1 + c) - i.savings);
    const ltvCap = ltvFor(p, i.kind) * p;
    if (need <= Math.min(incomeLoan, ltvCap) + 1) {
      best = { price: p, loan: need };
      limitedBy = incomeLoan <= ltvCap ? 'income' : 'ltv';
      break;
    }
  }
  const costs = best.price * c;
  const down = best.price - best.loan;
  const payEmi = emi(best.loan, i.rate, i.years * 12);
  return { ...best, costs, down, emi: payEmi, maxEmi, incomeLoan, limitedBy };
}

/* ------------------------------ rent vs buy -------------------------- */

export interface RentBuyInput {
  price: number;
  downPct: number;
  costPct: number; // stamp duty, registration on purchase
  rate: number;
  loanYears: number;
  rent: number; // monthly, today
  rentGrowth: number; // % a year
  appreciation: number; // % a year
  invest: number; // % a year on money not spent
  upkeepPct: number; // maintenance + tax, % of price a year
  years: number; // horizon
}

/**
 * Month by month for `years`: the buyer pays EMI + upkeep, the renter pays rent.
 * Whoever spends less in a month invests the difference, and the renter invests
 * the cash the buyer put down at the start. Net worth = what each owns at the end.
 */
export function rentVsBuy(i: RentBuyInput) {
  const down = (i.price * i.downPct) / 100;
  const costs = (i.price * i.costPct) / 100;
  const loan = Math.max(0, i.price - down);
  const n = Math.round(i.loanYears * 12);
  const pay = emi(loan, i.rate, n);
  const r = i.rate / 12 / 100;
  const g = Math.pow(1 + i.invest / 100, 1 / 12) - 1;
  let balance = loan;
  let renterPot = down + costs;
  let buyerPot = 0;
  let rent = i.rent;
  let totalRent = 0;
  let totalEmi = 0;
  let totalInterest = 0;
  const buyNw: number[] = [];
  const rentNw: number[] = [];
  let value = i.price;
  const valueAt = (m: number) => i.price * Math.pow(1 + i.appreciation / 100, m / 12);
  buyNw.push(i.price - loan - costs);
  rentNw.push(renterPot);
  for (let m = 1; m <= i.years * 12; m++) {
    renterPot *= 1 + g;
    buyerPot *= 1 + g;
    const loanPay = balance > 0 ? Math.min(pay, balance * (1 + r)) : 0;
    if (balance > 0) {
      const int = balance * r;
      totalInterest += int;
      balance = Math.max(0, balance + int - loanPay);
    }
    totalEmi += loanPay;
    const upkeep = (valueAt(m) * i.upkeepPct) / 100 / 12;
    const buyOut = loanPay + upkeep;
    totalRent += rent;
    if (buyOut > rent) renterPot += buyOut - rent;
    else buyerPot += rent - buyOut;
    if (m % 12 === 0) {
      rent *= 1 + i.rentGrowth / 100;
      value = valueAt(m);
      buyNw.push(value - balance + buyerPot);
      rentNw.push(renterPot);
    }
  }
  const buy = buyNw[buyNw.length - 1];
  const rentEnd = rentNw[rentNw.length - 1];
  return { emi: pay, loan, down, costs, value, balance, buy, rent: rentEnd, buyNw, rentNw, totalRent, totalEmi, totalInterest, buyerPot };
}
