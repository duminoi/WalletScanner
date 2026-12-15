import { describe, expect, it } from 'vitest'
import type { Expense } from '../db/types'
import { formatShortVnd } from '../format/money'
import { heatLevel, incomeOnly, netAmount, spentOnly, totalsByCategory, totalsByDay } from './monthReport'

function expense(overrides: Partial<Expense>): Expense {
  return {
    id: crypto.randomUUID(),
    amount: 10_000,
    categoryId: 'food',
    status: 'confirmed',
    createdAt: new Date(2026, 11, 10, 12).getTime(),
    ...overrides,
  }
}

describe('báo cáo tháng', () => {
  it('chỉ tính khoản đã chi, không cộng nhầm khoản Thu', () => {
    const expenses = [
      expense({}),
      expense({ type: 'income', amount: 15_000_000, categoryId: 'income-salary' }),
      expense({ status: 'pending' }),
      expense({ status: 'cancelled' }),
    ]
    expect(spentOnly(expenses)).toHaveLength(1)
    expect(incomeOnly(expenses)).toHaveLength(1)
    expect(netAmount(expenses)).toBe(14_990_000)
  })

  it('cộng theo danh mục, lớn nhất trước, kèm phần trăm', () => {
    const totals = totalsByCategory([
      expense({ categoryId: 'food', amount: 25_000 }),
      expense({ categoryId: 'bills', amount: 75_000 }),
    ])
    expect(totals).toEqual([
      { categoryId: 'bills', amount: 75_000, percent: 75 },
      { categoryId: 'food', amount: 25_000, percent: 25 },
    ])
  })

  it('cộng theo ngày', () => {
    const totals = totalsByDay([
      expense({ amount: 10_000 }),
      expense({ amount: 5_000 }),
      expense({ createdAt: new Date(2026, 11, 11).getTime() }),
    ])
    expect([...totals.values()]).toEqual([15_000, 10_000])
  })

  it('chia mức màu theo ngày chi nhiều nhất', () => {
    expect(heatLevel(0, 100)).toBe(0)
    expect(heatLevel(1, 100)).toBe(1)
    expect(heatLevel(25, 100)).toBe(2)
    expect(heatLevel(50, 100)).toBe(3)
    expect(heatLevel(100, 100)).toBe(4)
  })
})

describe('formatShortVnd', () => {
  it('rút gọn số tiền cho ô lịch', () => {
    expect(formatShortVnd(500)).toBe('500')
    expect(formatShortVnd(10_000)).toBe('10k')
    expect(formatShortVnd(1_250_000)).toBe('1,3tr')
    expect(formatShortVnd(2_000_000)).toBe('2tr')
  })
})
