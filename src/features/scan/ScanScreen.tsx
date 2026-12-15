import QrScanner from 'qr-scanner'
import { useEffect, useEffectEvent, useRef, useState, type ChangeEvent } from 'react'
import type { Navigate } from '../../app/routes'
import { secondaryButton } from '../../components/buttonStyles'
import { Alert } from '../../components/Alert'
import { Icon } from '../../components/Icon'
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
      { preferredCamera: 'environment', maxScansPerSecond: 8 },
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
    <div className="flex h-full flex-col bg-black">
      <div className="relative flex-1 overflow-hidden">
        {/* playsInline + muted là bắt buộc để iOS phát video camera ngay trong trang. */}
        <video ref={videoRef} className="absolute inset-0 h-full w-full object-cover" playsInline muted />

        <div className="absolute inset-x-0 top-0">
          <ScreenHeader title="Quét mã VietQR" variant="overlay" onBack={() => navigate({ name: 'home' })} />
        </div>

        {cameraError ? (
          <div className="absolute inset-x-4 top-24">
            <Alert>{cameraError}</Alert>
          </div>
        ) : (
          <ScanFrame hasError={Boolean(errorMessage)} />
        )}
      </div>

      <div className="safe-bottom -mt-5 space-y-3 rounded-t-3xl bg-white px-4 pt-2 pb-4">
        <div className="mx-auto h-1 w-9 rounded-full bg-slate-300" aria-hidden="true" />
        {errorMessage ? (
          <Alert>{errorMessage}</Alert>
        ) : (
          <p className="text-center text-[13px] text-slate-500">Hoặc chọn cách khác</p>
        )}
        <label className={secondaryButton}>
          <Icon name="image" />
          Chọn ảnh mã QR
          <input type="file" accept="image/*" className="hidden" onChange={handleImagePicked} />
        </label>
        <button
          type="button"
          className={secondaryButton}
          onClick={() => navigate({ name: 'expense-form', draft: {} })}
        >
          <Icon name="pencil-line" />
          Nhập tay (tiền mặt)
        </button>
      </div>
    </div>
  )
}

/**
 * Khung ngắm vẽ bằng CSS (tắt khung mặc định của qr-scanner). Thư viện vẫn quét vùng giữa
 * khung hình, nên khung này chỉ để hướng dẫn người dùng đặt mã vào giữa.
 * Có lỗi thì góc khung chuyển màu vàng để báo cần quét lại.
 */
function ScanFrame({ hasError }: { hasError: boolean }) {
  const cornerColor = hasError ? 'border-amber-400' : 'border-white'
  const corner = `absolute size-9 ${cornerColor}`

  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-5 pb-4">
      <div className="relative size-60" aria-hidden="true">
        <span className={`${corner} top-0 left-0 rounded-tl-2xl border-t-4 border-l-4`} />
        <span className={`${corner} top-0 right-0 rounded-tr-2xl border-t-4 border-r-4`} />
        <span className={`${corner} bottom-0 left-0 rounded-bl-2xl border-b-4 border-l-4`} />
        <span className={`${corner} right-0 bottom-0 rounded-br-2xl border-r-4 border-b-4`} />
      </div>
      <p className="flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-[13px] font-medium text-white">
        <Icon name="qr-code" className="size-4" />
        Đưa mã VietQR vào khung
      </p>
    </div>
  )
}
