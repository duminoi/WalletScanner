import { describe, expect, it } from 'vitest'
import { buildAutofillLink, buildOpenAppLink } from './bankDeeplink'
import { findBankApp } from './bankDirectory'

describe('bankDeeplink', () => {
  it('Techcombank chỉ mở app, không hỗ trợ điền sẵn (theo dữ liệu VietQR)', () => {
    const techcombank = findBankApp('tcb')!
    expect(techcombank.autofill).toBe(false)
    expect(buildOpenAppLink(techcombank)).toBe('https://dl.vietqr.io/pay?app=tcb')
  })

  it('dựng link điền sẵn đúng đặc tả: "+" cho khoảng trắng, giữ "@" và url trả về', () => {
    const mbBank = findBankApp('mb')!

    const link = buildAutofillLink(
      mbBank,
      { accountNo: '0123456789', bankCode: 'TCB', amount: 45000, transferContent: 'Com trua' },
      'https://wallet.example.app',
    )

    expect(link).toBe(
      'https://dl.vietqr.io/pay?app=mb&am=45000&tn=Com+trua&ba=0123456789@tcb&url=https://wallet.example.app',
    )
  })
})
