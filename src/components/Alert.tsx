import type { ReactNode } from 'react'
import { Icon } from './Icon'

const TONES = {
  warning: { box: 'border-amber-200 bg-amber-50', icon: 'text-amber-700', iconName: 'triangle-alert' },
  error: { box: 'border-red-200 bg-red-50', icon: 'text-red-600', iconName: 'circle-x' },
} as const

interface AlertProps {
  tone?: keyof typeof TONES
  children: ReactNode
}

/** Thông báo trạng thái: luôn có cả màu, icon và chữ, không chỉ dựa vào màu. */
export function Alert({ tone = 'warning', children }: AlertProps) {
  const style = TONES[tone]
  return (
    <div role="alert" className={`flex gap-2.5 rounded-control border px-3.5 py-3 text-sm text-slate-900 ${style.box}`}>
      <Icon name={style.iconName} className={`mt-px size-4.5 ${style.icon}`} />
      <p className="flex-1 leading-snug">{children}</p>
    </div>
  )
}
