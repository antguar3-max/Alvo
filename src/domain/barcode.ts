/** The last digit of a product barcode is worked out from the others, which catches misreads. */
function hasValidCheckDigit(code: string): boolean {
  const digits = [...code].map(Number).reverse();
  const sum = digits.reduce((total, digit, i) => total + digit * (i % 2 ? 3 : 1), 0);
  return sum % 10 === 0;
}

/** Small US packages squeeze a 12-digit code into 8. Databases list the full one. */
function expandUpcE(code: string): string {
  const body = code.slice(1, 7);
  const last = body.slice(5);
  const check = code.slice(7);
  if ('012'.includes(last)) return `0${body.slice(0, 2)}${last}0000${body.slice(2, 5)}${check}`;
  if (last === '3') return `0${body.slice(0, 3)}00000${body.slice(3, 5)}${check}`;
  if (last === '4') return `0${body.slice(0, 4)}00000${body.slice(4, 5)}${check}`;
  return `0${body.slice(0, 5)}0000${last}${check}`;
}

/** Turns scanned or typed text into a product barcode, or null if it can't be one. */
export function parseBarcode(text: string): string | null {
  const digits = text.replace(/[\s-]/g, '');
  if (!/^(\d{8}|\d{12,14})$/.test(digits)) return null;
  // Eight digits starting with 0 are the short US kind. The European kind doesn't use 0 on products.
  const code = digits.length === 8 && digits.startsWith('0') ? expandUpcE(digits) : digits;
  return hasValidCheckDigit(code) && Number(code) > 0 ? code : null;
}
