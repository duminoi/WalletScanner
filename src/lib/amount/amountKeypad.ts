/**
 * Logic của bàn phím nhập số tiền trong app (thay bàn phím số của iOS).
 * Bàn phím có phím "000" và hàng gợi ý để nhập nhanh: gõ "5" là gợi ý 5.000, 50.000,
 * 500.000, 5.000.000 — hầu hết khoản chi hằng ngày đều tròn nghìn.
 */
export type KeypadKey = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '000' | 'backspace'

/** 11 chữ số = tối đa 99.999.999.999 ₫, đủ cho chi tiêu cá nhân và vẫn vừa ô hiển thị. */
export const MAX_AMOUNT_DIGITS = 11

/** Gợi ý khi chưa nhập gì: các mức chi hay gặp. */
export const QUICK_AMOUNTS = [20_000, 50_000, 100_000, 200_000]

/** Gõ tối đa 3 chữ số thì coi là "viết tắt" (5 → 5 nghìn / 5 triệu...) và mới gợi ý. */
const MAX_SHORTHAND_DIGITS = 3
const SUGGESTION_MULTIPLIERS = [1_000, 10_000, 100_000, 1_000_000]

/** Số tiền mới sau khi bấm một phím; `undefined` nghĩa là ô trống. */
export function applyKeypadKey(amount: number | undefined, key: KeypadKey): number | undefined {
  const digits = amount ? String(amount) : ''

  if (key === 'backspace') {
    const shortened = digits.slice(0, -1)
    return shortened ? Number(shortened) : undefined
  }

  // Số tiền không bắt đầu bằng 0: bấm 0 hay 000 khi ô trống thì bỏ qua.
  if (!digits && (key === '0' || key === '000')) return undefined

  const next = digits + key
  if (next.length > MAX_AMOUNT_DIGITS) return amount
  return Number(next)
}

/** Các số tiền gợi ý cho giá trị đang gõ, nhỏ đến lớn. */
export function suggestAmounts(amount: number | undefined): number[] {
  if (!amount) return QUICK_AMOUNTS
  if (String(amount).length > MAX_SHORTHAND_DIGITS) return []

  return SUGGESTION_MULTIPLIERS.map((multiplier) => amount * multiplier).filter(
    (suggestion) => String(suggestion).length <= MAX_AMOUNT_DIGITS,
  )
}
