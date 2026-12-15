import { useLiveQuery } from 'dexie-react-hooks'
import { useState, type ChangeEvent } from 'react'
import { card, compactSecondaryButton } from '../../components/buttonStyles'
import { Icon } from '../../components/Icon'
import { Overline } from '../../components/Overline'
import { PageHeader } from '../../components/PageHeader'
import { bankApps, findBankByBin, type BankApp } from '../../lib/banks/bankDirectory'
import { exportBackup, importBackup } from '../../lib/db/backup'
import { getSettings, updateSetting } from '../../lib/db/settingsRepository'
import { useCopyToClipboard } from '../../components/useCopyToClipboard'

export function SettingsScreen() {
  const settings = useLiveQuery(getSettings, [])
  const [backupMessage, setBackupMessage] = useState<string>()
  const selectedApp = bankApps.find((app) => app.appId === settings?.bankAppId)

  async function handleExport() {
    const blob = await exportBackup()
    const fileName = `wallet-scanner-${new Date().toISOString().slice(0, 10)}.json`
    const file = new File([blob], fileName, { type: 'application/json' })
    // iPhone: lưu vào Tệp/iCloud qua bảng chia sẻ; máy tính: tải file về.
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file] }).catch(() => undefined)
      return
    }
    const link = document.createElement('a')
    link.href = URL.createObjectURL(file)
    link.download = fileName
    link.click()
    URL.revokeObjectURL(link.href)
  }

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const count = await importBackup(file)
      setBackupMessage(`Đã nhập ${count} giao dịch.`)
    } catch (error) {
      setBackupMessage(error instanceof Error ? error.message : 'Không đọc được file sao lưu.')
    }
  }

  return (
    <div className="min-h-full pb-32">
      <PageHeader title="Cài đặt" />

      <main className="space-y-5 px-4 pt-2">
        <section className="space-y-2">
          <Overline>App ngân hàng dùng để chuyển khoản</Overline>
          <BankAppPicker
            selectedAppId={settings?.bankAppId}
            onSelect={(appId) => updateSetting('bankAppId', appId)}
          />
          {selectedApp && (
            <p className="flex gap-2 px-1 text-[13px] leading-snug text-slate-500">
              <Icon name="info" className="mt-0.5 size-3.5" />
              {selectedApp.autofill
                ? `${selectedApp.appName} nhận số tiền qua link: bấm một lần là mở app với đầy đủ thông tin.`
                : `${selectedApp.appName} chưa nhận số tiền qua link. WalletScanner tạo ảnh mã QR có sẵn số tiền để bạn chuyển bằng app ngân hàng.`}
            </p>
          )}
        </section>

        <section className="space-y-2">
          <Overline>Sao lưu dữ liệu</Overline>
          <div className={`space-y-3 p-3.5 ${card}`}>
            <p className="text-[13px] leading-snug text-slate-600">
              Dữ liệu chỉ nằm trên máy này. iOS có thể xoá nếu lâu không mở app, nên hãy xuất file định
              kỳ vào iCloud Drive.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" className={compactSecondaryButton} onClick={handleExport}>
                <Icon name="upload" className="size-4" />
                Xuất file
              </button>
              <label className={`${compactSecondaryButton} cursor-pointer`}>
                <Icon name="download" className="size-4" />
                Nhập file
                <input type="file" accept="application/json,.json" className="hidden" onChange={handleImport} />
              </label>
            </div>
            {backupMessage && <p className="text-[13px] text-slate-700">{backupMessage}</p>}
          </div>
        </section>

        <section className="space-y-2">
          <Overline>Nút quét nhanh</Overline>
          <div className={`space-y-2.5 p-3.5 ${card}`}>
            <p className="text-[13px] leading-snug text-slate-600">
              Tạo Phím tắt “Mở URL” tới địa chỉ dưới đây, rồi thêm widget Phím tắt ra màn hình chính.
            </p>
            <ShortcutUrl url={`${window.location.origin}/?action=scan`} />
          </div>
        </section>
      </main>
    </div>
  )
}

