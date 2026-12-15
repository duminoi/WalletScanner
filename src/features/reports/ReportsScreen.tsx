import { useMemo, useState } from 'react'
import type { Navigate } from '../../app/routes'
import { card } from '../../components/buttonStyles'
import { HeroAmount, HeroHeader } from '../../components/HeroHeader'
import { MonthSwitcher } from '../../components/MonthSwitcher'
import { useToday } from '../../components/useToday'
import type { Category, Expense, TransactionType } from '../../lib/db/types'
import { addMonths, dayKey, formatWeekdayDate, startOfMonth } from '../../lib/format/date'
import { formatVnd } from '../../lib/format/money'
import { incomeOnly, netAmount, spentOnly, sumAmount, totalsByCategory, totalsByDay } from '../../lib/reports/monthReport'
import { ExpenseRow } from '../expense/ExpenseRow'
import { useCategoryMap, useMonthExpenses } from '../expense/useExpenseData'
import { CategoryTotalsList } from './CategoryTotalsList'
import { SpendingCalendar } from './SpendingCalendar'

type ReportView = 'overview' | 'calendar'

const VIEW_LABELS: Record<ReportView, string> = { overview: 'Tổng quan', calendar: 'Lịch' }

export function ReportsScreen({ navigate }: { navigate: Navigate }) {
  const [view, setView] = useState<ReportView>('overview')
  const [categoryType, setCategoryType] = useState<TransactionType>('expense')
  const [month, setMonth] = useState(() => startOfMonth(new Date()))
  const [selectedDay, setSelectedDay] = useState<number | undefined>(() => new Date().getDate())

  const categoryById = useCategoryMap()
  const monthItems = useMonthExpenses(month) ?? []
  const spentExpenses = spentOnly(monthItems)
  const incomes = incomeOnly(monthItems)
  const confirmedItems = monthItems.filter((item) => item.status === 'confirmed')

  // useMemo giữ cùng tham chiếu Date, nếu không useLiveQuery sẽ truy vấn lại ở mỗi lần render.
  const previousMonth = useMemo(() => addMonths(month, -1), [month])
  const previousSpent = spentOnly(useMonthExpenses(previousMonth) ?? [])
  const totals = totalsByCategory(categoryType === 'income' ? incomes : spentExpenses)

  const totalSpent = sumAmount(spentExpenses)
  const totalIncome = sumAmount(incomes)
  const monthNet = netAmount(monthItems)

  function changeMonth(nextMonth: Date) {
    setMonth(nextMonth)
    // Tháng hiện tại thì chọn sẵn hôm nay; tháng cũ thì để người dùng tự chọn ngày.
    const isCurrentMonth = nextMonth.getTime() === startOfMonth(new Date()).getTime()
    setSelectedDay(isCurrentMonth ? new Date().getDate() : undefined)
  }

  return (
    <div className="min-h-full pb-32">
      <HeroHeader>
        <div className="flex rounded-full bg-white/12 p-1" role="tablist" aria-label="Kiểu báo cáo">
          {(Object.keys(VIEW_LABELS) as ReportView[]).map((option) => (
            <button
              key={option}
              type="button"
              role="tab"
              aria-selected={view === option}
              onClick={() => setView(option)}
              className={`flex-1 rounded-full py-1.5 text-[15px] font-semibold ${
                view === option ? 'bg-white text-brand-800' : 'text-white'
              }`}
            >
              {VIEW_LABELS[option]}
            </button>
          ))}
        </div>
        <div className="mt-4">
          <MonthSwitcher month={month} onChange={changeMonth} tone="onDark" />
        </div>
        <h1 className="mt-4 text-[17px] font-semibold">Đã chi tháng {month.getMonth() + 1}</h1>
        <div className="mt-2">
          <HeroAmount amount={totalSpent} />
        </div>
        <p className="mt-2 text-[13px] text-brand-100">
          {compareWithPreviousMonth(totalSpent, sumAmount(previousSpent))}
        </p>
      </HeroHeader>

      <main className="space-y-4 px-4 pt-4">
        {view === 'calendar' ? (
          <>
            <SpendingCalendar
              month={month}
              spentExpenses={spentExpenses}
              selectedDay={selectedDay}
              onSelectDay={setSelectedDay}
            />
            {selectedDay !== undefined && (
              <SelectedDayExpenses
                date={new Date(month.getFullYear(), month.getMonth(), selectedDay)}
                items={confirmedItems}
                categoryById={categoryById}
                onOpen={(expense) => navigate({ name: 'expense-detail', expenseId: expense.id, returnTo: 'reports' })}
              />
            )}
          </>
        ) : (
          <>
            <IncomeVsExpenseCard totalIncome={totalIncome} totalSpent={totalSpent} net={monthNet} />
            <MonthStats month={month} spentExpenses={spentExpenses} />
          </>
        )}

        <section className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-[13px] font-semibold text-slate-500">Theo danh mục</h2>
            <div role="tablist" aria-label="Loại danh mục" className="flex gap-0.5 rounded-full bg-slate-100 p-0.5">
              {(
                [
                  { value: 'expense', label: 'Chi' },
                  { value: 'income', label: 'Thu' },
                ] as const
              ).map((option) => {
                const active = categoryType === option.value
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategoryType(option.value)}
                    className={`rounded-full px-3 py-1 text-xs ${
                      active ? 'bg-white font-semibold text-slate-900' : 'font-medium text-slate-500'
                    }`}
                  >
                    {option.label}
                  </button>
                )
              })}
            </div>
          </div>
          <CategoryTotalsList
            totals={totals}
            categoryById={categoryById}
            emptyText={categoryType === 'income' ? 'Chưa có khoản thu nào.' : 'Chưa có khoản chi nào.'}
          />
        </section>
      </main>
    </div>
  )
}

