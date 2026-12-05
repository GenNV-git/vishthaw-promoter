/** Words shown around each calculator: page description, how it works, questions. */
export interface ToolContent {
  metaTitle: string;
  metaDescription: string;
  intro: string;
  how: { t: string; d: string }[];
  faqs: { q: string; a: string }[];
}

export const TOOL_CONTENT: Record<string, ToolContent> = {
  'land-area-calculator': {
    metaTitle: 'Land Area Calculator – Sq Ft, Cent, Ground, Acre Converter',
    metaDescription: 'Convert land area between square feet, square metres, cents, grounds, acres and hectares, or find a plot’s area from its length and breadth.',
    intro: 'Convert any area between the units used in Tamil Nadu land deals, or enter a plot’s length and breadth to get its area in every unit.',
    how: [
      { t: 'Pick how you enter it', d: 'Type an area in any unit, or give the plot’s two sides in feet or metres.' },
      { t: 'See every unit at once', d: 'Square feet, square metres, square yards, cents, grounds, acres and hectares update as you type.' },
      { t: 'Check against your documents', d: 'The patta and sale deed state the extent; use this to read them with confidence.' },
    ],
    faqs: [
      { q: 'How many square feet are in a cent?', a: 'One cent is 435.6 sq ft, which is one hundredth of an acre (43,560 sq ft).' },
      { q: 'How big is a ground?', a: 'A ground is 2,400 sq ft, about 5.51 cents. It is the usual unit for plots in and around Chennai.' },
      { q: 'My plot is not a rectangle. What do I enter?', a: 'Use the area from the layout plan or your sale deed in “Convert an area”. Multiplying the sides only works for rectangular plots.' },
    ],
  },
  'stamp-duty-calculator': {
    metaTitle: 'Stamp Duty Calculator Tamil Nadu – Plot & Home Registration Charges',
    metaDescription: 'Calculate stamp duty and registration fee for a plot or home in Tamil Nadu on the sale value or guideline value, including the concession for women.',
    intro: 'Find the stamp duty and registration fee you pay when a sale deed is registered in Tamil Nadu, worked out on the right value.',
    how: [
      { t: 'Enter the sale value', d: 'The price written in the sale deed.' },
      { t: 'Add the guideline value', d: 'If the government guideline value for the land is higher, duty is charged on that instead.' },
      { t: 'Choose the buyer', d: 'Women buying property worth up to ₹10 lakh get 1% off the registration fee.' },
    ],
    faqs: [
      { q: 'What is the guideline value?', a: 'The minimum value per square foot fixed by the Registration Department for each street or survey number. You can look it up on tnreginet.gov.in.' },
      { q: 'Can I include stamp duty in my loan?', a: 'Banks usually do not fund stamp duty and registration, so keep this amount ready in cash along with your down payment.' },
      { q: 'Are these the final charges?', a: 'They are the main government charges. The sub-registrar office will confirm the exact amount, and there are small extra fees for e-stamping and scanning.' },
    ],
  },
  'rent-vs-buy-calculator': {
    metaTitle: 'Rent vs Buy Calculator – Should You Rent or Buy a Home?',
    metaDescription: 'Compare renting with buying a home or plot over the years you choose, including EMI, rent increases, property growth and investment returns.',
    intro: 'Compare what you would own after renting or buying. Change the assumptions to see where the answer flips.',
    how: [
      { t: 'Buying', d: 'You pay a down payment, registration and an EMI, and own a property that may grow in value.' },
      { t: 'Renting', d: 'You pay rent that rises each year, and invest the money you did not put down.' },
      { t: 'Fair comparison', d: 'Each month, whoever spends less invests the difference, so both sides use the same money.' },
    ],
    faqs: [
      { q: 'Why does renting sometimes come out ahead?', a: 'Over short periods, registration costs and early-year interest weigh on buying. Over longer periods, rising rent and property growth usually favour buying.' },
      { q: 'What growth rate should I use?', a: 'Use a modest figure. Past growth in a location is no promise of the future, so try a few rates to see the range.' },
    ],
  },
  'home-loan-prepayment-calculator': {
    metaTitle: 'Home Loan Prepayment Calculator – Interest Saved by Part-Payment',
    metaDescription: 'See how much interest and how many years a home or plot loan part-payment saves, whether you keep the EMI or lower it.',
    intro: 'A part-payment cuts the loan you pay interest on. See how much it saves, and whether to shorten the loan or lower your EMI.',
    how: [
      { t: 'Enter your loan today', d: 'The amount still outstanding, its rate and the years left.' },
      { t: 'Add a part-payment', d: 'A one-time amount, an extra amount every month, or both.' },
      { t: 'Pick what changes', d: 'Keep the EMI and finish sooner (saves the most interest), or keep the tenure and pay a lower EMI.' },
    ],
    faqs: [
      { q: 'Is it better to reduce the tenure or the EMI?', a: 'Reducing the tenure saves more interest. Reducing the EMI eases your monthly budget. Try both to see the difference.' },
      { q: 'When is the best time to prepay?', a: 'Earlier is better, because interest is highest in the first years of a loan.' },
    ],
  },
  'home-loan-eligibility-calculator': {
    metaTitle: 'Home Loan Eligibility Calculator – How Much Can I Borrow?',
    metaDescription: 'Estimate the home or plot loan banks may offer you based on your income, existing EMIs, age, interest rate and tenure.',
    intro: 'Estimate the loan a bank may offer on your income. Banks cap all your EMIs together at a share of what you earn.',
    how: [
      { t: 'Income and EMIs', d: 'Your take-home pay, minus EMIs you already pay, sets the EMI you can add.' },
      { t: 'Tenure and age', d: 'Most banks want the loan repaid by about age 60, which can shorten the tenure.' },
      { t: 'Rate', d: 'A lower rate means the same EMI repays a bigger loan.' },
    ],
    faqs: [
      { q: 'How can I borrow more?', a: 'Add a co-applicant’s income, close small loans first, choose a longer tenure, or keep a good credit score for a better rate.' },
      { q: 'Is the loan for a plot different?', a: 'Banks usually fund 70% to 80% of a plot’s price and need an approved layout. Vishthaw layouts are DTCP approved.' },
    ],
  },
  'home-loan-affordability-calculator': {
    metaTitle: 'Home Loan Affordability Calculator – What Budget Can I Afford?',
    metaDescription: 'Find the plot or home budget your savings and income can support, including the bank’s loan limit, down payment and registration costs.',
    intro: 'Find the budget your savings and income can carry, after the down payment, registration and the bank’s loan limits.',
    how: [
      { t: 'Your savings', d: 'Pay for the down payment and the stamp duty and registration.' },
      { t: 'Your income', d: 'Sets the largest EMI, and so the largest loan, a bank allows.' },
      { t: 'The bank’s limit', d: 'Banks lend only a share of the price, so the rest must come from savings.' },
    ],
    faqs: [
      { q: 'Why is my budget lower than my eligible loan plus savings?', a: 'Stamp duty and registration come from your savings, and banks lend only part of the price, so both limits apply.' },
      { q: 'Should I borrow the full amount I can afford?', a: 'Leave room for emergencies and for building on your plot later. Many buyers keep their EMI well below the maximum.' },
    ],
  },
};
