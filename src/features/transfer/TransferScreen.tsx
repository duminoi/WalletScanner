import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useMemo, useState } from 'react'
import type { Navigate } from '../../app/routes'
import { dangerTextButton, primaryButton, secondaryButton } from '../../components/buttonStyles'
import { ScreenHeader } from '../../components/ScreenHeader'
import { buildAutofillLink, buildOpenAppLink } from '../../lib/banks/bankDeeplink'
import { findBankApp, findBankByBin, type BankApp } from '../../lib/banks/bankDirectory'
import { getExpense, setExpenseStatus } from '../../lib/db/expenseRepository'
import { getSettings } from '../../lib/db/settingsRepository'
import type { Expense, ExpenseStatus } from '../../lib/db/types'
import { formatVnd } from '../../lib/format/money'
import { PayeeCard } from '../expense/PayeeCard'
import { CopyButton } from './CopyButton'
import { buildExpensePaymentQr, qrFileName, renderQrImageFile } from './paymentQrImage'

interface TransferScreenProps {
  expenseId: string
  navigate: Navigate
}

export function TransferScreen({ expenseId, navigate }: TransferScreenProps) {
  const expense = useLiveQuery(() => getExpense(expenseId), [expenseId])
  const settings = useLiveQuery(getSettings, [])
  const bankApp = settings ? findBankApp(settings.bankAppId) : undefined

  async function finish(status: ExpenseStatus | 'later') {
    if (status !== 'later') await setExpenseStatus(expenseId, status)
    navigate({ name: 'home' })
  }

  if (!expense || !bankApp) {
    return <ScreenHeader title="Chuyển khoản" onBack={() => navigate({ name: 'home' })} />
  }

  return (
    <div className="flex min-h-full flex-col">
      <ScreenHeader title="Chuyển khoản" onBack={() => navigate({ name: 'home' })} />

      <div className="flex-1 space-y-4 p-4">
        <div className="text-center">
          <div className="text-sm text-slate-500">Số tiền cần chuyển</div>
          <div className="text-4xl font-bold tabular-nums">{formatVnd(expense.amount)}</div>
          {expense.transferContent && (
            <div className="mt-1 text-sm text-slate-600">Nội dung: {expense.transferContent}</div>
          )}
        </div>

        {expense.payee && <PayeeCard payee={expense.payee} />}

        {bankApp.autofill ? (
          <AutofillSteps expense={expense} bankApp={bankApp} />
        ) : (
          <QrImageSteps expense={expense} bankApp={bankApp} />
        )}

        <div className="grid grid-cols-2 gap-2">
          <CopyButton label="Copy số TK" value={expense.payee?.accountNo ?? ''} />
          <CopyButton label="Copy số tiền" value={String(expense.amount)} />
        </div>
      </div>

      <div className="safe-bottom sticky bottom-0 space-y-2 border-t border-slate-200 bg-white p-4">
        <p className="text-center text-sm text-slate-600">Chuyển xong thì quay lại đây để chốt.</p>
        <button type="button" className={primaryButton} onClick={() => finish('confirmed')}>
          ✅ Đã chuyển xong
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className={secondaryButton} onClick={() => finish('later')}>
            Để sau
          </button>
          <button type="button" className={dangerTextButton} onClick={() => finish('cancelled')}>
            Huỷ giao dịch
          </button>
        </div>
      </div>
    </div>
  )
}

/** App ngân hàng nhận được số tiền qua deeplink: một chạm là xong. */
function AutofillSteps({ expense, bankApp }: { expense: Expense; bankApp: BankApp }) {
  const bank = expense.payee ? findBankByBin(expense.payee.bankBin) : undefined
  if (!expense.payee || !bank) return <QrImageSteps expense={expense} bankApp={bankApp} />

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
    <a href={link} target="_blank" rel="noopener" className={primaryButton}>
      Mở {bankApp.appName} (điền sẵn số tiền)
    </a>
  )
}

/**
 * App ngân hàng không nhận số tiền qua deeplink (ví dụ Techcombank). Cách chính: chia sẻ
 * ảnh mã QR đã gắn số tiền sang app ngân hàng qua bảng chia sẻ iOS. Đã thử với Techcombank:
 * app nhận ảnh, nhận diện mã và mở màn "Chuyển tiền", ảnh không bị lưu vào thư viện Ảnh.
 * Cách dự phòng cho app không có trong bảng chia sẻ: lưu ảnh rồi quét từ thư viện.
 */
function QrImageSteps({ expense, bankApp }: { expense: Expense; bankApp: BankApp }) {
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
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      {canShareFile ? (
        <>
          <button type="button" className={primaryButton} onClick={shareQrImage}>
            Chuyển bằng {bankApp.appName}
          </button>
          <p className="text-sm text-slate-600">
            Trong bảng chia sẻ chọn <b>{bankApp.appName}</b> → <b>Chuyển tiền</b>. App ngân hàng sẽ
            hiện sẵn người nhận, số tiền và nội dung. Ảnh không bị lưu vào máy.
          </p>
        </>
      ) : (
        <button type="button" className={primaryButton} onClick={downloadQrImage} disabled={!qrFile}>
          Tải ảnh mã QR
        </button>
      )}

      <details className="text-sm text-slate-700">
        <summary className="cursor-pointer text-slate-500">
          Không thấy {bankApp.appName} trong bảng chia sẻ?
        </summary>
        <div className="mt-3 space-y-3">
          {qrPreviewUrl && (
            <img src={qrPreviewUrl} alt="Mã VietQR có sẵn số tiền" className="mx-auto w-48" />
          )}
          <ol className="list-decimal space-y-2 pl-5">
            <li>Bấm nút ở trên rồi chọn <b>Lưu hình ảnh</b>.</li>
            <li>
              {/* Không dùng target="_blank": với URL scheme như tcb://, iOS mở thẳng app ngân hàng. */}
              <a href={buildOpenAppLink(bankApp)} className="font-semibold text-brand-700 underline">
                Mở {bankApp.appName}
              </a>
              , chọn <b>Quét QR</b> → biểu tượng <b>ảnh/thư viện</b> → chọn ảnh vừa lưu.
            </li>
          </ol>
        </div>
      </details>
    </div>
  )
}
