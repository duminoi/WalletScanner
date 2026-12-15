import { useState } from 'react'
import type { Navigate } from '../../app/routes'
import { EmptyState } from '../../components/EmptyState'
import { MonthSwitcher } from '../../components/MonthSwitcher'
import { PageHeader } from '../../components/PageHeader'
import type { Expense } from '../../lib/db/types'
import { startOfMonth } from '../../lib/format/date'
import { formatVnd } from '../../lib/format/money'
import { spentOnly, sumAmount } from '../../lib/reports/monthReport'
import { ExpenseDayGroups } from './ExpenseDayGroups'
import { useCategoryMap, useMonthExpenses } from './useExpenseData'

/** Toàn bộ chi tiêu theo tháng, kể cả khoản chờ xác nhận và đã huỷ. */
export function HistoryScreen({ navigate }: { navigate: Navigate }) {
  const [month, setMonth] = useState(() => startOfMonth(new Date()))
  const expenses = useMonthExpenses(month)
  const categoryById = useCategoryMap()

  const openExpense = (expense: Expense) =>
    expense.status === 'pending' && navigate({ name: 'transfer', expenseId: expense.id })

  return (
    <div className="min-h-full pb-32">
      <PageHeader title="Lịch sử" />

      <main className="space-y-5 px-4 pt-2">
        <div className="space-y-2">
          <MonthSwitcher month={month} onChange={setMonth} />
          <p className="text-center text-[13px] text-slate-500">
            {expenses?.length ?? 0} khoản · đã chi{' '}
            <span className="font-semibold text-slate-700 tabular-nums">
              {formatVnd(sumAmount(spentOnly(expenses ?? [])))}
            </span>
          </p>
        </div>

        {expenses && expenses.length === 0 ? (
          <EmptyState title="Không có khoản chi nào trong tháng này." />
        ) : (
          <ExpenseDayGroups expenses={expenses ?? []} categoryById={categoryById} onOpen={openExpense} />
        )}
      </main>
    </div>
  )
}
