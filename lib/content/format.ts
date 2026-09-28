/** Presentation of numbers held as plain rupees. */

/** 120000 -> "₹1,20,000" (Indian digit grouping). */
export function inr(amount: number | null | undefined): string {
  if (amount == null || Number.isNaN(amount)) return "—";
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export const perSem = (n?: number | null) => (n == null ? "—" : `${inr(n)}/sem`);
export const perYear = (n?: number | null) => (n == null ? "—" : `${inr(n)}/yr`);
export const perMonth = (n?: number | null) => (n == null ? "—" : `${inr(n)}/mo`);

/** Registration fee: 0 reads as "Nil", unknown as "—". */
export function registrationLabel(n?: number | null): string {
  if (n == null) return "—";
  return n === 0 ? "Nil" : inr(n);
}

/** "+918112592546" -> "+91 81125 92546". */
export function formatPhone(e164: string): string {
  const m = /^\+91(\d{5})(\d{5})$/.exec(e164);
  return m ? `+91 ${m[1]} ${m[2]}` : e164;
}

/**
 * Replace {token} placeholders used in editor-written text. Unknown tokens are
 * left visible so a typo shows up on the page rather than silently vanishing.
 */
export function fill(text: string | undefined | null, vars: Record<string, string | number>): string {
  if (!text) return "";
  return text.replace(/\{(\w+)\}/g, (whole, key: string) =>
    key in vars ? String(vars[key]) : whole
  );
}
