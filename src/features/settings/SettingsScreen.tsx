import { useLiveQuery } from 'dexie-react-hooks'
import { useState, type ChangeEvent, type ReactNode } from 'react'
import type { Navigate } from '../../app/routes'
import { BankLogo } from '../../components/BankLogo'
import { card, compactSecondaryButton } from '../../components/buttonStyles'
import { Icon } from '../../components/Icon'
import { Overline } from '../../components/Overline'
import { PageHeader } from '../../components/PageHeader'
import { bankAppMonogram, findBankApp, type BankApp } from '../../lib/banks/bankDirectory'
import { exportBackup, importBackup } from '../../lib/db/backup'
import { db } from '../../lib/db/db'
import { getSettings } from '../../lib/db/settingsRepository'
import { useCopyToClipboard } from '../../components/useCopyToClipboard'

export function SettingsScreen({ navigate }: { navigate: Navigate }) {
  const settings = useLiveQuery(getSettings, [])
  const categoryCount = useLiveQuery(() => db.categories.count(), [])
  const [backupMessage, setBackupMessage] = useState<string>()
  const defaultApp = settings ? findBankApp(settings.bankAppId) : undefined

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
          <Overline>Chuyển khoản & danh mục</Overline>
          <ul className={`divide-y divide-slate-100 overflow-hidden ${card}`}>
            <SettingsLinkRow
              icon={
                defaultApp ? (
                  <BankLogo bankBin={defaultApp.bankBin} monogram={bankAppMonogram(defaultApp)} />
                ) : (
                  <Icon name="landmark" className="size-9 p-1.5 text-slate-600" />
                )
              }
              title="App ngân hàng"
              value={bankAppsSummary(defaultApp, settings?.enabledBankAppIds.length ?? 0)}
              onClick={() => navigate({ name: 'bank-apps' })}
            />
            <SettingsLinkRow
              icon={
                <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-brand-50 text-brand-700">
                  <Icon name="tag" className="size-4.5" />
                </span>
              }
              title="Danh mục chi tiêu"
              value={categoryCount === undefined ? '' : `${categoryCount} danh mục · thêm, sửa, sắp xếp`}
              onClick={() => navigate({ name: 'categories' })}
            />
          </ul>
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

interface SettingsLinkRowProps {
  icon: ReactNode
  title: string
  value: string
  onClick: () => void
}

/** Dòng dẫn sang màn cài đặt con: biểu tượng, tên mục, giá trị hiện tại và mũi tên. */
function SettingsLinkRow({ icon, title, value, onClick }: SettingsLinkRowProps) {
  return (
    <li>
      <button type="button" onClick={onClick} className="flex w-full items-center gap-3 px-3.5 py-3 text-left active:bg-slate-50">
        {icon}
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-medium">{title}</span>
          <span className="block truncate text-[13px] text-slate-500">{value}</span>
        </span>
        <Icon name="chevron-right" className="size-4.5 text-slate-400" />
      </button>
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

/** "Techcombank Mobile (mặc định) · 2 app đang dùng" */
function bankAppsSummary(defaultApp: BankApp | undefined, enabledCount: number): string {
  if (!defaultApp) return 'Chưa chọn app ngân hàng'
  return enabledCount > 1
    ? `${defaultApp.appName} (mặc định) · ${enabledCount} app đang dùng`
    : `${defaultApp.appName} (mặc định)`
}
