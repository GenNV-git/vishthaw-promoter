/**
 * CALCULATORS & TOOLS - the list shown on /tools, in the footer, the
 * navigation and the home page (same set as large Chennai developers offer).
 */
export type ToolIcon = 'area' | 'stamp' | 'emi' | 'rent' | 'prepay' | 'eligible' | 'afford';

export interface Tool {
  slug: string;
  href: string;
  title: string;
  /** Short name for menus */
  short: string;
  /** One line for cards */
  blurb: string;
  icon: ToolIcon;
}

export const TOOLS: Tool[] = [
  {
    slug: 'land-area-calculator',
    href: '/tools/land-area-calculator',
    title: 'Land Area Calculator',
    short: 'Land area',
    blurb: 'Convert between sq ft, cents, grounds, acres and more, or work out a plot’s area from its sides.',
    icon: 'area',
  },
  {
    slug: 'stamp-duty-calculator',
    href: '/tools/stamp-duty-calculator',
    title: 'Stamp Duty Calculator',
    short: 'Stamp duty',
    blurb: 'Stamp duty and registration fee for a plot or home in Tamil Nadu, on the right value.',
    icon: 'stamp',
  },
  {
    slug: 'home-loan-emi-calculator',
    href: '/emi-calculator',
    title: 'Home Loan EMI Calculator',
    short: 'Home loan EMI',
    blurb: 'Your monthly instalment, total interest and a year-by-year breakdown.',
    icon: 'emi',
  },
  {
    slug: 'rent-vs-buy-calculator',
    href: '/tools/rent-vs-buy-calculator',
    title: 'Rent vs Buy Calculator',
    short: 'Rent vs buy',
    blurb: 'Compare what you would own after renting or buying, year by year.',
    icon: 'rent',
  },
  {
    slug: 'home-loan-prepayment-calculator',
    href: '/tools/home-loan-prepayment-calculator',
    title: 'Home Loan Prepayment Calculator',
    short: 'Loan prepayment',
    blurb: 'See the interest and years a part-payment saves you.',
    icon: 'prepay',
  },
  {
    slug: 'home-loan-eligibility-calculator',
    href: '/tools/home-loan-eligibility-calculator',
    title: 'Home Loan Eligibility Calculator',
    short: 'Loan eligibility',
    blurb: 'How much a bank is likely to lend you on your income.',
    icon: 'eligible',
  },
  {
    slug: 'home-loan-affordability-calculator',
    href: '/tools/home-loan-affordability-calculator',
    title: 'Home Loan Affordability Calculator',
    short: 'Affordability',
    blurb: 'The plot or home budget your savings and income can support.',
    icon: 'afford',
  },
];

export const toolBySlug = (slug: string) => TOOLS.find((t) => t.slug === slug);
