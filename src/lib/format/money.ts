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
