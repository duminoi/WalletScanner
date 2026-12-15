import { describe, expect, it } from 'vitest'
import type { Category } from '../db/types'
import {
  MAX_CATEGORY_NAME_LENGTH,
  nextCategoryOrder,
  swapCategoryOrder,
  validateCategoryName,
} from './categoryRules'

function category(id: string, name: string, order: number): Category {
  return { id, name, order, icon: '📦', color: '#64748b' }
}

const categories = [category('food', 'Ăn uống', 1), category('coffee', 'Cà phê', 2), category('other', 'Khác', 99)]

describe('validateCategoryName', () => {
  it('chấp nhận tên mới hợp lệ', () => {
    expect(validateCategoryName('Thú cưng', categories)).toBeUndefined()
  })

  it('báo lỗi tên rỗng hoặc quá dài', () => {
    expect(validateCategoryName('   ', categories)).toBe('Hãy nhập tên danh mục.')
    expect(validateCategoryName('a'.repeat(MAX_CATEGORY_NAME_LENGTH + 1), categories)).toMatch(/tối đa/)
  })

  it('báo trùng tên kể cả khi khác dấu', () => {
    expect(validateCategoryName('ca phe', categories)).toBe('Đã có danh mục trùng tên.')
  })

  it('cho giữ nguyên tên khi sửa chính danh mục đó', () => {
    expect(validateCategoryName('Cà phê', categories, 'coffee')).toBeUndefined()
  })

  it('cho phép trùng tên giữa hai nhóm Chi tiêu và Thu nhập khác nhau', () => {
    const mixed: Category[] = [
      { id: 'other', type: 'expense', name: 'Quà tặng', icon: '🎁', color: '#f97316', order: 1 },
      { id: 'income-bonus', type: 'income', name: 'Thưởng', icon: '🎁', color: '#f59e0b', order: 1 },
    ]
    expect(validateCategoryName('Quà tặng', mixed, undefined, 'income')).toBeUndefined()
    expect(validateCategoryName('Thưởng', mixed, undefined, 'income')).toBe('Đã có danh mục trùng tên.')
  })
})

describe('nextCategoryOrder', () => {
  it('xếp sau danh mục cuối nhưng không tính "Khác"', () => {
    expect(nextCategoryOrder(categories, 'other')).toBe(3)
  })
})

describe('swapCategoryOrder', () => {
  it('đổi thứ tự với danh mục liền trên', () => {
    expect(swapCategoryOrder(categories, 'coffee', 'up')).toEqual([
      { id: 'coffee', order: 1 },
      { id: 'food', order: 2 },
    ])
  })

  it('không đổi khi đã ở đầu danh sách', () => {
    expect(swapCategoryOrder(categories, 'food', 'up')).toEqual([])
  })
})
