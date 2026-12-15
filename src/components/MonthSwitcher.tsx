import { addMonths, formatMonth, startOfMonth } from '../lib/format/date'
import { Icon } from './Icon'
import { useToday } from './useToday'

interface MonthSwitcherProps {
  month: Date
  onChange: (month: Date) => void
  /** "onDark": chữ trắng, dùng trong khối đầu trang màu đậm. */
  tone?: 'default' | 'onDark'
}

/** Chuyển tháng trước/sau. Không cho sang tháng tương lai vì chưa có chi tiêu. */
export function MonthSwitcher({ month, onChange, tone = 'default' }: MonthSwitcherProps) {
  const today = useToday()
  const isCurrentMonth = month.getTime() >= startOfMonth(new Date(today)).getTime()
  const buttonStyle =
    tone === 'onDark'
      ? 'bg-white/12 text-white active:bg-white/25 disabled:opacity-35'
      : 'border border-slate-200 bg-white text-slate-700 active:bg-slate-50 disabled:opacity-40'

  return (
    <div className="flex items-center justify-between gap-2">
      <button
        type="button"
        onClick={() => onChange(addMonths(month, -1))}
        className={`flex h-9 items-center gap-0.5 rounded-full pr-3 pl-2 text-[13px] font-semibold ${buttonStyle}`}
      >
        <Icon name="chevron-left" className="size-4" />
        Trước
      </button>
      <span className="text-[15px] font-semibold">{formatMonth(month)}</span>
      <button
        type="button"
        onClick={() => onChange(addMonths(month, 1))}
        disabled={isCurrentMonth}
        className={`flex h-9 items-center gap-0.5 rounded-full pr-2 pl-3 text-[13px] font-semibold ${buttonStyle}`}
      >
        Sau
        <Icon name="chevron-right" className="size-4" />
      </button>
    </div>
  )
}
