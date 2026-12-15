import type { Category, TransactionType } from './types'

/** Danh mục chi tiêu tạo sẵn ở lần mở đầu tiên. id cố định để file sao lưu giữa các máy khớp nhau. */
export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'food', type: 'expense', name: 'Ăn uống', icon: '🍜', color: '#f97316', order: 1 },
  { id: 'transport', type: 'expense', name: 'Đi lại', icon: '🛵', color: '#0ea5e9', order: 2 },
  { id: 'shopping', type: 'expense', name: 'Mua sắm', icon: '🛍️', color: '#a855f7', order: 3 },
  { id: 'bills', type: 'expense', name: 'Hoá đơn', icon: '🧾', color: '#eab308', order: 4 },
  { id: 'entertainment', type: 'expense', name: 'Giải trí', icon: '🎬', color: '#ec4899', order: 5 },
  { id: 'health', type: 'expense', name: 'Sức khoẻ', icon: '💊', color: '#22c55e', order: 6 },
  { id: 'family', type: 'expense', name: 'Gia đình', icon: '🏠', color: '#14b8a6', order: 7 },
  { id: 'other', type: 'expense', name: 'Khác', icon: '📦', color: '#64748b', order: 99 },
]

/** Danh mục thu nhập tạo sẵn, tự bổ sung cho cả máy đang nâng cấp từ bản cũ. */
export const DEFAULT_INCOME_CATEGORIES: Category[] = [
  { id: 'income-salary', type: 'income', name: 'Lương', icon: '💼', color: '#0d9488', order: 1 },
  { id: 'income-bonus', type: 'income', name: 'Thưởng', icon: '🎁', color: '#f59e0b', order: 2 },
  { id: 'income-freelance', type: 'income', name: 'Làm thêm', icon: '💻', color: '#6366f1', order: 3 },
  { id: 'income-refund', type: 'income', name: 'Hoàn tiền', icon: '🔄', color: '#0ea5e9', order: 4 },
  { id: 'income-invest', type: 'income', name: 'Đầu tư', icon: '📈', color: '#22c55e', order: 5 },
  { id: 'income-other', type: 'income', name: 'Thu khác', icon: '💰', color: '#64748b', order: 99 },
]

/** Danh mục mặc định cho khoản chi khi xoá danh mục gốc. Không xoá được. */
export const FALLBACK_CATEGORY_ID = 'other'

/** Danh mục mặc định cho khoản thu khi xoá danh mục thu gốc. Không xoá được. */
export const FALLBACK_INCOME_CATEGORY_ID = 'income-other'

export function fallbackCategoryIdFor(type: TransactionType): string {
  return type === 'income' ? FALLBACK_INCOME_CATEGORY_ID : FALLBACK_CATEGORY_ID
}

/** Danh mục chọn sẵn khi mở form nhập mới theo loại giao dịch. */
export function defaultCategoryIdFor(type: TransactionType): string {
  return type === 'income' ? 'income-salary' : FALLBACK_CATEGORY_ID
}

/** Bảng màu cho danh mục người dùng tự tạo: màu của danh mục sẵn có cộng thêm vài màu. */
export const CATEGORY_COLOR_CHOICES = [
  ...DEFAULT_CATEGORIES.map((category) => category.color),
  '#ef4444',
  '#84cc16',
  '#6366f1',
  '#78716c',
]

/** Emoji gợi ý khi tạo danh mục; chia nhóm ăn uống, đi lại, nhà cửa, cá nhân, thu nhập & khác. */
export const CATEGORY_ICON_CHOICES = [
  '🍜', '☕', '🍺', '🛒', '🍰', '🍱',
  '🛵', '🚗', '⛽', '🚌', '✈️', '🅿️',
  '🏠', '💡', '📱', '🧾', '🛠️', '🐶',
  '👕', '💄', '💊', '🏋️', '📚', '🎮',
  '🎬', '🎁', '👶', '❤️', '💼', '💰',
  '💻', '📈', '🔄', '💵', '🏦', '📦',
]
