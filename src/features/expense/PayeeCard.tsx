import { findBankByBin } from '../../lib/banks/bankDirectory'
import type { Payee } from '../../lib/db/types'

export function PayeeCard({ payee }: { payee: Payee }) {
  const bank = findBankByBin(payee.bankBin)

  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
      {bank ? (
        <img src={bank.logo} alt="" className="h-10 w-16 object-contain" />
      ) : (
        <div className="flex h-10 w-16 items-center justify-center text-2xl">🏦</div>
      )}
      <div className="min-w-0">
        <div className="truncate font-semibold">{payee.accountName ?? 'Người nhận'}</div>
        <div className="text-sm text-slate-600">
          {bank?.shortName ?? `Ngân hàng ${payee.bankBin}`} · {payee.accountNo}
        </div>
      </div>
    </div>
  )
}
