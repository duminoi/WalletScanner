import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from './Icon'

interface BottomSheetProps {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
}

/**
 * Khung trượt lên từ đáy màn hình, dựng bằng thẻ <dialog> có sẵn của trình duyệt
 * (khoá cuộn nền, bấm Esc để đóng) nên không cần thư viện modal.
 * Render qua portal ra <body> để sheet có <form> riêng vẫn dùng được bên trong một form khác.
 * Lưu ý: sự kiện React (submit, click) vẫn nổi lên component cha dù DOM đã nằm ngoài,
 * nên form trong sheet phải tự gọi `stopPropagation()` khi submit.
 */
export function BottomSheet({ open, title, onClose, children }: BottomSheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return createPortal(
    <dialog
      ref={dialogRef}
      onClose={onClose}
      // Bấm vào vùng tối bên ngoài sheet thì đóng, giống sheet của iOS.
      onClick={(event) => event.target === event.currentTarget && onClose()}
      aria-label={title}
      className="safe-bottom m-0 mt-auto max-h-[88dvh] w-full max-w-none overflow-y-auto rounded-t-hero bg-paper p-0 text-slate-900 backdrop:bg-slate-900/40"
    >
      {open && (
        <div className="px-4 pt-2 pb-4">
          <div className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-slate-300" aria-hidden="true" />
          <div className="mb-3 flex items-center gap-2">
            <h2 className="flex-1 text-[17px] font-semibold">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="flex size-11 items-center justify-center rounded-full text-slate-500"
            >
              <Icon name="x" className="size-5" />
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>,
    document.body,
  )
}
