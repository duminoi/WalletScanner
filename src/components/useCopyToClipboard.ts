import { useState } from 'react'

const COPIED_FEEDBACK_MS = 1500

/** Copy vào bộ nhớ tạm; `copied` bật trong chốc lát để nút đổi sang trạng thái "Đã copy". */
export function useCopyToClipboard() {
  const [copied, setCopied] = useState(false)

  async function copy(value: string) {
    await navigator.clipboard.writeText(value)
    setCopied(true)
    setTimeout(() => setCopied(false), COPIED_FEEDBACK_MS)
  }

  return { copied, copy }
}
