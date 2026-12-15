import { Icon, type IconName } from '../components/Icon'
import type { Navigate, TabRouteName } from './routes'

const TABS: { name: TabRouteName; label: string; icon: IconName }[] = [
  { name: 'home', label: 'Trang chủ', icon: 'house' },
  { name: 'history', label: 'Lịch sử', icon: 'history' },
  { name: 'reports', label: 'Báo cáo', icon: 'chart-column' },
  { name: 'settings', label: 'Cài đặt', icon: 'settings' },
]

/** Số tab nằm bên trái nút Quét ở giữa. */
const TABS_BEFORE_SCAN = 2

interface TabBarProps {
  active: TabRouteName
  navigate: Navigate
}

/**
 * Thanh menu nổi ở đáy, trong tầm ngón cái. Nút Quét to ở giữa vì đó là thao tác dùng nhiều nhất.
 * Màn có thanh này cần chừa khoảng trống phía dưới (pb-32) để nội dung cuối không bị che.
 */
export function TabBar({ active, navigate }: TabBarProps) {
  const renderTab = (tab: (typeof TABS)[number]) => {
    const isActive = tab.name === active
    return (
      <button
        key={tab.name}
        type="button"
        onClick={() => navigate({ name: tab.name })}
        aria-current={isActive ? 'page' : undefined}
        className={`flex flex-1 flex-col items-center gap-1 py-1.5 text-[11px] ${
          isActive ? 'font-semibold text-brand-700' : 'font-medium text-slate-500'
        }`}
      >
        <Icon name={tab.icon} className="size-6" />
        {tab.label}
      </button>
    )
  }

  return (
    <nav className="safe-bottom fixed inset-x-0 bottom-0 z-20 px-3 pb-2" aria-label="Menu chính">
      <div className="mx-auto flex max-w-md items-end rounded-[28px] border border-slate-200 bg-white px-1 pt-1.5 pb-1 shadow-[0_8px_24px_rgba(15,23,42,0.12)]">
        {TABS.slice(0, TABS_BEFORE_SCAN).map(renderTab)}
        <button
          type="button"
          onClick={() => navigate({ name: 'scan' })}
          className="flex flex-1 flex-col items-center gap-1 text-[11px] font-semibold text-brand-700"
        >
          <span className="-mt-6 flex size-14 items-center justify-center rounded-full border-4 border-paper bg-brand-700 text-white shadow-md">
            <Icon name="scan-line" className="size-6" />
          </span>
          Quét QR
        </button>
        {TABS.slice(TABS_BEFORE_SCAN).map(renderTab)}
      </div>
    </nav>
  )
}
