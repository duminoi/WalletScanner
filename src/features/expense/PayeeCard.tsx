import { BankLogo } from '../../components/BankLogo'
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
      <BankLogo bankBin={payee.bankBin} monogram={bank?.code ?? '🏦'} size="md" />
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
