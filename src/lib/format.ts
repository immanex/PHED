/** Format a digits-only Nigerian number for display: 0908 783 8800 / 0700 2255 7433. */
export function formatPhone(digits: string): string {
  if (!/^0\d{9,12}$/.test(digits)) return digits;
  if (digits.length === 11) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  }
  if (digits.length === 12) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 8)} ${digits.slice(8)}`;
  }
  return digits;
}

/** True when a URL leaves this site (used to add external-link treatment). */
export function isExternalHref(href: string): boolean {
  return /^(https?:)?\/\//.test(href);
}
