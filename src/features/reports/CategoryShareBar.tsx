import type { Category } from '../../lib/db/types'
import type { CategoryTotal } from '../../lib/reports/monthReport'

/** Số danh mục vẽ thành đoạn màu riêng; phần còn lại gộp thành một đoạn mờ. */
const BAR_SEGMENT_COUNT = 4
/** Số danh mục ghi phần trăm dưới thanh, đủ ngắn để nằm trên một dòng. */
const BREAKDOWN_COUNT = 3

interface CategoryShareBarProps {
  totals: CategoryTotal[]
  categoryById: Map<string, Category>
}

/** Thanh tỉ lệ chi theo danh mục, đặt trên nền màu thương hiệu đậm. */
export function CategoryShareBar({ totals, categoryById }: CategoryShareBarProps) {
  const segments = totals.slice(0, BAR_SEGMENT_COUNT)
  const restAmount = totals.slice(BAR_SEGMENT_COUNT).reduce((sum, total) => sum + total.amount, 0)

  return (
    <div className="space-y-2.5">
      <div className="flex h-2 gap-0.5 overflow-hidden rounded-full bg-white/25" aria-hidden="true">
        {segments.map((total) => (
          <span
            key={total.categoryId}
            // Pha màu danh mục với trắng để nổi rõ trên nền teal đậm.
            style={{
              flexGrow: total.amount,
              backgroundColor: `color-mix(in srgb, ${categoryById.get(total.categoryId)?.color ?? '#64748b'} 55%, white)`,
            }}
          />
        ))}
        {restAmount > 0 && <span className="bg-white/40" style={{ flexGrow: restAmount }} />}
      </div>
      <p className="text-[13px] text-brand-100">
        {totals.length === 0
          ? 'Chưa có khoản chi nào trong tháng'
          : totals
              .slice(0, BREAKDOWN_COUNT)
              .map((total) => `${categoryById.get(total.categoryId)?.name ?? 'Khác'} ${total.percent}%`)
              .join(' · ')}
      </p>
    </div>
  )
}
