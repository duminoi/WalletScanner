import type { Category } from './types'

/** Danh mục tạo sẵn ở lần mở đầu tiên. id cố định để file sao lưu giữa các máy khớp nhau. */
export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'food', name: 'Ăn uống', icon: '🍜', color: '#f97316', order: 1 },
  { id: 'transport', name: 'Đi lại', icon: '🛵', color: '#0ea5e9', order: 2 },
  { id: 'shopping', name: 'Mua sắm', icon: '🛍️', color: '#a855f7', order: 3 },
  { id: 'bills', name: 'Hoá đơn', icon: '🧾', color: '#eab308', order: 4 },
  { id: 'entertainment', name: 'Giải trí', icon: '🎬', color: '#ec4899', order: 5 },
  { id: 'health', name: 'Sức khoẻ', icon: '💊', color: '#22c55e', order: 6 },
  { id: 'family', name: 'Gia đình', icon: '🏠', color: '#14b8a6', order: 7 },
  { id: 'other', name: 'Khác', icon: '📦', color: '#64748b', order: 99 },
]

export const FALLBACK_CATEGORY_ID = 'other'
