import type { Payee } from '../lib/db/types'

/** Thông tin điền sẵn cho màn nhập chi tiêu, lấy từ mã QR vừa quét (hoặc rỗng khi nhập tay). */
export interface ExpenseDraft {
  payee?: Payee
  amount?: number
  transferContent?: string
  qrRaw?: string
}

/**
 * App chỉ có vài màn hình nên điều hướng bằng state, không cần thư viện router.
 * Màn "transfer" nhận id giao dịch đã lưu để luôn đọc lại dữ liệu mới nhất từ DB.
 */
export type Route =
  | { name: 'home' }
  | { name: 'scan' }
  | { name: 'expense-form'; draft: ExpenseDraft }
  | { name: 'transfer'; expenseId: string }
  | { name: 'settings' }

export type Navigate = (route: Route) => void

/** Phím tắt iOS mở "/?action=scan" để vào thẳng màn quét. */
export function initialRouteFromUrl(url: URL): Route {
  return url.searchParams.get('action') === 'scan' ? { name: 'scan' } : { name: 'home' }
}
