import { useState } from 'react'

/**
 * Logo nằm sẵn trong public/bank-logos (đặt tên theo BIN) để service worker lưu cùng app,
 * nhờ vậy vẫn hiện khi offline. Nguồn: cdn.vietqr.io/bank-assets/round/<bin>.png, thu nhỏ còn 128px.
 * Vài ngân hàng không có logo trên CDN của VietQR, khi đó hiện mã viết tắt thay thế.
 */
const BANK_LOGO_DIR = '/bank-logos'

/** Mã viết tắt dài hơn thì không vừa ô vuông nhỏ. */
const MAX_MONOGRAM_LENGTH = 4

const SIZE_CLASSES = {
  sm: 'size-9 rounded-[10px] text-[11px]',
  md: 'size-12 rounded-control text-[13px]',
} as const

interface BankLogoProps {
  bankBin: string | null | undefined
  /** Chữ hiện thay logo, ví dụ "TCB". */
  monogram: string
  size?: keyof typeof SIZE_CLASSES
}

export function BankLogo({ bankBin, monogram, size = 'sm' }: BankLogoProps) {
  // Ghi nhớ BIN bị lỗi thay vì một cờ true/false, để đổi sang ngân hàng khác thì thử tải lại logo.
  const [failedBin, setFailedBin] = useState<string | null>(null)
  const showImage = Boolean(bankBin) && failedBin !== bankBin

  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden border border-slate-200 bg-white font-bold text-slate-700 ${SIZE_CLASSES[size]}`}
    >
      {showImage ? (
        <img
          src={`${BANK_LOGO_DIR}/${bankBin}.webp`}
          alt=""
          className="size-full object-contain p-0.5"
          onError={() => setFailedBin(bankBin ?? null)}
        />
      ) : (
        monogram.slice(0, MAX_MONOGRAM_LENGTH)
      )}
    </span>
  )
}
