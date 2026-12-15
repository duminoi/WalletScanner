import { useLiveQuery } from 'dexie-react-hooks'
import { useState, type FormEvent } from 'react'
import { Alert } from '../../components/Alert'
import { BottomSheet } from '../../components/BottomSheet'
import { dangerTextButton, primaryButton, secondaryButton } from '../../components/buttonStyles'
import { Icon } from '../../components/Icon'
import { Overline } from '../../components/Overline'
import { MAX_CATEGORY_NAME_LENGTH, validateCategoryName } from '../../lib/categories/categoryRules'
import {
  addCategory,
  countExpensesInCategory,
  deleteCategory,
  listCategories,
  updateCategory,
} from '../../lib/db/categoryRepository'
import {
  CATEGORY_COLOR_CHOICES,
  CATEGORY_ICON_CHOICES,
  FALLBACK_CATEGORY_ID,
  FALLBACK_INCOME_CATEGORY_ID,
} from '../../lib/db/defaultCategories'
import { getTransactionType, type Category, type TransactionType } from '../../lib/db/types'
import { categoryTint } from '../expense/categoryTint'

interface CategoryEditorSheetProps {
  open: boolean
  onClose: () => void
  /** Không truyền = tạo danh mục mới. */
  category?: Category
  /** Loại danh mục khi tạo mới (mặc định 'expense'). */
  type?: TransactionType
  onSaved?: (category: Category) => void
}

export function CategoryEditorSheet({ open, onClose, category, type = 'expense', onSaved }: CategoryEditorSheetProps) {
  const effectiveType = category ? getTransactionType(category) : type
  return (
    <BottomSheet open={open} onClose={onClose} title={category ? 'Sửa danh mục' : 'Thêm danh mục'}>
      {/* key để mỗi lần mở là một form mới, không giữ lại chữ đã gõ của lần trước. */}
      {open && (
        <CategoryForm
          key={`${category?.id ?? 'new'}-${effectiveType}`}
          category={category}
          type={effectiveType}
          onClose={onClose}
          onSaved={onSaved}
        />
      )}
    </BottomSheet>
  )
}

function CategoryForm({
  category,
  type = 'expense',
  onClose,
  onSaved,
}: Omit<CategoryEditorSheetProps, 'open'>) {
  const categories = useLiveQuery(() => listCategories(type), [type])
  const [name, setName] = useState(category?.name ?? '')
  const [icon, setIcon] = useState(category?.icon ?? (type === 'income' ? '💼' : CATEGORY_ICON_CHOICES[0]))
  const [color, setColor] = useState(category?.color ?? CATEGORY_COLOR_CHOICES[0])
  const [error, setError] = useState<string>()
  const [deleteImpact, setDeleteImpact] = useState<number>()

  const isFallback = category?.id === FALLBACK_CATEGORY_ID || category?.id === FALLBACK_INCOME_CATEGORY_ID
  const canDelete = category !== undefined && !isFallback
  const preview: Category = { id: 'preview', type, name, icon, color, order: 0 }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    // Sự kiện React vẫn nổi qua portal: không chặn thì form nhập chi tiêu bên ngoài cũng bị submit.
    event.stopPropagation()
    const validationError = validateCategoryName(name, categories ?? [], category?.id, type)
    if (validationError) {
      setError(validationError)
      return
    }
    if (category) {
      const input = { name, icon, color }
      await updateCategory(category.id, input)
      onSaved?.({ ...category, ...input })
    } else {
      onSaved?.(await addCategory({ name, icon, color, type }))
    }
    onClose()
  }

  // Bấm lần đầu: đếm số khoản chi bị ảnh hưởng và hỏi lại; bấm lần hai mới xoá.
  async function handleDelete() {
    if (!category) return
    if (deleteImpact === undefined) {
      setDeleteImpact(await countExpensesInCategory(category.id))
      return
    }
    await deleteCategory(category.id)
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center gap-3">
        <span
          className="flex size-14 shrink-0 items-center justify-center rounded-full text-[28px]"
          style={{ backgroundColor: categoryTint(preview) }}
        >
          {icon}
        </span>
        <label className="min-w-0 flex-1 space-y-1.5">
          <Overline>Tên danh mục</Overline>
          <input
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              setError(undefined)
            }}
            maxLength={MAX_CATEGORY_NAME_LENGTH}
            placeholder={type === 'income' ? 'Ví dụ: Tiền thưởng' : 'Ví dụ: Cà phê'}
            className="w-full rounded-control border border-slate-200 bg-white px-4 py-3 text-base outline-none placeholder:text-slate-400 focus:border-brand-600"
          />
        </label>
      </div>

      {error && <Alert tone="error">{error}</Alert>}

      <fieldset className="space-y-2">
        <legend className="contents">
          <Overline>Biểu tượng</Overline>
        </legend>
        <div className="grid grid-cols-6 gap-1.5">
          {CATEGORY_ICON_CHOICES.map((choice) => (
            <button
              key={choice}
              type="button"
              onClick={() => setIcon(choice)}
              aria-pressed={choice === icon}
              aria-label={`Biểu tượng ${choice}`}
              className={`flex h-11 items-center justify-center rounded-control text-2xl ${
                choice === icon ? 'border-[1.5px] border-brand-600 bg-brand-50' : 'border border-slate-200 bg-white'
              }`}
            >
              {choice}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="contents">
          <Overline>Màu</Overline>
        </legend>
        <div className="flex flex-wrap gap-2">
          {CATEGORY_COLOR_CHOICES.map((choice, index) => (
            <button
              key={choice}
              type="button"
              onClick={() => setColor(choice)}
              aria-pressed={choice === color}
              aria-label={`Màu số ${index + 1}`}
              className={`flex size-11 items-center justify-center rounded-full border-2 ${
                choice === color ? 'border-slate-900' : 'border-transparent'
              }`}
            >
              <span className="flex size-8 items-center justify-center rounded-full text-white" style={{ backgroundColor: choice }}>
                {choice === color && <Icon name="check" className="size-4" />}
              </span>
            </button>
          ))}
        </div>
      </fieldset>

      {deleteImpact === undefined ? (
        <div className="space-y-1 pt-1">
          <button type="submit" className={primaryButton}>
            <Icon name="check" />
            {category ? 'Lưu thay đổi' : 'Thêm danh mục'}
          </button>
          {canDelete && (
            <button type="button" className={dangerTextButton} onClick={handleDelete}>
              <Icon name="trash-2" />
              Xoá danh mục
            </button>
          )}
        </div>
      ) : (
        // Đang xác nhận xoá: thay hẳn phần nút để cảnh báo và nút xoá nằm cạnh nhau, không phải cuộn tìm.
        <div className="space-y-2 pt-1">
          <Alert>
            {deleteImpact > 0
              ? `${deleteImpact} giao dịch của danh mục này sẽ chuyển sang “${type === 'income' ? 'Thu khác' : 'Khác'}”.`
              : 'Danh mục chưa có giao dịch nào.'}
          </Alert>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className={secondaryButton} onClick={() => setDeleteImpact(undefined)}>
              Không xoá
            </button>
            <button type="button" className={`${secondaryButton} border-red-200 text-red-600`} onClick={handleDelete}>
              <Icon name="trash-2" />
              Xoá
            </button>
          </div>
        </div>
      )}
    </form>
  )
}
