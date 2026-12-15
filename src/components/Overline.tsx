import type { ReactNode } from 'react'

/** Nhãn nhỏ viết hoa phía trên một nhóm nội dung, ví dụ "SỐ TIỀN", "DANH MỤC". */
export function Overline({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span className={`block text-[11px] font-semibold uppercase tracking-[0.05em] text-slate-500 ${className}`}>
      {children}
    </span>
  )
}
