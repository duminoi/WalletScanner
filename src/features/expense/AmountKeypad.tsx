import { Icon } from '../../components/Icon'
import { applyKeypadKey, suggestAmounts, type KeypadKey } from '../../lib/amount/amountKeypad'
import { formatShortVnd, formatVnd } from '../../lib/format/money'

const KEY_ROWS: KeypadKey[][] = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['000', '0', 'backspace'],
]

interface AmountKeypadProps {
  amount: number | undefined
  onChange: (amount: number | undefined) => void
  onClose: () => void
}

/**
 * Bàn phím số tiền riêng của app, nằm ở nửa dưới màn hình cho dễ bấm một tay.
 * Dùng thay bàn phím số của iOS vì bàn phím đó không có phím "000" và không gợi ý được số tiền.
 */
export function AmountKeypad({ amount, onChange, onClose }: AmountKeypadProps) {
  const suggestions = suggestAmounts(amount)

  return (
    <div className="space-y-2" aria-label="Bàn phím số tiền">
      <div className="flex items-center gap-2">
        {/* Nhãn rút gọn (5k, 5tr) để cả bốn gợi ý vừa một hàng trên màn 375px. */}
        <div className="grid min-w-0 flex-1 grid-cols-4 gap-1.5">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => onChange(suggestion)}
              aria-label={`Chọn ${formatVnd(suggestion)}`}
              className="h-10 rounded-full border border-brand-100 bg-brand-50 text-[15px] font-semibold text-brand-800 tabular-nums active:bg-brand-100"
            >
              {formatShortVnd(suggestion)}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Ẩn bàn phím số tiền"
          className="flex size-11 shrink-0 items-center justify-center rounded-full text-slate-500"
        >
          <Icon name="chevron-down" className="size-5.5" />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {KEY_ROWS.flat().map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => onChange(applyKeypadKey(amount, key))}
            aria-label={key === 'backspace' ? 'Xoá một chữ số' : undefined}
            className="flex h-12 items-center justify-center rounded-control bg-white text-[22px] font-semibold text-slate-900 tabular-nums active:bg-slate-100"
          >
            {key === 'backspace' ? <Icon name="delete" className="size-6 text-slate-600" /> : key}
          </button>
        ))}
      </div>
    </div>
  )
}
