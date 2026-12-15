import { useLiveQuery } from 'dexie-react-hooks'
import { BankLogo } from '../../components/BankLogo'
import { Icon } from '../../components/Icon'
import { Overline } from '../../components/Overline'
import { bankAppMonogram, findBankApp, type BankApp } from '../../lib/banks/bankDirectory'
import { bankShortName } from '../../lib/banks/paymentSource'
import { getSettings } from '../../lib/db/settingsRepository'

interface PaymentSourcePickerProps {
  /** Nhãn trên đầu nhóm: "Nguồn tiền" (chi) hoặc "Nhận vào" (thu). */
  label: string
  /** undefined = Tiền mặt; chuỗi = appId trong bankApps.json. */
  value: string | undefined
  onChange: (bankAppId: string | undefined) => void
}

/**
 * Chọn nguồn tiền (hoặc nơi nhận tiền) dạng cuộn ngang: luôn có Tiền mặt ở đầu,
 * tiếp theo là các app ngân hàng người dùng đang bật trong Cài đặt.
 */
export function PaymentSourcePicker({ label, value, onChange }: PaymentSourcePickerProps) {
  const settings = useLiveQuery(getSettings, [])
  const enabledIds = settings?.enabledBankAppIds ?? []
  // Nếu giao dịch cũ dùng app hiện đã tắt ở Cài đặt thì vẫn giữ chip đó để không làm mất dữ liệu.
  const appIds = value && !enabledIds.includes(value) ? [value, ...enabledIds] : enabledIds
  const apps = appIds.map(findBankApp).filter((app): app is BankApp => app !== undefined)

  const isCashSelected = value === undefined

  return (
    <section className="space-y-2">
      <Overline>{label}</Overline>
      <div
        role="radiogroup"
        aria-label={label}
        className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none]"
      >
        <button
          type="button"
          role="radio"
          aria-checked={isCashSelected}
          onClick={() => onChange(undefined)}
          className={`flex h-12 shrink-0 items-center gap-2 rounded-control pr-3 pl-2 text-[14px] ${
            isCashSelected
              ? 'border-[1.5px] border-brand-600 bg-brand-50 font-semibold text-brand-800'
              : 'border border-slate-200 bg-white font-medium text-slate-700'
          }`}
        >
          <span
            className={`flex size-8 items-center justify-center rounded-lg ${
              isCashSelected ? 'bg-brand-100 text-brand-700' : 'bg-slate-100 text-slate-600'
            }`}
          >
            <Icon name="banknote" className="size-4" />
          </span>
          Tiền mặt
          {isCashSelected && <Icon name="check" className="size-4 text-brand-700" />}
        </button>

        {apps.map((app) => {
          const isSelected = value === app.appId
          return (
            <button
              key={app.appId}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChange(app.appId)}
              className={`flex h-12 shrink-0 items-center gap-2 rounded-control pr-3 pl-2 text-[14px] ${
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
