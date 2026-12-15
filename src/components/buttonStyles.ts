/** Kiểu nút dùng chung, để mọi màn hình có nút trông giống nhau. Cao 52px cho dễ bấm bằng ngón cái. */
const base =
  'inline-flex h-13 w-full items-center justify-center gap-2 rounded-control px-5 text-[17px] whitespace-nowrap font-semibold transition active:scale-[0.98] disabled:opacity-45'

export const primaryButton = `${base} bg-brand-700 text-white`
export const secondaryButton = `${base} border border-slate-300 bg-white text-slate-900`
export const dangerTextButton = `${base} text-red-600`

/** Nút phụ thấp hơn (44px), dùng cho các thao tác nhỏ như copy, xuất/nhập file. */
export const compactSecondaryButton =
  'inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-control border border-slate-300 bg-white px-3 text-[15px] font-semibold text-slate-900 transition active:scale-[0.98] disabled:opacity-45'

/** Card trắng trên nền giấy: viền mảnh thay cho đổ bóng. */
export const card = 'rounded-card border border-slate-200 bg-white'
