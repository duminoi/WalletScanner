import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import type { Navigate } from '../../app/routes'
import { card, primaryButton } from '../../components/buttonStyles'
import { Icon } from '../../components/Icon'
import { ScreenHeader } from '../../components/ScreenHeader'
import { listCategories, moveCategory } from '../../lib/db/categoryRepository'
import type { Category } from '../../lib/db/types'
import { categoryTint } from '../expense/categoryTint'
import { CategoryEditorSheet } from './CategoryEditorSheet'

/** Sheet đang mở: sửa một danh mục, thêm mới, hoặc đóng. */
type EditorState = { mode: 'edit'; category: Category } | { mode: 'create' } | undefined

export function CategoriesScreen({ navigate }: { navigate: Navigate }) {
  const categories = useLiveQuery(listCategories, [])
  const [editor, setEditor] = useState<EditorState>()

  return (
    <div className="flex min-h-full flex-col">
      <ScreenHeader title="Danh mục chi tiêu" onBack={() => navigate({ name: 'settings' })} />

      <main className="flex-1 space-y-2 px-4 pt-1 pb-4">
        <p className="px-1 text-[13px] text-slate-500">
          Bấm vào danh mục để sửa tên, biểu tượng, màu. Dùng mũi tên để đổi thứ tự hiện ở màn nhập.
        </p>
        <ul className={`divide-y divide-slate-100 overflow-hidden ${card}`}>
          {categories?.map((category, index) => (
            <li key={category.id} className="flex items-center gap-1 pr-1.5">
              <button
                type="button"
                onClick={() => setEditor({ mode: 'edit', category })}
                className="flex min-w-0 flex-1 items-center gap-3 px-3.5 py-2.5 text-left active:bg-slate-50"
              >
                <span
                  className="flex size-10 shrink-0 items-center justify-center rounded-full text-xl"
                  style={{ backgroundColor: categoryTint(category) }}
                >
                  {category.icon}
                </span>
                <span className="truncate text-[15px] font-medium">{category.name}</span>
              </button>
              <button
                type="button"
                onClick={() => moveCategory(category.id, 'up')}
                disabled={index === 0}
                aria-label={`Đưa ${category.name} lên trên`}
                className="flex size-11 items-center justify-center rounded-full text-slate-500 disabled:opacity-30"
              >
                <Icon name="arrow-up" className="size-4.5" />
              </button>
              <button
                type="button"
                onClick={() => moveCategory(category.id, 'down')}
                disabled={index === categories.length - 1}
                aria-label={`Đưa ${category.name} xuống dưới`}
                className="flex size-11 items-center justify-center rounded-full text-slate-500 disabled:opacity-30"
              >
                <Icon name="arrow-down" className="size-4.5" />
              </button>
            </li>
          ))}
        </ul>
      </main>

      <div className="safe-bottom sticky bottom-0 bg-paper/95 px-4 pt-2 pb-4 backdrop-blur">
        <button type="button" className={primaryButton} onClick={() => setEditor({ mode: 'create' })}>
          <Icon name="plus" />
          Thêm danh mục
        </button>
      </div>

      <CategoryEditorSheet
        open={editor !== undefined}
        category={editor?.mode === 'edit' ? editor.category : undefined}
        onClose={() => setEditor(undefined)}
      />
    </div>
  )
}
