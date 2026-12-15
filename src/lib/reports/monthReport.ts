import { getTransactionType, type Expense } from '../db/types'
import { dayKey } from '../format/date'

/** Chỉ khoản đã chi (xác nhận) mới tính vào tổng chi; bỏ qua khoản Thu, chờ xác nhận và đã huỷ. */
export function spentOnly(expenses: Expense[]): Expense[] {
  return expenses.filter((expense) => expense.status === 'confirmed' && getTransactionType(expense) === 'expense')
}

/** Chỉ khoản Thu đã xác nhận mới tính vào tổng thu. */
export function incomeOnly(expenses: Expense[]): Expense[] {
  return expenses.filter((expense) => expense.status === 'confirmed' && getTransactionType(expense) === 'income')
}

/** Chênh lệch ròng (Thu − Chi) của tập giao dịch. */
export function netAmount(expenses: Expense[]): number {
  return sumAmount(incomeOnly(expenses)) - sumAmount(spentOnly(expenses))
}

export function sumAmount(expenses: Expense[]): number {
  return expenses.reduce((total, expense) => total + expense.amount, 0)
}

export interface CategoryTotal {
  categoryId: string
  amount: number
  /** Phần trăm làm tròn trên tổng các khoản truyền vào. */
  percent: number
}

/** Tổng chi theo danh mục, lớn nhất trước. */
export function totalsByCategory(expenses: Expense[]): CategoryTotal[] {
  const total = sumAmount(expenses)
  const amountById = new Map<string, number>()
  for (const expense of expenses) {
    amountById.set(expense.categoryId, (amountById.get(expense.categoryId) ?? 0) + expense.amount)
  }
  return [...amountById.entries()]
    .map(([categoryId, amount]) => ({
      categoryId,
      amount,
      percent: total ? Math.round((amount / total) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount)
}

/** Tổng chi từng ngày, khoá theo `dayKey`. */
export function totalsByDay(expenses: Expense[]): Map<string, number> {
  const totals = new Map<string, number>()
  for (const expense of expenses) {
    const key = dayKey(expense.createdAt)
    totals.set(key, (totals.get(key) ?? 0) + expense.amount)
  }
  return totals
}

/** Số mức màu của lịch nhiệt (không tính mức 0 = không chi). */
export const HEAT_LEVELS = 4

/**
 * Mức đậm nhạt 0..HEAT_LEVELS của một ngày, so với ngày chi nhiều nhất trong tháng.
 * Lấy căn bậc hai của tỉ lệ: một khoản lớn (tiền nhà) không kéo mọi ngày còn lại về cùng
 * một mức nhạt nhất, nên vẫn phân biệt được ngày chi 30k với ngày chi 300k.
 */
export function heatLevel(amount: number, maxAmount: number): number {
  if (amount <= 0 || maxAmount <= 0) return 0
  return Math.max(1, Math.ceil(Math.sqrt(amount / maxAmount) * HEAT_LEVELS))
}
