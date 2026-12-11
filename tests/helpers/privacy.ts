/**
 * Any Thai mobile number (06/08/09 then 8 digits, spaces or dashes allowed) or the Thai country code.
 * It matches the owner's number without spelling it out, so the source never holds it.
 * `6{2}` keeps this file from matching itself.
 */
export const THAI_PHONE = /\+6{2}|(?<!\d)0[689]\d[\s-]?\d{3}[\s-]?\d{4}(?!\d)/;
