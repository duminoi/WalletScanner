import { crc16CcittFalse } from './crc16'
import {
  AdditionalDataField,
  BeneficiaryField,
  EmvField,
  InitiationMethod,
  MerchantAccountField,
  NAPAS_GUID,
  VND_CURRENCY_CODE,
} from './emvFields'
import { formatField, parseTlv, serializeTlv, type TlvField } from './tlv'

/**
 * Nhiều app ngân hàng (Techcombank, Vietcombank…) không nhận số tiền qua deeplink.
 * Cách chắc chắn để app ngân hàng hiện đúng số tiền là cho nó quét một mã VietQR
 * đã có sẵn số tiền. Hàm này nhận mã gốc người dùng vừa quét và trả về mã mới
 * có số tiền + nội dung chuyển khoản, giữ nguyên mọi trường khác của người nhận.
 */
export function buildPaymentQrFromRaw(
  raw: string,
  amount: number,
  transferContent?: string,
): string {
  const fieldsWithoutCrc = parseTlv(raw).filter((field) => field.id !== EmvField.crc)

  let updated = upsertField(fieldsWithoutCrc, EmvField.initiationMethod, InitiationMethod.dynamic)
  updated = upsertField(updated, EmvField.amount, formatAmount(amount))
  if (transferContent) {
    updated = upsertField(updated, EmvField.additionalData, withPurpose(updated, transferContent))
  }

  return appendCrc(serializeTlv(sortById(updated)))
}

/** Dựng mã VietQR từ đầu, dùng khi người dùng nhập tay số tài khoản thay vì quét. */
export function buildPaymentQr(input: {
  bankBin: string
  accountNo: string
  amount: number
  transferContent?: string
}): string {
  const beneficiary =
    formatField(BeneficiaryField.bankBin, input.bankBin) +
    formatField(BeneficiaryField.accountNo, input.accountNo)
  const merchantAccount =
    formatField(MerchantAccountField.guid, NAPAS_GUID) +
    formatField(MerchantAccountField.beneficiary, beneficiary) +
    // QRIBFTTA = chuyển nhanh 24/7 tới số tài khoản (QRIBFTTC là tới số thẻ).
    formatField(MerchantAccountField.serviceCode, 'QRIBFTTA')

  const fields: TlvField[] = [
    { id: EmvField.payloadFormat, value: '01' },
    { id: EmvField.initiationMethod, value: InitiationMethod.dynamic },
    { id: EmvField.vietQrMerchantAccount, value: merchantAccount },
    { id: EmvField.currency, value: VND_CURRENCY_CODE },
    { id: EmvField.amount, value: formatAmount(input.amount) },
    { id: EmvField.country, value: 'VN' },
  ]
  if (input.transferContent) {
    fields.push({
      id: EmvField.additionalData,
      value: formatField(AdditionalDataField.purpose, input.transferContent),
    })
  }

  return appendCrc(serializeTlv(fields))
}

function formatAmount(amount: number): string {
  if (!Number.isInteger(amount) || amount <= 0) {
    throw new RangeError('Số tiền phải là số nguyên dương (VND không có phần lẻ).')
  }
  return String(amount)
}

function withPurpose(fields: TlvField[], transferContent: string): string {
  const current = fields.find((field) => field.id === EmvField.additionalData)?.value
  const subFields = current ? parseTlv(current) : []
  return serializeTlv(
    sortById(upsertField(subFields, AdditionalDataField.purpose, transferContent)),
  )
}

function upsertField(fields: TlvField[], id: string, value: string): TlvField[] {
  const exists = fields.some((field) => field.id === id)
  return exists
    ? fields.map((field) => (field.id === id ? { id, value } : field))
    : [...fields, { id, value }]
}

/** Chuẩn EMVCo yêu cầu các trường xếp tăng dần theo ID; một số app ngân hàng kiểm tra điều này. */
function sortById(fields: TlvField[]): TlvField[] {
  return [...fields].sort((a, b) => a.id.localeCompare(b.id))
}

function appendCrc(payloadWithoutCrc: string): string {
  const signedPart = payloadWithoutCrc + EmvField.crc + '04'
  return signedPart + crc16CcittFalse(signedPart)
}
