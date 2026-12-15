interface SwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  /** Bắt buộc vì công tắc không có chữ đi kèm bên trong. */
  label: string
  disabled?: boolean
}

/** Công tắc bật/tắt kiểu iOS; vùng chạm 44px dù phần nhìn thấy nhỏ hơn. */
export function Switch({ checked, onChange, label, disabled }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex h-11 w-14 shrink-0 items-center justify-center disabled:opacity-45"
    >
      <span
        className={`flex h-7 w-12 items-center rounded-full p-0.5 transition-colors ${
          checked ? 'bg-brand-600' : 'bg-slate-300'
        }`}
      >
        <span
          className={`size-6 rounded-full bg-white shadow-sm transition-transform ${checked ? 'translate-x-5' : ''}`}
        />
      </span>
    </button>
  )
}
