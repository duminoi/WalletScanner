import { useState } from 'react'
import { secondaryButton } from '../../components/buttonStyles'

const COPIED_FEEDBACK_MS = 1500

export function CopyButton({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    await navigator.clipboard.writeText(value)
    setCopied(true)
    setTimeout(() => setCopied(false), COPIED_FEEDBACK_MS)
  }

  return (
    <button type="button" className={secondaryButton} onClick={copy} disabled={!value}>
      {copied ? 'Đã copy ✓' : label}
    </button>
  )
}
