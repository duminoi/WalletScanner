import { describe, expect, it } from 'vitest'
import { applyKeypadKey, MAX_AMOUNT_DIGITS, QUICK_AMOUNTS, suggestAmounts } from './amountKeypad'

describe('applyKeypadKey', () => {
  it('ghép chữ số theo thứ tự bấm', () => {
    expect(applyKeypadKey(undefined, '4')).toBe(4)
    expect(applyKeypadKey(4, '5')).toBe(45)
  })

  it('phím 000 thêm ba số 0', () => {
    expect(applyKeypadKey(45, '000')).toBe(45_000)
  })

  it('bỏ qua 0 và 000 khi ô còn trống', () => {
    expect(applyKeypadKey(undefined, '0')).toBeUndefined()
    expect(applyKeypadKey(undefined, '000')).toBeUndefined()
  })

  it('xoá lùi từng chữ số, xoá hết thì ô trống', () => {
    expect(applyKeypadKey(450, 'backspace')).toBe(45)
    expect(applyKeypadKey(4, 'backspace')).toBeUndefined()
    expect(applyKeypadKey(undefined, 'backspace')).toBeUndefined()
  })

  it('không cho vượt quá số chữ số tối đa', () => {
    const largest = Number('9'.repeat(MAX_AMOUNT_DIGITS))
    expect(applyKeypadKey(largest, '1')).toBe(largest)
    expect(applyKeypadKey(Number('9'.repeat(MAX_AMOUNT_DIGITS - 1)), '000')).toBe(
      Number('9'.repeat(MAX_AMOUNT_DIGITS - 1)),
    )
  })
})

describe('suggestAmounts', () => {
  it('chưa nhập gì thì gợi ý các mức chi hay gặp', () => {
    expect(suggestAmounts(undefined)).toEqual(QUICK_AMOUNTS)
  })

  it('gõ số ngắn thì gợi ý hàng nghìn, chục nghìn, trăm nghìn, triệu', () => {
    expect(suggestAmounts(5)).toEqual([5_000, 50_000, 500_000, 5_000_000])
    expect(suggestAmounts(25)).toEqual([25_000, 250_000, 2_500_000, 25_000_000])
  })

  it('đã gõ số dài thì không gợi ý nữa', () => {
    expect(suggestAmounts(45_000)).toEqual([])
  })
})
