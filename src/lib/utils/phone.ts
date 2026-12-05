/**
 * Indian mobile number handling.
 *
 * Lead de-duplication depends ENTIRELY on normalization being deterministic:
 * "98422 96971", "+91 9842296971", "09842296971" and "919842296971" must all
 * collapse to exactly one stored value, or the same person creates several
 * lead documents. Always store and query using normalizeIndianMobile().
 */

/** Strips everything that isn't a digit. */
function digitsOnly(input: string): string {
  return input.replace(/\D/g, '');
}

/**
 * Returns the canonical "+91XXXXXXXXXX" form, or null if not a valid
 * Indian mobile number. Indian mobiles are 10 digits starting 6-9.
 */
export function normalizeIndianMobile(input: string): string | null {
  if (!input) return null;
  let d = digitsOnly(input);

  // Strip country code / trunk prefixes in the order they'd appear.
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  else if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  else if (d.length === 13 && d.startsWith('091')) d = d.slice(3);

  if (!/^[6-9]\d{9}$/.test(d)) return null;
  return `+91${d}`;
}

export function isValidIndianMobile(input: string): boolean {
  return normalizeIndianMobile(input) !== null;
}

/** Display helper: "+919842296971" -> "+91 98422 96971". Never used as a key. */
export function formatIndianMobile(normalized: string): string {
  const d = digitsOnly(normalized);
  const local = d.length === 12 && d.startsWith('91') ? d.slice(2) : d;
  if (local.length !== 10) return normalized;
  return `+91 ${local.slice(0, 5)} ${local.slice(5)}`;
}
