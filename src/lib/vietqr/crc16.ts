/**
 * CRC-16/CCITT-FALSE (đa thức 0x1021, giá trị đầu 0xFFFF) — thuật toán kiểm tra
 * mà chuẩn EMVCo quy định cho trường 63 của mã QR.
 * Kết quả là 4 ký tự hex viết hoa, ví dụ "A1B2".
 */
const POLYNOMIAL = 0x1021
const INITIAL_VALUE = 0xffff

export function crc16CcittFalse(text: string): string {
  let crc = INITIAL_VALUE

  for (const byte of new TextEncoder().encode(text)) {
    crc ^= byte << 8
    for (let bit = 0; bit < 8; bit++) {
      crc = crc & 0x8000 ? (crc << 1) ^ POLYNOMIAL : crc << 1
      crc &= 0xffff
    }
  }

  return crc.toString(16).toUpperCase().padStart(4, '0')
}
