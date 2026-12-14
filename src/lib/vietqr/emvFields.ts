/** ID các trường EMVCo/VietQR mà app dùng tới. Tên theo tài liệu chuẩn NAPAS VietQR. */
export const EmvField = {
  payloadFormat: '00',
  initiationMethod: '01',
  vietQrMerchantAccount: '38',
  currency: '53',
  amount: '54',
  country: '58',
  merchantName: '59',
  additionalData: '62',
  crc: '63',
} as const

/** Trường con bên trong trường 38. */
export const MerchantAccountField = {
  guid: '00',
  beneficiary: '01',
  serviceCode: '02',
} as const

/** Trường con bên trong 38 → 01: thông tin người nhận. */
export const BeneficiaryField = {
  bankBin: '00',
  accountNo: '01',
} as const

/** Trường con bên trong trường 62. */
export const AdditionalDataField = {
  purpose: '08',
} as const

/** Mã định danh của NAPAS, có mặt trong mọi mã VietQR chuyển khoản liên ngân hàng. */
export const NAPAS_GUID = 'A000000727'

/** 11 = mã tĩnh (dùng nhiều lần, thường không có số tiền); 12 = mã động (dùng cho một giao dịch). */
export const InitiationMethod = {
  static: '11',
  dynamic: '12',
} as const

export const VND_CURRENCY_CODE = '704'
