import type { ReactNode } from 'react'

/** Tiêu đề lớn cho các màn chính trong thanh menu (không có nút quay lại). */
export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="safe-top px-4 pt-3 pb-2">
      <h1 className="text-[28px] leading-tight font-bold">{title}</h1>
      {children}
    </header>
  )
}
