import type { ReactNode } from 'react'

interface StepItemProps {
  number: number
  title: ReactNode
  description?: ReactNode
}

/** Một bước hướng dẫn có số thứ tự tròn bên trái. */
export function StepItem({ number, title, description }: StepItemProps) {
  return (
    <li className="flex gap-3">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-brand-100 bg-brand-50 text-[13px] font-bold text-brand-700">
        {number}
      </span>
      <span className="min-w-0 flex-1 pt-0.5">
        <span className="block text-[15px] font-semibold">{title}</span>
        {description && <span className="block text-[13px] text-slate-500">{description}</span>}
      </span>
    </li>
  )
}
