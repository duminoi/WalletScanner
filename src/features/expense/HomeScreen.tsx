import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import type { Navigate } from '../../app/routes'
import { card, primaryButton, secondaryButton } from '../../components/buttonStyles'
import { EmptyState } from '../../components/EmptyState'
import { HeroAmount, HeroHeader } from '../../components/HeroHeader'
import { Icon } from '../../components/Icon'
import { useToday } from '../../components/useToday'
import { listPendingExpenses } from '../../lib/db/expenseRepository'
import type { Expense } from '../../lib/db/types'
import { formatWeekdayDate, startOfMonth } from '../../lib/format/date'
import { formatVnd } from '../../lib/format/money'
import { incomeOnly, netAmount, spentOnly, sumAmount, totalsByCategory } from '../../lib/reports/monthReport'
import { CategoryShareBar } from '../reports/CategoryShareBar'
import { ExpenseRow } from './ExpenseRow'
import { useCategoryMap, useMonthExpenses } from './useExpenseData'

/** Số khoản hiện ở mục "Gần đây"; xem đủ ở màn Lịch sử. */
const RECENT_LIMIT = 5

export function HomeScreen({ navigate }: { navigate: Navigate }) {
  const openedAt = useToday()
  // Giữ cùng một object Date: useLiveQuery chạy lại truy vấn mỗi khi tham số đổi tham chiếu.
  const [month] = useState(() => startOfMonth(new Date(openedAt)))

  const expenses = useMonthExpenses(month)
  const pendingExpenses = useLiveQuery(listPendingExpenses, [])
  const categoryById = useCategoryMap()

  const spentExpenses = spentOnly(expenses ?? [])
  const totalSpent = sumAmount(spentExpenses)
  const totalIncome = sumAmount(incomeOnly(expenses ?? []))
  const monthNet = netAmount(expenses ?? [])
  const hasActivity = totalSpent > 0 || totalIncome > 0
  // Khoản chờ xác nhận đã có nhóm riêng ở trên, không lặp lại trong "Gần đây".
  const recentExpenses = (expenses ?? []).filter((expense) => expense.status !== 'pending').slice(0, RECENT_LIMIT)
  const hasPending = (pendingExpenses?.length ?? 0) > 0

  const openExpense = (expense: Expense) =>
    expense.status === 'pending'
      ? navigate({ name: 'transfer', expenseId: expense.id })
      : navigate({ name: 'expense-detail', expenseId: expense.id, returnTo: 'home' })

  return (
    <div className="min-h-full pb-32">
      <HeroHeader>
        <div className="text-[15px] text-brand-100">{formatWeekdayDate(openedAt)}</div>
        <h1 className="mt-3 text-[17px] font-semibold">Đã chi tháng {month.getMonth() + 1}</h1>
        <div className="mt-1.5 mb-3">
          <HeroAmount amount={totalSpent} />
        </div>
        {hasActivity && (
          <div className="mb-3 flex items-center gap-3 rounded-control bg-white/10 px-3 py-2.5">
            <div className="min-w-0 flex-1">
              <div className="text-xs text-brand-100">Thu vào</div>
              <div className="truncate text-[15px] font-semibold tabular-nums">+{formatVnd(totalIncome)}</div>
            </div>
            <div className="h-7 w-px bg-white/20" />
            <div className="min-w-0 flex-1">
              <div className="text-xs text-brand-100">Chênh lệch</div>
              <div className="truncate text-[15px] font-semibold tabular-nums">
                {monthNet >= 0 ? '+' : '−'}
                {formatVnd(Math.abs(monthNet))}
              </div>
            </div>
          </div>
        )}
        <CategoryShareBar totals={totalsByCategory(spentExpenses)} categoryById={categoryById} />
      </HeroHeader>

      <main className="space-y-5 px-4 pt-5">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => navigate({ name: 'scan' })}
            className={`${primaryButton} flex-[1.6] rounded-full`}
          >
            <Icon name="scan-line" />
            Quét mã QR
          </button>
          <button
            type="button"
            onClick={() => navigate({ name: 'expense-form', draft: {} })}
            className={`${secondaryButton} flex-1 rounded-full px-3`}
          >
            <Icon name="pencil-line" />
            Nhập tay
          </button>
        </div>

        {hasPending && (
          <section>
            <h2 className="mb-2 flex items-center gap-1.5 px-1 text-[13px] font-semibold text-amber-700">
              <Icon name="clock" className="size-4" />
              Chờ xác nhận chuyển khoản ({pendingExpenses?.length})
            </h2>
            <ul className="divide-y divide-amber-200/70 overflow-hidden rounded-card border border-amber-200 bg-amber-50">
              {pendingExpenses?.map((expense) => (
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

        <section>
          <div className="mb-2 flex items-center justify-between px-1">
            <h2 className="text-[13px] font-semibold text-slate-500">Gần đây</h2>
            <button
              type="button"
              onClick={() => navigate({ name: 'history' })}
              className="text-[15px] font-semibold text-brand-700"
            >
              Xem tất cả
            </button>
          </div>
          {expenses && recentExpenses.length === 0 && !hasPending ? (
            <EmptyState
              title="Chưa có chi tiêu nào trong tháng này."
              hint="Bấm “Quét mã QR” để ghi khoản chi đầu tiên."
            />
          ) : (
            <ul className={`divide-y divide-slate-100 overflow-hidden ${card}`}>
              {recentExpenses.map((expense) => (
                <ExpenseRow
                  key={expense.id}
                  expense={expense}
                  category={categoryById.get(expense.categoryId)}
                  onClick={() => openExpense(expense)}
                />
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  )
}
