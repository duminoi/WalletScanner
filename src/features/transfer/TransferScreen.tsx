import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useMemo, useState } from 'react'
import type { Navigate } from '../../app/routes'
import {
  card,
  compactSecondaryButton,
  dangerTextButton,
  primaryButton,
  secondaryButton,
} from '../../components/buttonStyles'
import { BankLogo } from '../../components/BankLogo'
import { Icon } from '../../components/Icon'
import { Overline } from '../../components/Overline'
import { ScreenHeader } from '../../components/ScreenHeader'
import { buildAutofillLink, buildOpenAppLink } from '../../lib/banks/bankDeeplink'
import { bankAppMonogram, findBankApp, findBankByBin, type BankApp } from '../../lib/banks/bankDirectory'
import { bankShortName } from '../../lib/banks/paymentSource'
import {
  deleteExpense,
  getExpense,
  markLeftForBankApp,
  setExpenseSourceBankApp,
  setExpenseStatus,
} from '../../lib/db/expenseRepository'
import { getSettings } from '../../lib/db/settingsRepository'
import type { Expense } from '../../lib/db/types'
import { formatVnd } from '../../lib/format/money'
import { PayeeCard } from '../expense/PayeeCard'
import { CopyButton } from './CopyButton'
import { buildExpensePaymentQr, qrFileName, renderQrImageFile } from './paymentQrImage'
import { StepItem } from './StepItem'

interface TransferScreenProps {
  expenseId: string
  navigate: Navigate
}

