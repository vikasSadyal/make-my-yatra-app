/**
 * Supported display currencies and approximate conversion rates from INR.
 */
export const CURRENCIES = [
  { code: 'INR', symbol: '₹', label: 'INR (₹)', rate: 1 },
  { code: 'USD', symbol: '$', label: 'USD ($)', rate: 85 },
  { code: 'EUR', symbol: '€', label: 'EUR (€)', rate: 92 },
  { code: 'GBP', symbol: '£', label: 'GBP (£)', rate: 108 },
  { code: 'AED', symbol: 'AED ', label: 'AED', rate: 23 },
];

/**
 * Converts an INR price string (e.g. "₹2,400 / night") into the selected currency.
 */
export function formatCurrencyPrice(inrPrice, currencyCode = 'INR') {
  if (!inrPrice || currencyCode === 'INR') {
    return inrPrice;
  }

  const target = CURRENCIES.find((c) => c.code === currencyCode);
  if (!target) {
    return inrPrice;
  }

  const match = String(inrPrice).match(/₹\s*([\d,]+)(.*)/);
  if (!match) {
    return inrPrice;
  }

  const amountInr = Number(match[1].replace(/,/g, ''));
  const suffix = match[2] || '';
  if (!Number.isFinite(amountInr)) {
    return inrPrice;
  }

  const converted = Math.max(1, Math.round(amountInr / target.rate));
  return `${target.symbol}${converted.toLocaleString('en-US')}${suffix}`;
}
