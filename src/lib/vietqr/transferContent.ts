/**
 * Nội dung chuyển khoản liên ngân hàng chỉ nên dùng chữ không dấu, số và khoảng trắng:
 * nhiều ngân hàng từ chối hoặc làm lỗi chữ có dấu. Giới hạn 50 ký tự để vừa trường 62
 * của mã QR và vừa ô nội dung của đa số app ngân hàng.
 */
export const MAX_TRANSFER_CONTENT_LENGTH = 50

export function normalizeTransferContent(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^a-zA-Z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_TRANSFER_CONTENT_LENGTH)
}
