import { useLiveQuery } from 'dexie-react-hooks'
import { useState, type ReactNode } from 'react'
import type { Navigate } from '../../app/routes'
import { BankLogo } from '../../components/BankLogo'
import { card } from '../../components/buttonStyles'
import { EmptyState } from '../../components/EmptyState'
import { Icon } from '../../components/Icon'
import { Overline } from '../../components/Overline'
import { ScreenHeader } from '../../components/ScreenHeader'
import { Switch } from '../../components/Switch'
import {
  bankAppMonogram,
  bankApps,
  findBankApp,
  searchBankApps,
  sortBankAppsByName,
  type BankApp,
} from '../../lib/banks/bankDirectory'
import { setAppEnabled, setDefaultApp, type BankAppSelection } from '../../lib/banks/enabledBankApps'
import { getSettings, saveBankAppSelection } from '../../lib/db/settingsRepository'

/**
 * Cài đặt app ngân hàng: bật những app bạn có (được chọn ở màn chuyển khoản)
 * và chọn một app mặc định. Danh sách đầy đủ có ô tìm kiếm vì có hơn 30 app.
 */
export function BankAppsScreen({ navigate }: { navigate: Navigate }) {
  const settings = useLiveQuery(getSettings, [])
  const [query, setQuery] = useState('')

  if (!settings) return <ScreenHeader title="App ngân hàng" onBack={() => navigate({ name: 'settings' })} />

  const selection: BankAppSelection = {
    defaultAppId: settings.bankAppId,
    enabledAppIds: settings.enabledBankAppIds,
  }
  const enabledApps = selection.enabledAppIds.map(findBankApp).filter((app) => app !== undefined)
  const otherApps = sortBankAppsByName(bankApps.filter((app) => !selection.enabledAppIds.includes(app.appId)))
  const isSearching = query.trim() !== ''

  const renderRow = (app: BankApp) => {
    const enabled = selection.enabledAppIds.includes(app.appId)
    return (
      <BankAppRow
        key={app.appId}
        app={app}
        enabled={enabled}
        isDefault={app.appId === selection.defaultAppId}
        // Phải còn ít nhất một app bật để màn chuyển khoản có app mà mở.
        canDisable={selection.enabledAppIds.length > 1}
        onToggle={(next) => saveBankAppSelection(setAppEnabled(selection, app.appId, next))}
        onMakeDefault={() => saveBankAppSelection(setDefaultApp(selection, app.appId))}
      />
    )
  }

  return (
    <div className="min-h-full pb-8">
      <ScreenHeader title="App ngân hàng" onBack={() => navigate({ name: 'settings' })} />

      <div className="sticky top-[calc(env(safe-area-inset-top)+52px)] z-10 bg-paper/95 px-4 pt-1 pb-3 backdrop-blur">
        <label className="flex h-11 items-center gap-2 rounded-control border border-slate-200 bg-white px-3 focus-within:border-brand-600">
          <Icon name="search" className="size-4.5 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tìm ngân hàng, ví dụ: techcom, vcb"
            aria-label="Tìm app ngân hàng"
            className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-slate-400"
          />
        </label>
      </div>

      <main className="space-y-5 px-4">
        {isSearching ? (
          <SearchResults apps={searchBankApps(query)} renderRow={renderRow} />
        ) : (
          <>
            <section className="space-y-2">
              <Overline>Đang dùng</Overline>
              <ul className={`divide-y divide-slate-100 overflow-hidden ${card}`}>{enabledApps.map(renderRow)}</ul>
              <p className="flex gap-2 px-1 text-[13px] leading-snug text-slate-500">
                <Icon name="info" className="mt-0.5 size-3.5" />
                App đang bật hiện ở màn chuyển khoản để bạn chọn. App mặc định được chọn sẵn.
              </p>
            </section>

            <section className="space-y-2">
              <Overline>Ngân hàng khác ({otherApps.length})</Overline>
              <ul className={`divide-y divide-slate-100 overflow-hidden ${card}`}>{otherApps.map(renderRow)}</ul>
            </section>
          </>
        )}
      </main>
    </div>
  )
}

function SearchResults({ apps, renderRow }: { apps: BankApp[]; renderRow: (app: BankApp) => ReactNode }) {
  if (apps.length === 0) {
    return <EmptyState icon="search" title="Không tìm thấy ngân hàng" hint="Thử gõ tên ngắn hơn hoặc mã như TCB, VCB." />
  }
  return (
    <section className="space-y-2">
      <Overline>Kết quả ({apps.length})</Overline>
      <ul className={`divide-y divide-slate-100 overflow-hidden ${card}`}>{sortBankAppsByName(apps).map(renderRow)}</ul>
    </section>
  )
}

interface BankAppRowProps {
  app: BankApp
  enabled: boolean
  isDefault: boolean
  canDisable: boolean
  onToggle: (enabled: boolean) => void
  onMakeDefault: () => void
}

function BankAppRow({ app, enabled, isDefault, canDisable, onToggle, onMakeDefault }: BankAppRowProps) {
  return (
    <li className={`flex items-center gap-3 py-2 pr-1 pl-3.5 ${isDefault ? 'bg-brand-50' : ''}`}>
      <BankLogo bankBin={app.bankBin} monogram={bankAppMonogram(app)} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-[15px] font-medium">{app.appName}</div>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <span
            className={`flex items-center gap-1 text-xs font-medium ${app.autofill ? 'text-brand-700' : 'text-slate-500'}`}
          >
            <Icon name={app.autofill ? 'zap' : 'qr-code'} className="size-3" />
            {app.autofill ? 'Điền sẵn số tiền' : 'Ảnh QR có số tiền'}
          </span>
          {isDefault && (
            <span className="rounded-full bg-brand-700 px-2 py-px text-[11px] font-semibold text-white">Mặc định</span>
          )}
          {enabled && !isDefault && (
            <button
              type="button"
              onClick={onMakeDefault}
              className="-my-2 py-2 text-xs font-semibold text-brand-700 underline underline-offset-2"
            >
              Đặt mặc định
            </button>
          )}
        </div>
      </div>
      <Switch
        checked={enabled}
        onChange={onToggle}
        disabled={enabled && !canDisable}
        label={`${enabled ? 'Tắt' : 'Bật'} ${app.appName}`}
      />
    </li>
  )
}
