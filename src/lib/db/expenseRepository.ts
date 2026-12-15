import { db } from './db'
import type { Expense, ExpenseStatus } from './types'

export type NewExpense = Omit<Expense, 'id' | 'createdAt' | 'confirmedAt'> & {
  /** Cho phép truyền thời gian khi người dùng ghi bù giao dịch của ngày/giờ trước. */
  createdAt?: number
}

export type ExpenseUpdate = Pick<
  Expense,
  'type' | 'amount' | 'categoryId' | 'note' | 'transferContent' | 'createdAt' | 'sourceBankAppId'
>

export async function addExpense(input: NewExpense): Promise<Expense> {
  const now = Date.now()
  const expense: Expense = {
    ...input,
    type: input.type ?? 'expense',
    id: crypto.randomUUID(),
    createdAt: input.createdAt ?? now,
    confirmedAt: input.status === 'confirmed' ? now : undefined,
  }
  await db.expenses.add(expense)
  return expense
}

export async function updateExpense(id: string, patch: ExpenseUpdate): Promise<void> {
  await db.expenses.update(id, patch)
}

export async function setExpenseSourceBankApp(id: string, sourceBankAppId: string): Promise<void> {
  await db.expenses.update(id, { sourceBankAppId })
}

export async function setExpenseStatus(
  id: string,
  status: ExpenseStatus,
  sourceBankAppId?: string,
): Promise<void> {
  const patch: Partial<Expense> = {
    status,
    confirmedAt: status === 'confirmed' ? Date.now() : undefined,
  }
  if (sourceBankAppId !== undefined) patch.sourceBankAppId = sourceBankAppId
  await db.expenses.update(id, patch)
}

/** Chỉ ghi lần rời app đầu tiên; các lần rời sau không đổi mốc. */
export async function markLeftForBankApp(id: string): Promise<void> {
  await db.expenses
    .where('id')
    .equals(id)
    .filter((expense) => expense.leftForBankAppAt === undefined)
    .modify({ leftForBankAppAt: Date.now() })
}

export async function deleteExpense(id: string): Promise<void> {
  await db.expenses.delete(id)
}

export function getExpense(id: string): Promise<Expense | undefined> {
  return db.expenses.get(id)
}

/**
 * Giao dịch trong khoảng [from, to), mới nhất trước.
 * Bỏ qua khoản `cancelled`: bản hiện tại xoá hẳn khi huỷ, nhưng dữ liệu cũ hoặc file sao lưu
 * cũ vẫn có thể còn các khoản này và người dùng không muốn thấy chúng nữa.
 */
export function listExpensesBetween(from: number, to: number): Promise<Expense[]> {
  return db.expenses
    .where('createdAt')
    .between(from, to, true, false)
    .reverse()
    .filter((expense) => expense.status !== 'cancelled')
    .toArray()
}

export function listPendingExpenses(): Promise<Expense[]> {
  return db.expenses.where('status').equals('pending').reverse().sortBy('createdAt')
}
