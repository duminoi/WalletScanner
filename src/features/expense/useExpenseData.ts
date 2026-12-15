import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../lib/db/db'
import { listExpensesBetween } from '../../lib/db/expenseRepository'
import type { Category } from '../../lib/db/types'
import { addMonths } from '../../lib/format/date'

/** Danh mục tra theo id; tự cập nhật khi danh mục đổi. */
export function useCategoryMap(): Map<string, Category> {
  const categories = useLiveQuery(() => db.categories.toArray(), [])
  return new Map(categories?.map((category) => [category.id, category]))
}

/** Mọi khoản trong tháng (mới nhất trước). `undefined` khi đang đọc DB lần đầu. */
export function useMonthExpenses(month: Date) {
  return useLiveQuery(() => listExpensesBetween(month.getTime(), addMonths(month, 1).getTime()), [month])
}
