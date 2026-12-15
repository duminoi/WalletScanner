import type { ReactNode } from 'react'
import { formatVndDigits } from '../lib/format/money'

/**
 * Khối đầu trang màu thương hiệu, tràn hết chiều ngang, bo tròn cạnh dưới.
 * Là nơi duy nhất dùng mảng màu đậm trên mỗi màn, để con số chính nổi bật nhất.
 */
export function HeroHeader({ children }: { children: ReactNode }) {
  return (
    <header className="safe-top rounded-b-[32px] bg-gradient-to-br from-brand-700 to-brand-800 px-5 pt-3 pb-7 text-white">
      {children}
    </header>
  )
}

/** Số tiền cỡ lớn trên nền đậm: phần số to, ký hiệu ₫ nhỏ và nhạt hơn. */
export function HeroAmount({ amount }: { amount: number }) {
  return (
    <div className="flex items-baseline gap-1.5 tabular-nums">
      <span className="text-[44px] leading-none font-bold tracking-tight">{formatVndDigits(amount)}</span>
      <span className="text-2xl font-semibold text-brand-100">₫</span>
    </div>
  )
}
