import { useState } from 'react'

/**
 * Thời điểm mở màn hình (ms). Đọc đồng hồ một lần rồi giữ nguyên, để kết quả render không
 * đổi giữa các lần vẽ lại. Mở lại màn hình là có ngày mới.
 */
export function useToday(): number {
  const [today] = useState(() => Date.now())
  return today
}
