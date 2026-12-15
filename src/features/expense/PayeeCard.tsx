import { card } from '../../components/buttonStyles'
import { Icon } from '../../components/Icon'
import { findBankByBin } from '../../lib/banks/bankDirectory'
import type { Payee } from '../../lib/db/types'

/** Số tài khoản tách nhóm 4 chữ số cho dễ đối chiếu bằng mắt. */
function groupDigits(accountNo: string): string {
  return accountNo.replace(/(.{4})(?=.)/g, '$1 ')
}

export function PayeeCard({ payee }: { payee: Payee }) {
  const bank = findBankByBin(payee.bankBin)

  return (
    <div className={`flex items-center gap-3 p-3.5 ${card}`}>
      {/* Dùng mã ngân hàng thay cho logo tải từ mạng để vẫn hiện đúng khi offline. */}
      <div className="flex size-12 shrink-0 items-center justify-center rounded-control bg-slate-100 text-[13px] font-bold text-slate-700">
        {bank?.code ?? '🏦'}
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[15px] font-semibold">{payee.accountName ?? 'Người nhận'}</div>
        <div className="truncate text-[13px] text-slate-500">
          {bank?.shortName ?? `Ngân hàng ${payee.bankBin}`} · {groupDigits(payee.accountNo)}
        </div>
      </div>
      <Icon name="badge-check" className="size-5 text-brand-600" />
    </div>
  )
}
