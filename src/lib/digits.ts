/**
 * Converts Persian/Arabic-Indic digits to ASCII and strips every non-digit.
 * Callers decide the final length (mobile: 11, OTP: 6).
 */
export function normalizeDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/\D/g, "");
}