function IncomeVsExpenseCard({
  totalIncome,
  totalSpent,
  net,
}: {
  totalIncome: number
  totalSpent: number
  net: number
}) {
  const combined = totalIncome + totalSpent
  const incomePct = combined > 0 ? Math.round((totalIncome / combined) * 100) : 0
  const spentPct = combined > 0 ? 100 - incomePct : 0

  return (
    <div className={`space-y-2.5 p-3.5 ${card}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-xs text-slate-500">Tổng thu</div>
          <div className="mt-0.5 text-[15px] font-bold text-brand-700 tabular-nums">+{formatVnd(totalIncome)}</div>
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-500">Chênh lệch</div>
          <div className="mt-0.5 text-[15px] font-bold text-slate-900 tabular-nums">
            {net >= 0 ? '+' : '−'}
            {formatVnd(Math.abs(net))}
          </div>
        </div>
      </div>
      <div className="flex h-1.5 w-full gap-0.5 overflow-hidden rounded-full bg-slate-100">
        {incomePct > 0 && <div className="h-full bg-brand-600" style={{ width: `${incomePct}%` }} />}
        {spentPct > 0 && <div className="h-full bg-slate-400" style={{ width: `${spentPct}%` }} />}
      </div>
    </div>
  )
}

/** "Ít hơn tháng 11: 120.000 ₫" — so tổng chi với tháng trước. */
function compareWithPreviousMonth(spent: number, previousSpent: number): string {
  if (previousSpent === 0) return 'Tháng trước chưa có khoản chi để so sánh'
  const difference = spent - previousSpent
  if (difference === 0) return 'Bằng tháng trước'
  return `${difference > 0 ? 'Nhiều' : 'Ít'} hơn tháng trước ${formatVnd(Math.abs(difference))}`
}

interface MonthStatsProps {
  month: Date
  spentExpenses: Expense[]
}

/** Ba con số nhanh: số khoản, trung bình mỗi ngày, ngày chi nhiều nhất. */
function MonthStats({ month, spentExpenses }: MonthStatsProps) {
  const today = new Date(useToday())
  const dailyTotals = totalsByDay(spentExpenses)
  const isCurrentMonth = month.getTime() === startOfMonth(today).getTime()
  // Tháng đang diễn ra chỉ chia cho số ngày đã qua, nếu không trung bình sẽ bị thấp giả.
  const elapsedDays = isCurrentMonth
    ? today.getDate()
    : new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const topDay = [...dailyTotals.entries()].sort((a, b) => b[1] - a[1])[0]
  const topDayExpense = topDay && spentExpenses.find((expense) => dayKey(expense.createdAt) === topDay[0])

  const stats = [
    { label: 'Số khoản chi', value: String(spentExpenses.length) },
    { label: 'Trung bình/ngày', value: formatVnd(Math.round(sumAmount(spentExpenses) / elapsedDays)) },
    {
      label: 'Ngày chi nhiều nhất',
      value: topDay ? formatVnd(topDay[1]) : '—',
      hint: topDayExpense ? formatWeekdayDate(topDayExpense.createdAt) : undefined,
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-2">
      {stats.map((stat, index) => (
        <div key={stat.label} className={`p-3.5 ${card} ${index === stats.length - 1 ? 'col-span-2' : ''}`}>
          <div className="text-[13px] text-slate-500">{stat.label}</div>
          <div className="mt-1 text-xl font-bold tabular-nums">{stat.value}</div>
          {stat.hint && <div className="text-[13px] text-slate-500">{stat.hint}</div>}
        </div>
      ))}
    </div>
  )
}

interface SelectedDayExpensesProps {
  date: Date
  items: Expense[]
  categoryById: Map<string, Category>
  onOpen: (expense: Expense) => void
}

function SelectedDayExpenses({ date, items, categoryById, onOpen }: SelectedDayExpensesProps) {
  const key = dayKey(date.getTime())
  const dayItems = items.filter((expense) => dayKey(expense.createdAt) === key)

  return (
    <section className="space-y-2">
      <h2 className="px-1 text-[15px] font-semibold text-slate-700">{formatWeekdayDate(date.getTime())}</h2>
      {dayItems.length === 0 ? (
        <p className={`px-4 py-4 text-[15px] text-slate-600 ${card}`}>Không có giao dịch nào trong ngày này.</p>
      ) : (
        <ul className={`divide-y divide-slate-100 overflow-hidden ${card}`}>
          {dayItems.map((expense) => (
            <ExpenseRow
              key={expense.id}
              expense={expense}
              category={categoryById.get(expense.categoryId)}
              onClick={() => onOpen(expense)}
            />
          ))}
        </ul>
      )}
    </section>
  )
}
