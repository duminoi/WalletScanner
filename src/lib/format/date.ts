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

export function dayKey(timestamp: number): string {
  const date = new Date(timestamp)
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

function isSameDay(a: Date, b: Date): boolean {
  return dayKey(a.getTime()) === dayKey(b.getTime())
}
