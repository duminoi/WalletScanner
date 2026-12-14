import { db } from './db'
import type { Expense, ExpenseStatus } from './types'

export type NewExpense = Omit<Expense, 'id' | 'createdAt' | 'confirmedAt'>

export async function addExpense(input: NewExpense): Promise<Expense> {
  const now = Date.now()
  const expense: Expense = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: now,
    confirmedAt: input.status === 'confirmed' ? now : undefined,
  }
  await db.expenses.add(expense)
  return expense
}

export async function setExpenseStatus(id: string, status: ExpenseStatus): Promise<void> {
  await db.expenses.update(id, {
    status,
    confirmedAt: status === 'confirmed' ? Date.now() : undefined,
  })
}

export async function deleteExpense(id: string): Promise<void> {
  await db.expenses.delete(id)
}

export function getExpense(id: string): Promise<Expense | undefined> {
  return db.expenses.get(id)
}

/** Giao dịch trong khoảng [from, to), mới nhất trước. */
export function listExpensesBetween(from: number, to: number): Promise<Expense[]> {
  return db.expenses.where('createdAt').between(from, to, true, false).reverse().toArray()
}

export function listPendingExpenses(): Promise<Expense[]> {
  return db.expenses.where('status').equals('pending').reverse().sortBy('createdAt')
}
