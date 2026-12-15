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
  | { name: 'history' }
  | { name: 'reports' }
  | { name: 'scan' }
  | { name: 'expense-form'; draft: ExpenseDraft }
  | { name: 'expense-detail'; expenseId: string; returnTo: TabRouteName }
  | { name: 'expense-edit'; expenseId: string; returnTo: TabRouteName }
  | { name: 'transfer'; expenseId: string }
  | { name: 'settings' }
  | { name: 'bank-apps' }
  | { name: 'categories' }

export type Navigate = (route: Route) => void

/** Các màn có thanh menu dưới. Màn quét, nhập và chuyển khoản dùng toàn màn hình để tập trung. */
export const TAB_ROUTE_NAMES = ['home', 'history', 'reports', 'settings'] as const
export type TabRouteName = (typeof TAB_ROUTE_NAMES)[number]

export function isTabRoute(route: Route): route is Extract<Route, { name: TabRouteName }> {
  return (TAB_ROUTE_NAMES as readonly string[]).includes(route.name)
}

/** Phím tắt iOS mở "/?action=scan" để vào thẳng màn quét. */
export function initialRouteFromUrl(url: URL): Route {
  return url.searchParams.get('action') === 'scan' ? { name: 'scan' } : { name: 'home' }
}
