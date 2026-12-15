import { nextCategoryOrder, swapCategoryOrder, type MoveDirection } from '../categories/categoryRules'
import { db } from './db'
import {
  DEFAULT_INCOME_CATEGORIES,
  FALLBACK_CATEGORY_ID,
  FALLBACK_INCOME_CATEGORY_ID,
  fallbackCategoryIdFor,
} from './defaultCategories'
import { getTransactionType, type Category, type TransactionType } from './types'

export type CategoryInput = Pick<Category, 'name' | 'icon' | 'color'> & { type?: TransactionType }

/**
 * Máy nâng cấp từ bản cũ chưa có danh mục Thu: bổ sung bộ mặc định một lần duy nhất,
 * giữ nguyên toàn bộ danh mục Chi người dùng đã chỉnh.
 */
export async function ensureIncomeCategories(): Promise<void> {
  const all = await db.categories.toArray()
  if (all.some((category) => getTransactionType(category) === 'income')) return
  await db.categories.bulkPut(DEFAULT_INCOME_CATEGORIES)
}

export async function listCategories(type?: TransactionType): Promise<Category[]> {
  const all = await db.categories.orderBy('order').toArray()
  if (!type) return all
  return all.filter((category) => getTransactionType(category) === type)
}

export async function addCategory(input: CategoryInput): Promise<Category> {
  const type = input.type ?? 'expense'
  const existing = await listCategories(type)
  const category: Category = {
    name: input.name.trim(),
    icon: input.icon,
    color: input.color,
    type,
    id: crypto.randomUUID(),
    order: nextCategoryOrder(existing, fallbackCategoryIdFor(type)),
  }
  await db.categories.add(category)
  return category
}

export async function updateCategory(id: string, input: Pick<Category, 'name' | 'icon' | 'color'>): Promise<void> {
  await db.categories.update(id, { ...input, name: input.name.trim() })
}

export function countExpensesInCategory(id: string): Promise<number> {
  return db.expenses.where('categoryId').equals(id).count()
}

/** Giao dịch của danh mục bị xoá chuyển sang danh mục "Khác" cùng loại để tổng không bị hụt. */
export async function deleteCategory(id: string): Promise<void> {
  if (id === FALLBACK_CATEGORY_ID || id === FALLBACK_INCOME_CATEGORY_ID) {
    throw new Error('Không xoá được danh mục mặc định vì nó giữ các giao dịch của danh mục đã xoá.')
  }
  await db.transaction('rw', db.categories, db.expenses, async () => {
    const target = await db.categories.get(id)
    const fallbackId = fallbackCategoryIdFor(target ? getTransactionType(target) : 'expense')
    await db.expenses.where('categoryId').equals(id).modify({ categoryId: fallbackId })
    await db.categories.delete(id)
  })
}

export async function moveCategory(id: string, direction: MoveDirection): Promise<void> {
  await db.transaction('rw', db.categories, async () => {
    const target = await db.categories.get(id)
    if (!target) return
    const type = getTransactionType(target)
    const sameType = (await db.categories.toArray()).filter((category) => getTransactionType(category) === type)
    const updates = swapCategoryOrder(sameType, id, direction)
    await Promise.all(updates.map(({ id: categoryId, order }) => db.categories.update(categoryId, { order })))
  })
}
