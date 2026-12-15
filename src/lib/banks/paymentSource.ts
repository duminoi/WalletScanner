import type { Expense } from '../db/types'
import { findBankApp, findBankByBin, type BankApp } from './bankDirectory'

export type PaymentSource =
  | { kind: 'bank'; label: string; shortLabel: string; bankApp: BankApp }
  | { kind: 'legacy-transfer'; label: string; shortLabel: string }
  | { kind: 'cash'; label: string; shortLabel: string }

/** Tên ngắn để vừa ô chọn và dòng lịch sử, ví dụ "Techcombank" thay cho "Techcombank Mobile". */
export function bankShortName(app: BankApp): string {
  return (app.bankBin && findBankByBin(app.bankBin)?.shortName) || app.appName
}

/**
 * Xác định nguồn tiền (hoặc nơi nhận tiền với khoản Thu) để hiển thị thống nhất giữa dòng lịch sử
 * và màn Chi tiết. Khoản chuyển khoản tạo ở bản cũ không có `sourceBankAppId` thì giữ nhãn chung
 * "Chuyển khoản" thay vì đoán nhầm ngân hàng.
 */
export function resolvePaymentSource(expense: Pick<Expense, 'payee' | 'sourceBankAppId'>): PaymentSource {
  if (expense.sourceBankAppId) {
    const bankApp = findBankApp(expense.sourceBankAppId)
    if (bankApp) {
      return {
        kind: 'bank',
        label: bankApp.appName,
        shortLabel: bankShortName(bankApp),
        bankApp,
      }
    }
  }
  if (expense.payee) {
    return { kind: 'legacy-transfer', label: 'Chuyển khoản', shortLabel: 'Chuyển khoản' }
  }
  return { kind: 'cash', label: 'Tiền mặt', shortLabel: 'Tiền mặt' }
}
