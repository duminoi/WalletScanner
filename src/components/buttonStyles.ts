/** Kiểu nút dùng chung, để mọi màn hình có nút trông giống nhau. */
const base =
  'inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-base font-semibold transition active:scale-[0.98] disabled:opacity-50'

export const primaryButton = `${base} bg-brand-700 text-white`
export const secondaryButton = `${base} border border-slate-300 bg-white text-slate-800`
export const dangerTextButton = `${base} text-red-600`
