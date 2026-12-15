import { Icon, type IconName } from './Icon'

interface EmptyStateProps {
  icon?: IconName
  title: string
  hint?: string
}

export function EmptyState({ icon = 'receipt-text', title, hint }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-8 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-brand-50 text-brand-700">
        <Icon name={icon} className="size-7" />
      </span>
      <p className="text-[15px] font-semibold text-slate-700">{title}</p>
      {hint && <p className="text-[13px] text-slate-500">{hint}</p>}
    </div>
  )
}
