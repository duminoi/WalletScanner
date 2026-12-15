import { describe, expect, it } from 'vitest'
import { bankShortName, resolvePaymentSource } from './paymentSource'
import { findBankApp } from './bankDirectory'

describe('resolvePaymentSource', () => {
  it('trả về thông tin app ngân hàng khi có sourceBankAppId hợp lệ', () => {
    const source = resolvePaymentSource({ sourceBankAppId: 'tcb' })
    expect(source.kind).toBe('bank')
    expect(source.shortLabel).toBe('Techcombank')
    expect(source.label).toContain('Techcombank')
  })

  it('giữ nhãn chung "Chuyển khoản" cho giao dịch chuyển khoản cũ chưa có sourceBankAppId', () => {
    const source = resolvePaymentSource({
      payee: { bankBin: '970407', accountNo: '19036789012345' },
    })
    expect(source).toEqual({
      kind: 'legacy-transfer',
      label: 'Chuyển khoản',
      shortLabel: 'Chuyển khoản',
    })
  })

  it('trả về Tiền mặt khi không có sourceBankAppId và không có payee', () => {
    expect(resolvePaymentSource({})).toEqual({
      kind: 'cash',
      label: 'Tiền mặt',
      shortLabel: 'Tiền mặt',
    })
  })

  it('lấy tên ngắn từ danh bạ ngân hàng', () => {
    const tcb = findBankApp('tcb')
    expect(tcb).toBeDefined()
    expect(bankShortName(tcb!)).toBe('Techcombank')
  })
})
