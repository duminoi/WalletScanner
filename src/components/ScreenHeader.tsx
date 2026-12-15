import type { ReactNode } from 'react'
import { Icon } from './Icon'

interface ScreenHeaderProps {
  title: string
  onBack?: () => void
  action?: ReactNode
  /** "overlay": chữ trắng trên nền tối trong suốt, dùng đè lên camera ở màn quét. */
  variant?: 'default' | 'overlay'
}

export function ScreenHeader({ title, onBack, action, variant = 'default' }: ScreenHeaderProps) {
  const isOverlay = variant === 'overlay'

  return (
    <header
      className={`safe-top sticky top-0 z-10 ${
        isOverlay ? 'bg-gradient-to-b from-black/60 to-transparent text-white' : 'bg-paper/90 backdrop-blur'
      }`}
    >
      <div className="flex h-13 items-center gap-1 px-2">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className={`flex size-11 items-center justify-center rounded-full ${isOverlay ? 'text-white' : 'text-brand-700'}`}
            aria-label="Quay lại"
          >
            <Icon name="chevron-left" className="size-6.5" />
          </button>
        )}
        <h1 className={`flex-1 truncate text-[17px] font-semibold ${onBack ? '' : 'pl-2'}`}>{title}</h1>
        {action}
      </div>
    </header>
  )
}
