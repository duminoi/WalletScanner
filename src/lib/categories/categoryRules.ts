import { getTransactionType, type Category, type TransactionType } from '../db/types'
import { normalizeSearchText } from '../format/searchText'

/** Tên dài hơn sẽ bị cắt trong ô danh mục 4 cột ở màn nhập chi tiêu. */
export const MAX_CATEGORY_NAME_LENGTH = 16

/** Trả về câu báo lỗi nếu tên không hợp lệ, `undefined` nếu dùng được. */
export function validateCategoryName(
  name: string,
  categories: Category[],
  editingId?: string,
  type?: TransactionType,
): string | undefined {
  const trimmed = name.trim()
  if (!trimmed) return 'Hãy nhập tên danh mục.'
  if (trimmed.length > MAX_CATEGORY_NAME_LENGTH) {
    return `Tên danh mục tối đa ${MAX_CATEGORY_NAME_LENGTH} ký tự.`
  }

  // So khớp không dấu trong cùng nhóm Thu/Chi để tránh hai danh mục trùng tên nhau.
  const key = normalizeSearchText(trimmed)
  const scoped = type ? categories.filter((category) => getTransactionType(category) === type) : categories
  const duplicate = scoped.some(
    (category) => category.id !== editingId && normalizeSearchText(category.name) === key,
  )
  return duplicate ? 'Đã có danh mục trùng tên.' : undefined
}

/** Thứ tự cho danh mục mới: đứng sau các danh mục hiện có nhưng trước "Khác". */
export function nextCategoryOrder(categories: Category[], fallbackId: string): number {
  const orders = categories.filter((category) => category.id !== fallbackId).map((category) => category.order)
  return orders.length ? Math.max(...orders) + 1 : 1
}

export type MoveDirection = 'up' | 'down'

/**
 * Đổi chỗ danh mục với danh mục liền kề theo thứ tự đang hiển thị.
 * Trả về các danh mục cần ghi lại thứ tự mới; rỗng nếu đã ở đầu/cuối.
 */
export function swapCategoryOrder(
  categories: Category[],
  id: string,
  direction: MoveDirection,
): Pick<Category, 'id' | 'order'>[] {
  const sorted = [...categories].sort((a, b) => a.order - b.order)
  const index = sorted.findIndex((category) => category.id === id)
  const neighbourIndex = direction === 'up' ? index - 1 : index + 1
  if (index === -1 || neighbourIndex < 0 || neighbourIndex >= sorted.length) return []

  const current = sorted[index]
  const neighbour = sorted[neighbourIndex]
  return [
    { id: current.id, order: neighbour.order },
    { id: neighbour.id, order: current.order },
  ]
}
