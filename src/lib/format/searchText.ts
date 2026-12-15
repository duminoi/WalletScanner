/**
 * Chuẩn hoá chữ để tìm kiếm: viết thường, bỏ dấu tiếng Việt, gộp khoảng trắng.
 * Nhờ vậy gõ "vietin", "Viettin" hay "ngân hàng công thương" đều khớp tên có dấu.
 */
export function normalizeSearchText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

/** Đúng khi mọi từ trong câu tìm đều xuất hiện ở ít nhất một trong các trường. */
export function matchesSearch(query: string, fields: (string | null | undefined)[]): boolean {
  const words = normalizeSearchText(query).split(' ').filter(Boolean)
  if (words.length === 0) return true

  const haystack = normalizeSearchText(fields.filter(Boolean).join(' '))
  return words.every((word) => haystack.includes(word))
}
