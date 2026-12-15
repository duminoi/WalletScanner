import { card } from '../../components/buttonStyles'
import type { Category } from '../../lib/db/types'
import { formatVnd } from '../../lib/format/money'
import type { CategoryTotal } from '../../lib/reports/monthReport'
import { categoryTint } from '../expense/categoryTint'

interface CategoryTotalsListProps {
  totals: CategoryTotal[]
  categoryById: Map<string, Category>
  emptyText?: string
}

/** Bảng tổng theo danh mục: mỗi dòng có số tiền, phần trăm và thanh dài theo tỉ lệ. */
export function CategoryTotalsList({
  totals,
  categoryById,
  emptyText = 'Chưa có khoản chi nào.',
}: CategoryTotalsListProps) {
  if (totals.length === 0) {
    return <p className={`px-4 py-5 text-[15px] text-slate-500 ${card}`}>{emptyText}</p>
  }

  return (
    <ul className={`divide-y divide-slate-100 ${card}`}>
      {totals.map((total) => {
        const category = categoryById.get(total.categoryId)
        return (
          <li key={total.categoryId} className="flex items-center gap-3 px-4 py-3">
            <span
              className="flex size-10 shrink-0 items-center justify-center rounded-full text-xl"
              style={{ backgroundColor: categoryTint(category) }}
            >
              {category?.icon ?? '📦'}
            </span>
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="truncate text-[15px] font-medium">{category?.name ?? 'Khác'}</span>
                <span className="text-[15px] font-semibold tabular-nums">{formatVnd(total.amount)}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${total.percent}%`, backgroundColor: category?.color ?? '#64748b' }}
                  />
                </div>
                <span className="w-9 text-right text-xs text-slate-500 tabular-nums">{total.percent}%</span>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
