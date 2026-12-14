import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import type { Navigate } from '../../app/routes'
import { ScreenHeader } from '../../components/ScreenHeader'
import { db } from '../../lib/db/db'
import { listExpensesBetween, listPendingExpenses } from '../../lib/db/expenseRepository'
import type { Category, Expense } from '../../lib/db/types'
import { addMonths, dayKey, formatDayHeading, formatMonth, startOfMonth } from '../../lib/format/date'
import { formatVnd } from '../../lib/format/money'
import { ExpenseRow } from './ExpenseRow'

export function HomeScreen({ navigate }: { navigate: Navigate }) {
  const [month, setMonth] = useState(() => startOfMonth(new Date()))

  const expenses = useLiveQuery(
    () => listExpensesBetween(month.getTime(), addMonths(month, 1).getTime()),
    [month],
  )
  const pendingExpenses = useLiveQuery(listPendingExpenses, [])
  const categories = useLiveQuery(() => db.categories.toArray(), [])
  const categoryById = new Map(categories?.map((category) => [category.id, category]))

  const spentThisMonth = (expenses ?? [])
    .filter((expense) => expense.status === 'confirmed')
    .reduce((total, expense) => total + expense.amount, 0)

  const openExpense = (expense: Expense) =>
    expense.status === 'pending' && navigate({ name: 'transfer', expenseId: expense.id })

  return (
    <div className="flex min-h-full flex-col">
      <ScreenHeader
        title="WalletScanner"
        action={
          <button
            type="button"
            onClick={() => navigate({ name: 'settings' })}
            className="rounded-full p-2 text-xl"
            aria-label="Cài đặt"
          >
            ⚙️
          </button>
        }
      />

      <main className="flex-1 space-y-4 p-4 pb-32">
        <section className="rounded-2xl bg-brand-700 p-4 text-white">
          <div className="flex items-center justify-between">
            <button type="button" onClick={() => setMonth(addMonths(month, -1))} aria-label="Tháng trước" className="px-2 text-xl">‹</button>
            <span className="text-sm font-medium">{formatMonth(month)}</span>
            <button type="button" onClick={() => setMonth(addMonths(month, 1))} aria-label="Tháng sau" className="px-2 text-xl">›</button>
          </div>
          <div className="mt-2 text-center text-sm opacity-80">Đã chi</div>
          <div className="text-center text-3xl font-bold tabular-nums">{formatVnd(spentThisMonth)}</div>
        </section>

        {pendingExpenses && pendingExpenses.length > 0 && (
          <section>
            <h2 className="mb-2 text-sm font-semibold text-amber-700">
              Chờ xác nhận chuyển khoản ({pendingExpenses.length})
            </h2>
            <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-amber-200 bg-amber-50">
              {pendingExpenses.map((expense) => (
                <ExpenseRow
                  key={expense.id}
                  expense={expense}
                  category={categoryById.get(expense.categoryId)}
                  onClick={() => openExpense(expense)}
                />
              ))}
            </ul>
          </section>
        )}

        <ExpensesByDay expenses={expenses ?? []} categoryById={categoryById} onOpen={openExpense} />
      </main>

      <nav className="safe-bottom fixed inset-x-0 bottom-0 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-md items-center gap-3 p-3">
          <button
            type="button"
            onClick={() => navigate({ name: 'expense-form', draft: {} })}
            className="flex-1 rounded-xl border border-slate-300 py-3 font-semibold text-slate-700"
          >
            ✍️ Nhập tay
          </button>
          <button
            type="button"
            onClick={() => navigate({ name: 'scan' })}
            className="flex-[2] rounded-xl bg-brand-700 py-3 font-semibold text-white"
          >
            📷 Quét mã QR
          </button>
        </div>
      </nav>
    </div>
  )
}

interface ExpensesByDayProps {
  expenses: Expense[]
  categoryById: Map<string, Category>
  onOpen: (expense: Expense) => void
}

function ExpensesByDay({ expenses, categoryById, onOpen }: ExpensesByDayProps) {
  if (expenses.length === 0) {
    return <p className="py-10 text-center text-slate-500">Chưa có chi tiêu nào trong tháng này.</p>
  }

  const groups = new Map<string, Expense[]>()
  for (const expense of expenses) {
    const key = dayKey(expense.createdAt)
    groups.set(key, [...(groups.get(key) ?? []), expense])
  }

  return (
    <>
      {[...groups.values()].map((dayExpenses) => (
        <section key={dayKey(dayExpenses[0].createdAt)}>
          <h2 className="mb-2 text-sm font-semibold text-slate-500 first-letter:uppercase">
            {formatDayHeading(dayExpenses[0].createdAt)}
          </h2>
          <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white">
            {dayExpenses.map((expense) => (
              <ExpenseRow
                key={expense.id}
                expense={expense}
                category={categoryById.get(expense.categoryId)}
                onClick={() => onOpen(expense)}
              />
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