/** App hiện sẵn trong danh sách rút gọn: các app phổ biến, theo thứ tự này. */
const FEATURED_APP_IDS = ['tcb', 'mb', 'icb', 'vcb']

interface BankAppPickerProps {
  selectedAppId: string | undefined
  onSelect: (appId: string) => void
}

/** Danh sách chọn app ngân hàng: mặc định chỉ hiện vài app phổ biến (và app đang chọn). */
function BankAppPicker({ selectedAppId, onSelect }: BankAppPickerProps) {
  const [showAll, setShowAll] = useState(false)
  const visibleApps = showAll
    ? bankApps
    : bankApps
        .filter((app) => FEATURED_APP_IDS.includes(app.appId) || app.appId === selectedAppId)
        .sort((a, b) => featuredRank(a.appId) - featuredRank(b.appId))

  return (
    <div className={`overflow-hidden ${card}`} role="radiogroup" aria-label="App ngân hàng">
      <ul className="divide-y divide-slate-100">
        {visibleApps.map((app) => (
          <BankAppOption
            key={app.appId}
            app={app}
            isSelected={app.appId === selectedAppId}
            onSelect={() => onSelect(app.appId)}
          />
        ))}
      </ul>
      {!showAll && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="flex w-full items-center justify-between border-t border-slate-100 px-3.5 py-3 text-[15px] font-semibold text-brand-700"
        >
          Xem tất cả {bankApps.length} app ngân hàng
          <Icon name="chevron-right" className="size-4.5" />
        </button>
      )}
    </div>
  )
}

/** App ngoài danh sách nổi bật (app đang chọn) xếp cuối. */
function featuredRank(appId: string): number {
  const index = FEATURED_APP_IDS.indexOf(appId)
  return index === -1 ? FEATURED_APP_IDS.length : index
}

function BankAppOption({ app, isSelected, onSelect }: { app: BankApp; isSelected: boolean; onSelect: () => void }) {
  // Mã ngân hàng (TCB, MB...) thay cho logo tải từ mạng để vẫn hiện đúng khi offline.
  const monogram = (app.bankBin && findBankByBin(app.bankBin)?.code) || app.appId.toUpperCase()

  return (
    <li>
      <label className={`flex cursor-pointer items-center gap-3 px-3.5 py-2.5 ${isSelected ? 'bg-brand-50' : ''}`}>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-slate-100 text-[11px] font-bold text-slate-700">
          {monogram.slice(0, 4)}
        </span>
        <span className="min-w-0 flex-1">
          <span className={`block truncate text-[15px] ${isSelected ? 'font-semibold' : 'font-medium'}`}>
            {app.appName}
          </span>
          <span
            className={`flex items-center gap-1 text-xs font-medium ${app.autofill ? 'text-brand-700' : 'text-slate-500'}`}
          >
            <Icon name={app.autofill ? 'zap' : 'qr-code'} className="size-3" />
            {app.autofill ? 'Điền sẵn số tiền' : 'Ảnh QR có số tiền'}
          </span>
        </span>
        <input
          type="radio"
          name="bank-app"
          checked={isSelected}
          onChange={onSelect}
          className="size-5.5 shrink-0 accent-brand-700"
        />
      </label>
    </li>
  )
}

function ShortcutUrl({ url }: { url: string }) {
  const { copied, copy } = useCopyToClipboard()

  return (
    <button
      type="button"
      onClick={() => copy(url)}
      className="flex w-full items-center gap-2 rounded-[10px] bg-slate-100 px-3 py-2.5 text-left"
    >
      <span className="min-w-0 flex-1 truncate text-[13px] font-medium">{url}</span>
      <span className="flex items-center gap-1 text-xs font-semibold text-slate-600">
        <Icon name={copied ? 'check' : 'copy'} className="size-4" />
        {copied ? 'Đã copy' : 'Copy'}
      </span>
    </button>
  )
}
