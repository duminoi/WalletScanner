import { describe, expect, it } from 'vitest'
import { buildPaymentQr, buildPaymentQrFromRaw } from './buildPaymentQr'
import { crc16CcittFalse } from './crc16'
import { parseVietQr } from './parseVietQr'
import { normalizeTransferContent } from './transferContent'

const TECHCOMBANK_BIN = '970407'

/** Mã tĩnh (không số tiền) giống mã in trên bảng QR ở quầy hàng. */
function staticQr(bankBin: string, accountNo: string): string {
  const beneficiary = `0006${bankBin}01${String(accountNo.length).padStart(2, '0')}${accountNo}`
  const merchant = `0010A00000072701${beneficiary.length}${beneficiary}0208QRIBFTTA`
  const body = `000201010211${'38' + merchant.length + merchant}5303704` + '5802VN' + '6304'
  return body + crc16CcittFalse(body)
}

describe('crc16CcittFalse', () => {
  it('khớp giá trị kiểm tra chuẩn của CRC-16/CCITT-FALSE', () => {
    expect(crc16CcittFalse('123456789')).toBe('29B1')
  })
})

describe('parseVietQr', () => {
  it('đọc được ngân hàng và số tài khoản từ mã tĩnh', () => {
    const result = parseVietQr(staticQr(TECHCOMBANK_BIN, '19036789012345'))

    expect(result).toMatchObject({
      ok: true,
      payment: { bankBin: TECHCOMBANK_BIN, accountNo: '19036789012345', amount: undefined },
    })
  })

  it('đọc được số tiền và nội dung từ mã động', () => {
    const qr = buildPaymentQr({
      bankBin: TECHCOMBANK_BIN,
      accountNo: '123456789',
      amount: 150000,
      transferContent: 'Tra tien com',
    })

    const result = parseVietQr(qr)

    expect(result).toMatchObject({
      ok: true,
      payment: { amount: 150000, transferContent: 'Tra tien com' },
    })
  })

  it('báo lỗi khi mã bị sửa làm sai CRC', () => {
    const tampered = staticQr(TECHCOMBANK_BIN, '123456789').replace('123456789', '123456780')
    expect(parseVietQr(tampered)).toEqual({ ok: false, reason: 'checksum_mismatch' })
  })

  it('báo không phải EMV với link web thông thường', () => {
    expect(parseVietQr('https://example.com')).toEqual({ ok: false, reason: 'not_emv' })
  })
})

describe('buildPaymentQrFromRaw', () => {
  it('gắn số tiền vào mã tĩnh và chuyển sang mã động, giữ nguyên người nhận', () => {
    const original = staticQr(TECHCOMBANK_BIN, '19036789012345')

    const withAmount = buildPaymentQrFromRaw(original, 45000, 'An trua')
    const result = parseVietQr(withAmount)

    expect(withAmount).toContain('010212')
    expect(result).toMatchObject({
      ok: true,
      payment: {
        bankBin: TECHCOMBANK_BIN,
        accountNo: '19036789012345',
        amount: 45000,
        transferContent: 'An trua',
      },
    })
  })

  it('thay số tiền cũ khi mã gốc đã có số tiền', () => {
    const original = buildPaymentQr({ bankBin: TECHCOMBANK_BIN, accountNo: '1', amount: 1000 })
    const result = parseVietQr(buildPaymentQrFromRaw(original, 2000))
    expect(result.ok && result.payment.amount).toBe(2000)
  })

  it('từ chối số tiền không phải số nguyên dương', () => {
    expect(() => buildPaymentQrFromRaw(staticQr(TECHCOMBANK_BIN, '1'), 0)).toThrow(RangeError)
  })
})

describe('normalizeTransferContent', () => {
  it('bỏ dấu tiếng Việt và ký tự đặc biệt', () => {
    expect(normalizeTransferContent('Đi chợ: rau, thịt!')).toBe('Di cho rau thit')
  })
})
