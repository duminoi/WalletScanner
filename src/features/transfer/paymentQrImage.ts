import QRCode from 'qrcode'
import { findBankByBin } from '../../lib/banks/bankDirectory'
import type { Expense } from '../../lib/db/types'
import { buildPaymentQr, buildPaymentQrFromRaw } from '../../lib/vietqr/buildPaymentQr'

/** Mã VietQR đã gắn số tiền + nội dung của giao dịch, để app ngân hàng quét ra đúng số tiền. */
export function buildExpensePaymentQr(expense: Expense): string | undefined {
  if (!expense.payee) return undefined
  if (expense.qrRaw) {
    return buildPaymentQrFromRaw(expense.qrRaw, expense.amount, expense.transferContent)
  }
  return buildPaymentQr({
    bankBin: expense.payee.bankBin,
    accountNo: expense.payee.accountNo,
    amount: expense.amount,
    transferContent: expense.transferContent,
  })
}

/** Ảnh đủ lớn và có viền trắng để camera/bộ đọc ảnh của app ngân hàng đọc ổn định. */
const QR_IMAGE_SIZE_PX = 720
const QR_QUIET_ZONE_MODULES = 4

export async function renderQrImageFile(payload: string, fileName: string): Promise<File> {
  const dataUrl = await QRCode.toDataURL(payload, {
    width: QR_IMAGE_SIZE_PX,
    margin: QR_QUIET_ZONE_MODULES,
    errorCorrectionLevel: 'M',
  })
  const blob = await (await fetch(dataUrl)).blob()
  return new File([blob], fileName, { type: 'image/png' })
}

export function qrFileName(expense: Expense): string {
  const bank = expense.payee ? findBankByBin(expense.payee.bankBin)?.code : undefined
  return `vietqr-${bank ?? 'bank'}-${expense.amount}.png`
}
