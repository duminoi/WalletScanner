import { useLiveQuery } from 'dexie-react-hooks'
import { useState, type ChangeEvent } from 'react'
import type { Navigate } from '../../app/routes'
import { secondaryButton } from '../../components/buttonStyles'
import { ScreenHeader } from '../../components/ScreenHeader'
import { bankApps } from '../../lib/banks/bankDirectory'
import { exportBackup, importBackup } from '../../lib/db/backup'
import { getSettings, updateSetting } from '../../lib/db/settingsRepository'

export function SettingsScreen({ navigate }: { navigate: Navigate }) {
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
    <div className="min-h-full">
      <ScreenHeader title="Cài đặt" onBack={() => navigate({ name: 'home' })} />

      <main className="space-y-6 p-4">
        <section className="space-y-2">
          <label htmlFor="bank-app" className="text-sm font-semibold text-slate-700">
            App ngân hàng dùng để chuyển khoản
          </label>
          <select
            id="bank-app"
            value={settings?.bankAppId ?? ''}
            onChange={(event) => updateSetting('bankAppId', event.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
          >
            {bankApps.map((app) => (
              <option key={app.appId} value={app.appId}>
                {app.appName}
                {app.autofill ? ' — điền sẵn số tiền' : ''}
              </option>
            ))}
          </select>
          {selectedApp && (
            <p className="text-sm text-slate-600">
              {selectedApp.autofill
                ? 'App này nhận số tiền qua link: bấm một lần là mở app với đầy đủ thông tin.'
                : 'App này chỉ mở được qua link, chưa nhận số tiền. WalletScanner sẽ tạo ảnh mã QR có sẵn số tiền để bạn quét bằng app ngân hàng.'}
            </p>
          )}
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-700">Sao lưu dữ liệu</h2>
          <p className="text-sm text-slate-600">
            Dữ liệu chỉ nằm trên máy này. iOS có thể xoá nếu lâu không mở app, nên hãy xuất file sao
            lưu định kỳ (ví dụ vào iCloud Drive).
          </p>
          <button type="button" className={secondaryButton} onClick={handleExport}>
            ⬆️ Xuất file sao lưu
          </button>
          <label className={secondaryButton}>
            ⬇️ Nhập file sao lưu
            <input type="file" accept="application/json,.json" className="hidden" onChange={handleImport} />
          </label>
          {backupMessage && <p className="text-sm text-slate-700">{backupMessage}</p>}
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-700">Nút quét nhanh trên màn hình chính</h2>
          <p className="text-sm text-slate-600">
            Mở app Phím tắt → tạo phím tắt mới → thêm tác vụ “Mở URL” với địa chỉ{' '}
            <code className="break-all rounded bg-slate-100 px-1">{window.location.origin}/?action=scan</code>{' '}
            → thêm widget Phím tắt ra màn hình chính.
          </p>
        </section>
      </main>
    </div>
  )
}
