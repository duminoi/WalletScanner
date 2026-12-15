import type { BankApp } from './bankDirectory'

/**
 * Deeplink chung của VietQR (dịch vụ miễn phí do Casso vận hành): một link mở được
 * nhiều app ngân hàng. Đặc tả: https://www.vietqr.io/danh-sach-api/deeplink-app-ngan-hang/
 *
 * Lưu ý từ điều khoản dịch vụ: tối đa khoảng 5–10 lượt tự điền mỗi phút cho mỗi IP;
 * quá giới hạn thì app ngân hàng vẫn mở nhưng không điền sẵn. Dùng cá nhân không chạm tới mức này.
 */
const VIETQR_DEEPLINK_BASE = 'https://dl.vietqr.io/pay'

export interface TransferDetails {
  accountNo: string
  /** Mã ngân hàng người nhận, ví dụ "TCB"; deeplink yêu cầu viết thường. */
  bankCode: string
  amount: number
  transferContent: string
  accountName?: string
}

/**
 * Link chỉ mở app ngân hàng (không điền thông tin). Ưu tiên URL scheme riêng của app:
 * thử thực tế trên iPhone, link dl.vietqr.io mở từ PWA chỉ hiện trang web trung gian
 * chứ không tự nhảy sang app.
 */
export function buildOpenAppLink(app: BankApp): string {
  return app.iosScheme ?? `${VIETQR_DEEPLINK_BASE}?app=${encodeURIComponent(app.appId)}`
}

/**
 * Chỉ dùng với app có `autofill = true`; app khác sẽ bỏ qua các tham số này.
 * Đặc tả yêu cầu: khoảng trắng thành "+", giữ nguyên "@" trong `ba` và không mã hoá `url`.
 */
export function buildAutofillLink(app: BankApp, details: TransferDetails, returnUrl: string): string {
  const params = [
    `app=${encodeQueryValue(app.appId)}`,
    `am=${details.amount}`,
    `tn=${encodeQueryValue(details.transferContent)}`,
    `ba=${encodeQueryValue(details.accountNo)}@${encodeQueryValue(details.bankCode.toLowerCase())}`,
  ]
  if (details.accountName) params.push(`bn=${encodeQueryValue(details.accountName)}`)
  params.push(`url=${returnUrl}`)

  return `${VIETQR_DEEPLINK_BASE}?${params.join('&')}`
}

function encodeQueryValue(value: string): string {
  return encodeURIComponent(value).replace(/%20/g, '+')
}
