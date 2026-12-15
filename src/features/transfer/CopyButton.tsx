import { compactSecondaryButton } from '../../components/buttonStyles'
import { Icon } from '../../components/Icon'
import { useCopyToClipboard } from '../../components/useCopyToClipboard'

export function CopyButton({ label, value }: { label: string; value: string }) {
  const { copied, copy } = useCopyToClipboard()

  return (
    <button
      type="button"
      className={`${compactSecondaryButton} ${copied ? 'border-brand-600 bg-brand-50 text-brand-800' : ''}`}
      onClick={() => copy(value)}
      disabled={!value}
    >
      <Icon name={copied ? 'check' : 'copy'} className={`size-4 ${copied ? 'text-brand-700' : 'text-slate-700'}`} />
      {copied ? 'Đã copy' : label}
    </button>
  )
}