export function TransferScreen({ expenseId, navigate }: TransferScreenProps) {
  const expense = useLiveQuery(() => getExpense(expenseId), [expenseId])
  const settings = useLiveQuery(getSettings, [])
  // Chỉ lưu lựa chọn cho lần chuyển này; lần sau vẫn bắt đầu từ app mặc định.
  const [chosenAppId, setChosenAppId] = useState<string>()
  const enabledApps = (settings?.enabledBankAppIds ?? []).map(findBankApp).filter((app) => app !== undefined)
  const bankApp = findBankApp(chosenAppId ?? expense?.sourceBankAppId ?? settings?.bankAppId ?? '')

  const [isConfirmingCancel, setIsConfirmingCancel] = useState(false)

  // Trang web không biết app ngân hàng chuyển tiền thành công hay chưa; điều duy nhất đo được
  // là người dùng đã rời WalletScanner (trang bị ẩn). Có mốc này mới hiện nút "Đã chuyển xong".
  useEffect(() => {
    function handleVisibilityChange() {
      if (document.visibilityState === 'hidden') void markLeftForBankApp(expenseId)
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [expenseId])

  function handleSelectBankApp(appId: string) {
    setChosenAppId(appId)
    // Ghi nhận ngay nguồn app vào khoản chi để màn Chi tiết hiển thị đúng app đã chọn.
    void setExpenseSourceBankApp(expenseId, appId)
  }

  async function finish(outcome: 'confirmed' | 'later' | 'cancelled') {
    if (outcome === 'confirmed') await setExpenseStatus(expenseId, 'confirmed', bankApp?.appId)
    // Giao dịch huỷ thì không còn giá trị để xem lại: xoá hẳn thay vì giữ dòng "Đã huỷ" trong danh sách.
    if (outcome === 'cancelled') await deleteExpense(expenseId)
    navigate({ name: 'home' })
  }

  if (!expense || !bankApp) {
    return <ScreenHeader title="Chuyển khoản" onBack={() => navigate({ name: 'home' })} />
  }

  return (
    <div className="flex min-h-full flex-col">
      <ScreenHeader title="Chuyển khoản" onBack={() => navigate({ name: 'home' })} />

      <div className="flex-1 space-y-4 px-4 pt-1 pb-4">
        <div className="text-center">
          <Overline>Số tiền cần chuyển</Overline>
          <div className="mt-1 text-[40px] leading-tight font-bold tabular-nums">{formatVnd(expense.amount)}</div>
          {expense.transferContent && (
            <div className="mt-0.5 text-[13px] text-slate-500">Nội dung: {expense.transferContent}</div>
          )}
        </div>

        {expense.payee && <PayeeCard payee={expense.payee} />}

        {enabledApps.length > 1 && (
          <BankAppChooser apps={enabledApps} selectedAppId={bankApp.appId} onSelect={handleSelectBankApp} />
        )}

        {bankApp.autofill ? (
          <AutofillCard expense={expense} bankApp={bankApp} />
        ) : (
          <ShareQrCard expense={expense} bankApp={bankApp} />
        )}

        <div className="grid grid-cols-2 gap-2">
          <CopyButton label="Copy số TK" value={expense.payee?.accountNo ?? ''} />
          <CopyButton label="Copy số tiền" value={String(expense.amount)} />
        </div>
      </div>

      <div className="safe-bottom sticky bottom-0 space-y-2 border-t border-slate-200 bg-white px-4 pt-3 pb-4">
        {isConfirmingCancel ? (
          <CancelConfirmation onKeep={() => setIsConfirmingCancel(false)} onCancel={() => finish('cancelled')} />
        ) : (
          <>
            {expense.leftForBankAppAt === undefined ? (
              <p className="flex items-start gap-2 px-1 text-[13px] leading-snug text-slate-500">
                <Icon name="info" className="mt-0.5 size-3.5 shrink-0" />
                Chuyển tiền trong app ngân hàng, rồi quay lại đây để xác nhận.
              </p>
            ) : (
              <>
                <p className="px-1 text-center text-[15px] font-semibold text-slate-900">Bạn đã chuyển xong chưa?</p>
                <button type="button" className={primaryButton} onClick={() => finish('confirmed')}>
                  <Icon name="circle-check" />
                  Đã chuyển xong
                </button>
              </>
            )}
            <div className="grid grid-cols-2 gap-2">
              <button type="button" className={`${secondaryButton} px-2`} onClick={() => finish('later')}>
                <Icon name="clock" />
                Để sau
              </button>
              <button type="button" className={`${dangerTextButton} px-2`} onClick={() => setIsConfirmingCancel(true)}>
                <Icon name="x" />
                Huỷ giao dịch
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

/** Hỏi lại trước khi huỷ, vì huỷ là xoá hẳn khoản chi và không khôi phục được. */
function CancelConfirmation({ onKeep, onCancel }: { onKeep: () => void; onCancel: () => void }) {
  return (
    <>
      <p className="flex items-start gap-2 px-1 text-[15px] text-slate-700">
        <Icon name="triangle-alert" className="mt-0.5 size-4.5 shrink-0 text-red-600" />
        Huỷ giao dịch sẽ xoá khoản chi này khỏi app. Bạn chắc chứ?
      </p>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" className={`${secondaryButton} px-2`} onClick={onKeep}>
          Không huỷ
        </button>
        <button type="button" className={`${secondaryButton} border-red-200 px-2 text-red-600`} onClick={onCancel}>
          <Icon name="trash-2" />
          Huỷ và xoá
        </button>
      </div>
    </>
  )
}

interface BankAppChooserProps {
  apps: BankApp[]
  selectedAppId: string
  onSelect: (appId: string) => void
}

/** Chọn app ngân hàng để chuyển trong số app đang bật ở Cài đặt; app mặc định được chọn sẵn. */
function BankAppChooser({ apps, selectedAppId, onSelect }: BankAppChooserProps) {
  return (
    <section className="space-y-2">
      <Overline>Chuyển bằng</Overline>
      <div role="radiogroup" aria-label="App ngân hàng để chuyển" className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none]">
        {apps.map((app) => {
          const isSelected = app.appId === selectedAppId
          return (
            <button
              key={app.appId}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelect(app.appId)}
              className={`flex h-13 shrink-0 items-center gap-2 rounded-control pr-3.5 pl-2 text-[15px] ${
                isSelected
                  ? 'border-[1.5px] border-brand-600 bg-brand-50 font-semibold text-brand-800'
                  : 'border border-slate-200 bg-white font-medium text-slate-700'
              }`}
            >
              <BankLogo bankBin={app.bankBin} monogram={bankAppMonogram(app)} />
              {bankShortName(app)}
              {isSelected && <Icon name="check" className="size-4 text-brand-700" />}
            </button>
          )
        })}
      </div>
    </section>
  )
}

/** App ngân hàng nhận được số tiền qua deeplink: một chạm là xong. */
function AutofillCard({ expense, bankApp }: { expense: Expense; bankApp: BankApp }) {
  const bank = expense.payee ? findBankByBin(expense.payee.bankBin) : undefined
  if (!expense.payee || !bank) return <ShareQrCard expense={expense} bankApp={bankApp} />

  const link = buildAutofillLink(
    bankApp,
    {
      accountNo: expense.payee.accountNo,
      bankCode: bank.code,
      amount: expense.amount,
      transferContent: expense.transferContent ?? '',
      accountName: expense.payee.accountName,
    },
    window.location.origin,
  )

  return (
    <div className="space-y-3.5 rounded-card border border-brand-100 bg-brand-50 p-4">
      <div className="flex items-start gap-2.5">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-brand-700">
          <Icon name="zap" className="size-4" />
        </span>
        <div>
          <div className="text-[15px] font-semibold text-brand-800">Một chạm là xong</div>
          <p className="text-[13px] leading-snug text-slate-600">
            {bankApp.appName} nhận thông tin qua link: app mở ra với đủ số tài khoản, số tiền và nội dung.
          </p>
        </div>
      </div>
      <a href={link} target="_blank" rel="noopener" className={primaryButton}>
        <Icon name="external-link" />
        <span className="truncate">Mở {bankApp.appName}</span>
      </a>
    </div>
  )
}

/**
 * App ngân hàng không nhận số tiền qua deeplink (ví dụ Techcombank). Cách chính: chia sẻ
 * ảnh mã QR đã gắn số tiền sang app ngân hàng qua bảng chia sẻ iOS. Đã thử với Techcombank:
 * app nhận ảnh, nhận diện mã và mở màn "Chuyển tiền", ảnh không bị lưu vào thư viện Ảnh.
 * Cách dự phòng cho app không có trong bảng chia sẻ: lưu ảnh rồi quét từ thư viện.
 */
function ShareQrCard({ expense, bankApp }: { expense: Expense; bankApp: BankApp }) {
  const payload = useMemo(() => buildExpensePaymentQr(expense), [expense])
  const [qrFile, setQrFile] = useState<File>()
  const [qrPreviewUrl, setQrPreviewUrl] = useState<string>()

  // Dựng ảnh trước: iOS chỉ mở bảng chia sẻ nếu navigator.share được gọi ngay trong lúc bấm nút.
  useEffect(() => {
    if (!payload) return
    let previewUrl: string | undefined
    renderQrImageFile(payload, qrFileName(expense)).then((file) => {
      previewUrl = URL.createObjectURL(file)
      setQrFile(file)
      setQrPreviewUrl(previewUrl)
    })
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [payload, expense])

  const canShareFile = qrFile !== undefined && navigator.canShare?.({ files: [qrFile] }) === true

  async function shareQrImage() {
    if (!qrFile) return
    try {
      await navigator.share({ files: [qrFile] })
    } catch {
      // Người dùng đóng bảng chia sẻ: không phải lỗi.
    }
  }

  // Trình duyệt máy tính không chia sẻ được file: tải ảnh về.
  function downloadQrImage() {
    if (!qrFile || !qrPreviewUrl) return
    const link = document.createElement('a')
    link.href = qrPreviewUrl
    link.download = qrFile.name
    link.click()
  }

  return (
    <div className={`overflow-hidden ${card}`}>
      <div className="space-y-3 p-4">
        {canShareFile ? (
          <>
            <button type="button" className={primaryButton} onClick={shareQrImage}>
              <Icon name="share" />
              <span className="truncate">Chuyển bằng {bankApp.appName}</span>
            </button>
            <ol className="space-y-3">
              <StepItem number={1} title={`Chọn ${bankApp.appName}`} description="trong bảng chia sẻ của iOS" />
              <StepItem
                number={2}
                title="Bấm “Chuyển tiền”"
                description="Đã điền sẵn người nhận, số tiền, nội dung"
              />
            </ol>
            <p className="flex items-center gap-2 rounded-[10px] bg-brand-50 px-3 py-2.5 text-[13px] font-medium text-brand-800">
              <Icon name="shield-check" className="size-4 text-brand-700" />
              Ảnh QR không bị lưu vào máy.
            </p>
          </>
        ) : (
          <button type="button" className={primaryButton} onClick={downloadQrImage} disabled={!qrFile}>
            <Icon name="download" />
            Tải ảnh mã QR
          </button>
        )}
      </div>

      <details className="group border-t border-slate-100">
        <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-[13px] font-medium text-slate-600 group-open:font-semibold group-open:text-slate-900 [&::-webkit-details-marker]:hidden">
          <Icon name="circle-help" className="size-4 text-slate-500 group-open:text-brand-700" />
          <span className="flex-1">Không thấy {bankApp.appName} khi chia sẻ?</span>
          <Icon name="chevron-down" className="size-4 text-slate-500 transition group-open:rotate-180" />
        </summary>

        <div className="space-y-3 px-4 pb-4">
          <div className="flex items-center gap-3.5">
            {qrPreviewUrl && (
              <img
                src={qrPreviewUrl}
                alt="Mã VietQR có sẵn số tiền"
                className="size-28 shrink-0 rounded-control border border-slate-200 p-1"
              />
            )}
            <ol className="flex-1 space-y-3">
              <StepItem number={1} title="Lưu hình ảnh" description="Nút trên → Lưu hình ảnh" />
              <StepItem number={2} title="Quét trong app" description="Quét QR → chọn ảnh" />
            </ol>
          </div>
          {/* Không dùng target="_blank": với URL scheme như tcb://, iOS mở thẳng app ngân hàng. */}
          <a href={buildOpenAppLink(bankApp)} className={compactSecondaryButton}>
            <Icon name="external-link" className="size-4" />
            <span className="truncate">Mở {bankApp.appName}</span>
          </a>
        </div>
      </details>
    </div>
  )
}
