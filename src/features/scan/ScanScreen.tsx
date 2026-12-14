import QrScanner from 'qr-scanner'
import { useEffect, useEffectEvent, useRef, useState, type ChangeEvent } from 'react'
import type { Navigate } from '../../app/routes'
import { secondaryButton } from '../../components/buttonStyles'
import { ScreenHeader } from '../../components/ScreenHeader'
import { parseVietQr, type ParseFailureReason } from '../../lib/vietqr/parseVietQr'

const FAILURE_MESSAGES: Record<ParseFailureReason, string> = {
  not_emv: 'Đây không phải mã QR chuyển khoản. Hãy quét mã VietQR (có logo NAPAS 247).',
  not_vietqr_transfer:
    'Mã này không phải chuyển khoản ngân hàng (có thể là mã ví điện tử). Bạn có thể nhập tay.',
  checksum_mismatch: 'Đọc mã chưa chuẩn, hãy giữ máy chắc tay và quét lại.',
}

interface ScanScreenProps {
  navigate: Navigate
}

export function ScanScreen({ navigate }: ScanScreenProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [errorMessage, setErrorMessage] = useState<string>()
  const [cameraError, setCameraError] = useState<string>()

  /** Trả về true nếu là mã VietQR hợp lệ và đã chuyển sang màn nhập. */
  function handleQrText(text: string): boolean {
    const result = parseVietQr(text)
    if (!result.ok) {
      setErrorMessage(FAILURE_MESSAGES[result.reason])
      return false
    }
    const { payment } = result
    navigate({
      name: 'expense-form',
      draft: {
        payee: {
          bankBin: payment.bankBin,
          accountNo: payment.accountNo,
          accountName: payment.accountName,
        },
        amount: payment.amount,
        transferContent: payment.transferContent,
        qrRaw: payment.raw,
      },
    })
    return true
  }

  // Effect event để camera không bị khởi động lại mỗi lần component render.
  const onCameraScanned = useEffectEvent(handleQrText)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    let lastRejectedText = ''
    const scanner = new QrScanner(
      video,
      ({ data }) => {
        // Camera đọc liên tục cùng một mã sai; chỉ xử lý lại khi mã đổi.
        if (data === lastRejectedText) return
        const accepted = onCameraScanned(data)
        if (accepted) scanner.stop()
        else lastRejectedText = data
      },
      { preferredCamera: 'environment', highlightScanRegion: true, maxScansPerSecond: 8 },
    )

    scanner.start().catch(() => {
      setCameraError(
        'Không mở được camera. Hãy cho phép Safari dùng camera (Cài đặt › Safari › Camera), hoặc chọn ảnh mã QR bên dưới.',
      )
    })

    return () => scanner.destroy()
  }, [])

  async function handleImagePicked(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const { data } = await QrScanner.scanImage(file, { returnDetailedScanResult: true })
      handleQrText(data)
    } catch {
      setErrorMessage('Không tìm thấy mã QR trong ảnh này.')
    }
  }

  return (
    <div className="flex min-h-full flex-col bg-black">
      <ScreenHeader title="Quét mã VietQR" onBack={() => navigate({ name: 'home' })} />

      <div className="relative flex-1 overflow-hidden">
        {/* playsInline + muted là bắt buộc để iOS phát video camera ngay trong trang. */}
        <video ref={videoRef} className="h-full w-full object-cover" playsInline muted />
        {cameraError && (
          <p className="absolute inset-x-4 top-4 rounded-xl bg-white p-4 text-sm text-slate-800">
            {cameraError}
          </p>
        )}
      </div>

      <div className="safe-bottom space-y-3 bg-white p-4">
        {errorMessage && (
          <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
            {errorMessage}
          </p>
        )}
        <label className={secondaryButton}>
          🖼️ Chọn ảnh mã QR
          <input type="file" accept="image/*" className="hidden" onChange={handleImagePicked} />
        </label>
        <button
          type="button"
          className={secondaryButton}
          onClick={() => navigate({ name: 'expense-form', draft: {} })}
        >
          ✍️ Nhập tay (tiền mặt)
        </button>
      </div>
    </div>
  )
}
