import { describe, expect, it } from 'vitest'
import { formatFullDateTime, fromDateTimeLocalValue, toDateTimeLocalValue } from './date'

describe('date helpers', () => {
  it('chuyển đổi khứ hồi giữa timestamp và datetime-local theo giờ địa phương', () => {
    const original = new Date(2026, 11, 15, 9, 5).getTime()
    const formatted = toDateTimeLocalValue(original)
    expect(formatted).toBe('2026-12-15T09:05')
    expect(fromDateTimeLocalValue(formatted, 0)).toBe(original)
  })

  it('trả về fallback khi chuỗi datetime-local rỗng hoặc ngày không tồn tại', () => {
    const fallback = 12345
    expect(fromDateTimeLocalValue('', fallback)).toBe(fallback)
    expect(fromDateTimeLocalValue('2026-02-31T10:00', fallback)).toBe(fallback)
    expect(fromDateTimeLocalValue('invalid', fallback)).toBe(fallback)
  })

  it('định dạng ngày giờ đầy đủ viết hoa chữ đầu và có giờ phút', () => {
    const ts = new Date(2026, 11, 15, 14, 20).getTime()
    const text = formatFullDateTime(ts)
    expect(text).toContain('15/12/2026')
    expect(text).toContain('14:20')
    expect(text[0]).toBe(text[0].toUpperCase())
  })
})
