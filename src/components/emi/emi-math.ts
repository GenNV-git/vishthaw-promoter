/**
 * Plain EMI maths, shared by the calculator (browser) and the
 * calculator page (server, for the worked example).
 *
 *   EMI = P x r x (1 + r)^n / ((1 + r)^n - 1)
 *   P = loan amount, r = monthly rate (annual % / 12 / 100), n = months
 */
export function emi(principal: number, annualRate: number, months: number): number {
  if (principal <= 0 || months <= 0) return 0;
  const r = annualRate / 12 / 100;
  if (r === 0) return principal / months;
  const f = Math.pow(1 + r, months);
  return (principal * r * f) / (f - 1);
}

export type YearRow = { year: number; principal: number; interest: number; balance: number };

/** Month-by-month amortisation, summed into calendar years of the loan. */
export function yearlySchedule(principal: number, annualRate: number, months: number): YearRow[] {
  const r = annualRate / 12 / 100;
  const pay = emi(principal, annualRate, months);
  const rows: YearRow[] = [];
  let balance = principal;
  for (let m = 1; m <= months; m++) {
    const interest = balance * r;
    const toPrincipal = Math.min(pay - interest, balance);
    balance = Math.max(0, balance - toPrincipal);
    const y = Math.ceil(m / 12);
    if (!rows[y - 1]) rows[y - 1] = { year: y, principal: 0, interest: 0, balance: 0 };
    rows[y - 1].principal += toPrincipal;
    rows[y - 1].interest += interest;
    rows[y - 1].balance = balance;
  }
  return rows;
}

/** ₹12,34,567 (Indian digit grouping). */
export function inr(n: number): string {
  return '₹' + Math.round(n).toLocaleString('en-IN');
}

/** 12.35 Lakh / 1.2 Cr / 85,000 - for captions and tight table cells. */
export function inrWords(n: number): string {
  const trim = (x: number) => x.toFixed(2).replace(/\.?0+$/, '');
  if (n >= 1e7) return `₹${trim(n / 1e7)} Cr`;
  if (n >= 1e5) return `₹${trim(n / 1e5)} Lakh`;
  return inr(n);
}
