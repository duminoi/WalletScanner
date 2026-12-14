/**
 * Mã QR chuẩn EMVCo (VietQR dùng chuẩn này) là chuỗi các trường nối liền nhau,
 * mỗi trường gồm: ID (2 chữ số) + độ dài (2 chữ số) + giá trị.
 * Ví dụ "5406150000" = trường 54, dài 06, giá trị "150000".
 */
export interface TlvField {
  id: string
  value: string
}

const ID_LENGTH = 2
const SIZE_LENGTH = 2

export class TlvParseError extends Error {}

export function parseTlv(payload: string): TlvField[] {
  const fields: TlvField[] = []
  let cursor = 0

  while (cursor < payload.length) {
    const id = payload.slice(cursor, cursor + ID_LENGTH)
    const sizeText = payload.slice(cursor + ID_LENGTH, cursor + ID_LENGTH + SIZE_LENGTH)
    const size = Number(sizeText)

    if (!/^\d{2}$/.test(id) || !/^\d{2}$/.test(sizeText)) {
      throw new TlvParseError(`Trường tại vị trí ${cursor} không đúng định dạng ID + độ dài.`)
    }

    const valueStart = cursor + ID_LENGTH + SIZE_LENGTH
    const valueEnd = valueStart + size
    if (valueEnd > payload.length) {
      throw new TlvParseError(`Trường ${id} khai báo dài ${size} ký tự nhưng chuỗi mã bị thiếu.`)
    }

    fields.push({ id, value: payload.slice(valueStart, valueEnd) })
    cursor = valueEnd
  }

  return fields
}

export function serializeTlv(fields: TlvField[]): string {
  return fields.map((field) => formatField(field.id, field.value)).join('')
}

export function formatField(id: string, value: string): string {
  if (value.length > 99) {
    throw new TlvParseError(`Giá trị trường ${id} dài quá 99 ký tự, chuẩn EMVCo không cho phép.`)
  }
  return id + String(value.length).padStart(SIZE_LENGTH, '0') + value
}

export function findField(fields: TlvField[], id: string): string | undefined {
  return fields.find((field) => field.id === id)?.value
}
