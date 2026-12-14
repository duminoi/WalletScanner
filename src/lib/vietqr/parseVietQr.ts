import { crc16CcittFalse } from './crc16'
import {
  AdditionalDataField,
  BeneficiaryField,
  EmvField,
  MerchantAccountField,
  NAPAS_GUID,
} from './emvFields'
import { findField, parseTlv, TlvParseError } from './tlv'

export interface VietQrPayment {
  bankBin: string
  accountNo: string
  /** Không có nghĩa là mã tĩnh: người chuyển tự nhập số tiền. */
  amount?: number
  transferContent?: string
  accountName?: string
  /** Chuỗi gốc đọc từ mã, giữ lại để dựng mã mới có số tiền (xem buildPaymentQr). */
  raw: string
}

export type ParseVietQrResult =
  | { ok: true; payment: VietQrPayment }
  | { ok: false; reason: ParseFailureReason }

export type ParseFailureReason =
  /** Không phải chuẩn EMVCo, ví dụ link web, mã MoMo dạng cũ, chữ thường. */
  | 'not_emv'
  /** Là mã EMVCo nhưng không phải chuyển khoản NAPAS, ví dụ mã thẻ quốc tế, mã ví. */
  | 'not_vietqr_transfer'
  /** Mã bị đọc sai hoặc bị sửa: CRC không khớp. */
  | 'checksum_mismatch'

/** Trường CRC luôn nằm cuối: "63" + "04" + 4 ký tự hex. */
const CRC_FIELD_LENGTH = 8

export function parseVietQr(rawText: string): ParseVietQrResult {
  const raw = rawText.trim()

  let fields
  try {
    fields = parseTlv(raw)
  } catch (error) {
    if (error instanceof TlvParseError) return { ok: false, reason: 'not_emv' }
    throw error
  }

  const crc = findField(fields, EmvField.crc)
  if (findField(fields, EmvField.payloadFormat) !== '01' || !crc) {
    return { ok: false, reason: 'not_emv' }
  }

  // CRC tính trên toàn bộ chuỗi tính tới hết "6304" (gồm cả ID và độ dài của trường CRC).
  const signedPart = raw.slice(0, raw.length - 4)
  if (raw.length < CRC_FIELD_LENGTH || crc16CcittFalse(signedPart) !== crc.toUpperCase()) {
    return { ok: false, reason: 'checksum_mismatch' }
  }

  const merchantAccount = findField(fields, EmvField.vietQrMerchantAccount)
  if (!merchantAccount) return { ok: false, reason: 'not_vietqr_transfer' }

  const merchantFields = parseTlv(merchantAccount)
  if (findField(merchantFields, MerchantAccountField.guid) !== NAPAS_GUID) {
    return { ok: false, reason: 'not_vietqr_transfer' }
  }

  const beneficiary = findField(merchantFields, MerchantAccountField.beneficiary)
  if (!beneficiary) return { ok: false, reason: 'not_vietqr_transfer' }

  const beneficiaryFields = parseTlv(beneficiary)
  const bankBin = findField(beneficiaryFields, BeneficiaryField.bankBin)
  const accountNo = findField(beneficiaryFields, BeneficiaryField.accountNo)
  if (!bankBin || !accountNo) return { ok: false, reason: 'not_vietqr_transfer' }

  return {
    ok: true,
    payment: {
      bankBin,
      accountNo,
      amount: parseAmount(findField(fields, EmvField.amount)),
      transferContent: readTransferContent(findField(fields, EmvField.additionalData)),
      accountName: findField(fields, EmvField.merchantName)?.trim() || undefined,
      raw,
    },
  }
}

function parseAmount(amountText: string | undefined): number | undefined {
  if (!amountText) return undefined
  const amount = Number(amountText)
  // VND không có phần lẻ; mã ghi "0" coi như không có số tiền.
  return Number.isFinite(amount) && amount > 0 ? Math.round(amount) : undefined
}

function readTransferContent(additionalData: string | undefined): string | undefined {
  if (!additionalData) return undefined
  try {
    return findField(parseTlv(additionalData), AdditionalDataField.purpose)?.trim() || undefined
  } catch {
    // Trường 62 hỏng không làm hỏng cả mã: vẫn chuyển được, chỉ mất nội dung gợi ý.
    return undefined
  }
}
