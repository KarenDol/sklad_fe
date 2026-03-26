/** Mask: +7 (XXX) XXX-XXXX — 10 digits after +7. */

export function formatPhoneMask(value: string): string {
  const digits = (value || "").replace(/\D/g, "").slice(0, 11)
  if (digits.length === 0) return ""
  let d = digits
  if (d[0] === "8") d = "7" + d.slice(1)
  if (d[0] !== "7") d = "7" + d
  const a = d.slice(1, 4)   // XXX
  const b = d.slice(4, 7)    // XXX
  const c = d.slice(7, 11)   // XXXX
  let out = "+7 ("
  if (a.length) out += a
  if (a.length >= 3) out += ") "
  if (b.length) out += b
  if (b.length >= 3) out += "-"
  if (c.length) out += c
  return out
}

/** Format existing value (e.g. from API) for display. */
export function formatPhoneDisplay(value: string | null | undefined): string {
  if (value == null || value === "") return ""
  return formatPhoneMask(value)
}
