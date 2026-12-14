import type { ReactNode } from 'react'

interface ScreenHeaderProps {
  title: string
  onBack?: () => void
  action?: ReactNode
}

export function ScreenHeader({ title, onBack, action }: ScreenHeaderProps) {
  return (
    <header className="safe-top sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="flex h-14 items-center gap-2 px-4">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="-ml-2 rounded-full px-2 py-1 text-2xl leading-none text-brand-700"
            aria-label="Quay lại"
          >
            ‹
          </button>
        )}
        <h1 className="flex-1 truncate text-lg font-semibold">{title}</h1>
        {action}
      </div>
    </header>
  )
}
