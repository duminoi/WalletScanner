import { useState } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'

/** Ngoài lúc mở lại app, vẫn kiểm tra định kỳ phòng khi app để mở rất lâu. */
const UPDATE_CHECK_INTERVAL_MS = 60 * 60 * 1000

/**
 * Đăng ký service worker và tự lấy bản mới sau mỗi lần deploy.
 *
 * Vì sao cần: iPhone giữ PWA trong bộ nhớ, mở từ màn hình chính chỉ là "đánh thức" lại
 * chứ không tải lại trang, nên service worker không bao giờ tự kiểm tra bản mới.
 * Hook này kiểm tra mỗi khi app hiện lại trên màn hình.
 *
 * Trả về true khi bản mới đã sẵn sàng và cần tải lại trang. Không tự tải lại ngay để
 * tránh làm mất dữ liệu đang nhập; nơi gọi quyết định thời điểm an toàn.
 */
export function useAppUpdate(): boolean {
  const [reloadPending, setReloadPending] = useState(false)

  useRegisterSW({
    onNeedReload: () => setReloadPending(true),
    onRegisteredSW: (_swUrl, registration) => {
      if (!registration) return
      const checkForUpdate = () => void registration.update().catch(() => undefined)

      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') checkForUpdate()
      })
      setInterval(checkForUpdate, UPDATE_CHECK_INTERVAL_MS)
    },
  })

  return reloadPending
}
