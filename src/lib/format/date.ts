export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

export function addMonths(date: Date, months: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + months, 1)
}

/** "Tháng 12/2026" */
export function formatMonth(date: Date): string {
  return `Tháng ${date.getMonth() + 1}/${date.getFullYear()}`
}

/** "Hôm nay", "Hôm qua" hoặc "Thứ Hai, 14/12". */
export function formatDayHeading(timestamp: number): string {
  const date = new Date(timestamp)
  const today = new Date()
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1)

  if (isSameDay(date, today)) return 'Hôm nay'
  if (isSameDay(date, yesterday)) return 'Hôm qua'
  return formatWeekdayDate(timestamp)
}

/** "Thứ Hai, 14/12" — chữ cái đầu viết hoa để dùng làm tiêu đề. */
export function formatWeekdayDate(timestamp: number): string {
  const text = new Date(timestamp).toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: 'numeric',
    month: 'numeric',
  })
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
}

/** "Thứ Ba, 15/12/2026 · 14:20" — hiển thị ngày giờ đầy đủ trên màn Chi tiết. */
export function formatFullDateTime(timestamp: number): string {
  const dateText = new Date(timestamp).toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
  const capitalized = dateText.charAt(0).toUpperCase() + dateText.slice(1)
  return `${capitalized} · ${formatTime(timestamp)}`
}

const pad2 = (value: number) => String(value).padStart(2, '0')

/** Chuỗi YYYY-MM-DDTHH:mm theo múi giờ địa phương cho `<input type="datetime-local">`. */
export function toDateTimeLocalValue(timestamp: number): string {
  const date = new Date(timestamp)
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}T${pad2(date.getHours())}:${pad2(date.getMinutes())}`
}

/** Đọc chuỗi YYYY-MM-DDTHH:mm từ `<input type="datetime-local">`; trả về `fallback` nếu không hợp lệ. */
export function fromDateTimeLocalValue(value: string, fallback: number): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value.trim())
  if (!match) return fallback
  const [, year, month, day, hour, minute] = match.map(Number)
  const date = new Date(year, month - 1, day, hour, minute)
  // Kiểm tra ngày không bị tràn (ví dụ 31/02 bị JS tự đẩy sang tháng 3).
  if (
    Number.isNaN(date.getTime()) ||
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return fallback
  }
  return date.getTime()
}

export function dayKey(timestamp: number): string {
  const date = new Date(timestamp)
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

function isSameDay(a: Date, b: Date): boolean {
  return dayKey(a.getTime()) === dayKey(b.getTime())
}
