import { describe, expect, it } from 'vitest'
import { matchesSearch, normalizeSearchText } from './searchText'

describe('normalizeSearchText', () => {
  it('bỏ dấu, đổi đ thành d và viết thường', () => {
    expect(normalizeSearchText('  Ngân hàng   Đầu tư ')).toBe('ngan hang dau tu')
  })
})

describe('matchesSearch', () => {
  const techcombank = ['Techcombank Mobile', 'Ngân hàng TMCP Kỹ thương Việt Nam', 'TCB']

  it('khớp không phân biệt dấu và hoa thường', () => {
    expect(matchesSearch('ky thuong', techcombank)).toBe(true)
    expect(matchesSearch('tcb', techcombank)).toBe(true)
  })

  it('mọi từ phải khớp', () => {
    expect(matchesSearch('techcom mobile', techcombank)).toBe(true)
    expect(matchesSearch('techcom vietin', techcombank)).toBe(false)
  })

  it('câu tìm rỗng thì khớp tất cả', () => {
    expect(matchesSearch('   ', techcombank)).toBe(true)
  })
})
