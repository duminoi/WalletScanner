import type { Category } from '../../lib/db/types'

/** Nền icon danh mục: màu danh mục với độ đậm ~13% (hậu tố alpha "21" của mã hex). */
export function categoryTint(category: Category | undefined): string {
  return `${category?.color ?? '#64748b'}21`
}
