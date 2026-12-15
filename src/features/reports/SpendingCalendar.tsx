import { useToday } from '../../components/useToday'
import type { Expense } from '../../lib/db/types'
import { dayKey } from '../../lib/format/date'
import { formatShortVnd } from '../../lib/format/money'
import { HEAT_LEVELS, heatLevel, totalsByDay } from '../../lib/reports/monthReport'

const WEEKDAY_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']

/** Nền ô theo mức chi, index = mức từ heatLevel (0 = không chi). Mức 3–4 nền đậm nên chữ trắng. */
const HEAT_CELL_STYLES = [
  'text-slate-700',
  'bg-brand-700/12 text-slate-900',
  'bg-brand-700/30 text-slate-900',
  'bg-brand-700/70 text-white',
  'bg-brand-700 text-white',
]

interface SpendingCalendarProps {
  month: Date
  /** Chỉ các khoản đã chi trong tháng. */
  spentExpenses: Expense[]
  selectedDay: number | undefined
  onSelectDay: (day: number) => void
}

/** Lịch tháng tô đậm nhạt theo số tiền chi mỗi ngày (bắt đầu tuần từ thứ Hai như lịch Việt Nam). */
export function SpendingCalendar({ month, spentExpenses, selectedDay, onSelectDay }: SpendingCalendarProps) {
  const dailyTotals = totalsByDay(spentExpenses)
  const maxDaily = Math.max(0, ...dailyTotals.values())
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  // getDay(): 0 = Chủ nhật; đổi sang 0 = thứ Hai để biết cần bao nhiêu ô trống đầu tháng.
  const leadingBlankCount = (month.getDay() + 6) % 7
  const todayKey = dayKey(useToday())

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-end gap-1.5 text-xs text-slate-500" aria-hidden="true">
        Ít
        {Array.from({ length: HEAT_LEVELS }, (_, index) => (
          <span key={index} className={`size-3.5 rounded ${HEAT_CELL_STYLES[index + 1]}`} />
        ))}
        Nhiều
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAY_LABELS.map((label) => (
          <div key={label} className="pb-1 text-xs font-medium text-slate-500">
            {label}
          </div>
        ))}
        {Array.from({ length: leadingBlankCount }, (_, index) => (
          <div key={`blank-${index}`} />
        ))}
        {Array.from({ length: daysInMonth }, (_, index) => {
          const day = index + 1
          const date = new Date(month.getFullYear(), month.getMonth(), day)
          const key = dayKey(date.getTime())
          const amount = dailyTotals.get(key) ?? 0
          const isSelected = day === selectedDay
          const isToday = key === todayKey

          return (
            <button
              key={day}
              type="button"
              onClick={() => onSelectDay(day)}
              aria-pressed={isSelected}
              aria-label={`Ngày ${day}${amount ? `, chi ${formatShortVnd(amount)}` : ''}`}
              className={`flex h-13 flex-col items-center justify-center rounded-xl leading-tight ${
                HEAT_CELL_STYLES[heatLevel(amount, maxDaily)]
              } ${isSelected ? 'ring-2 ring-slate-900 ring-offset-2 ring-offset-paper' : ''}`}
            >
              <span className={`text-[15px] ${isToday ? 'font-bold' : 'font-medium'}`}>{day}</span>
              {amount > 0 && <span className="text-[11px] tabular-nums">{formatShortVnd(amount)}</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}
