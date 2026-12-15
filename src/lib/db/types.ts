/**
 * pending   = đã lưu và mở app ngân hàng, chưa xác nhận chuyển xong.
 * confirmed = đã chi (chuyển khoản xong hoặc trả tiền mặt).
 * cancelled = chỉ còn ở dữ liệu cũ: bản hiện tại huỷ là xoá hẳn khoản chi; danh sách và báo cáo bỏ qua khoản này.
 */
export type ExpenseStatus = 'pending' | 'confirmed' | 'cancelled'

export type TransactionType = 'expense' | 'income'

/** Dữ liệu cũ trước khi có tính năng Thu không có trường `type`, mặc định hiểu là khoản chi. */
export function getTransactionType(item: { type?: TransactionType }): TransactionType {
  return item.type ?? 'expense'
}

export interface Payee {
  bankBin: string
  accountNo: string
  accountName?: string
}

export interface Expense {
  id: string
  /** Loại giao dịch: chi tiêu hoặc thu nhập. Mặc định 'expense' cho dữ liệu cũ. */
  type?: TransactionType
  /** VND, số nguyên dương. */
  amount: number
  categoryId: string
  note?: string
  status: ExpenseStatus
  /** Không có = không qua quét mã QR chuyển khoản. */
  payee?: Payee
  /**
   * appId của app ngân hàng làm nguồn tiền (chi) hoặc nơi nhận tiền (thu), theo bankApps.json.
   * undefined + không có payee = Tiền mặt; undefined + có payee = chuyển khoản từ bản cũ.
   */
  sourceBankAppId?: string
  transferContent?: string
  /** Chuỗi QR gốc, dùng để dựng lại mã có số tiền cho app ngân hàng. */
  qrRaw?: string
  createdAt: number
  confirmedAt?: number
  /**
   * Lần đầu rời WalletScanner (sang app ngân hàng) khi đang ở màn chuyển khoản của khoản này.
   * Chưa có mốc này thì chưa cho bấm "Đã chuyển xong", vì người dùng chưa thể chuyển xong.
   */
  leftForBankAppAt?: number
}

export interface Category {
  id: string
  /** Loại danh mục: chi tiêu hoặc thu nhập. Mặc định 'expense' cho dữ liệu cũ. */
  type?: TransactionType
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
