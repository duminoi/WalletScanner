const vndFormatter = new Intl.NumberFormat('vi-VN')

/** 150000 → "150.000 ₫" */
export function formatVnd(amount: number): string {
  return `${vndFormatter.format(amount)} ₫`
}

/** 150000 → "150.000" (dùng trong ô nhập). */
export function formatAmountInput(amount: number | undefined): string {
  return amount ? vndFormatter.format(amount) : ''
}

/** "150.000" hoặc "150000" → 150000; chuỗi rỗng → undefined. */
export function parseAmountInput(text: string): number | undefined {
  const digits = text.replace(/\D/g, '')
  return digits ? Number(digits) : undefined
}

const MILLION = 1_000_000
const THOUSAND = 1_000

/** Số tiền rút gọn cho ô nhỏ (ô lịch): 10000 → "10k", 1250000 → "1,3tr", 500 → "500". */
export function formatShortVnd(amount: number): string {
  if (amount >= MILLION) {
    const millions = Math.round((amount / MILLION) * 10) / 10
    return `${String(millions).replace('.', ',')}tr`
  }
  if (amount >= THOUSAND) return `${Math.round(amount / THOUSAND)}k`
  return String(amount)
}

/** 150000 → "150.000" (không kèm ₫), dùng khi ký hiệu ₫ được vẽ riêng cỡ nhỏ hơn. */
export function formatVndDigits(amount: number): string {
  return vndFormatter.format(amount)
}
