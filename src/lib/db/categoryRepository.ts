import { nextCategoryOrder, swapCategoryOrder, type MoveDirection } from '../categories/categoryRules'
import { db } from './db'
import { FALLBACK_CATEGORY_ID } from './defaultCategories'
import type { Category } from './types'

export type CategoryInput = Pick<Category, 'name' | 'icon' | 'color'>

export function listCategories(): Promise<Category[]> {
  return db.categories.orderBy('order').toArray()
}

export async function addCategory(input: CategoryInput): Promise<Category> {
  const existing = await db.categories.toArray()
  const category: Category = {
    ...input,
    name: input.name.trim(),
    id: crypto.randomUUID(),
    order: nextCategoryOrder(existing, FALLBACK_CATEGORY_ID),
  }
  await db.categories.add(category)
  return category
}

export async function updateCategory(id: string, input: CategoryInput): Promise<void> {
  await db.categories.update(id, { ...input, name: input.name.trim() })
}

export function countExpensesInCategory(id: string): Promise<number> {
  return db.expenses.where('categoryId').equals(id).count()
}

/** Khoản chi của danh mục bị xoá chuyển sang "Khác" để tổng chi và báo cáo không bị hụt. */
export async function deleteCategory(id: string): Promise<void> {
  if (id === FALLBACK_CATEGORY_ID) {
    throw new Error('Không xoá được danh mục "Khác" vì nó giữ các khoản chi của danh mục đã xoá.')
  }
  await db.transaction('rw', db.categories, db.expenses, async () => {
    await db.expenses.where('categoryId').equals(id).modify({ categoryId: FALLBACK_CATEGORY_ID })
    await db.categories.delete(id)
  })
}

export async function moveCategory(id: string, direction: MoveDirection): Promise<void> {
  await db.transaction('rw', db.categories, async () => {
    const updates = swapCategoryOrder(await db.categories.toArray(), id, direction)
    await Promise.all(updates.map(({ id: categoryId, order }) => db.categories.update(categoryId, { order })))
  })
}
