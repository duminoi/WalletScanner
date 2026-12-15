/**
 * pending   = đã lưu và mở app ngân hàng, chưa xác nhận chuyển xong.
 * confirmed = đã chi (chuyển khoản xong hoặc trả tiền mặt).
 * cancelled = không chuyển nữa; giữ lại để biết, không tính vào tổng chi.
 */
export type ExpenseStatus = 'pending' | 'confirmed' | 'cancelled'

export interface Payee {
  bankBin: string
  accountNo: string
  accountName?: string
}

export interface Expense {
  id: string
  /** VND, số nguyên dương. */
  amount: number
  categoryId: string
  note?: string
  status: ExpenseStatus
  /** Không có = chi tiền mặt / nhập tay, không qua chuyển khoản. */
  payee?: Payee
  transferContent?: string
  /** Chuỗi QR gốc, dùng để dựng lại mã có số tiền cho app ngân hàng. */
  qrRaw?: string
  createdAt: number
  confirmedAt?: number
}

export interface Category {
  id: string
  name: string
  icon: string
  color: string
  order: number
}

export interface AppSettings {
  /** appId của app ngân hàng mặc định, theo danh sách VietQR. Luôn nằm trong `enabledBankAppIds`. */
  bankAppId: string
  /** Các app ngân hàng người dùng đang dùng (bật công tắc); được chọn ở màn chuyển khoản. */
  enabledBankAppIds: string[]
}
