import banksData from '../../data/banks.json'
import bankAppsData from '../../data/bankApps.json'
import { matchesSearch } from '../format/searchText'

/**
 * Hai file JSON trong src/data là bản chụp từ API công khai của VietQR
 * (api.vietqr.io/v2/banks và /v2/ios-app-deeplinks), để app chạy được khi offline.
 * Khi ngân hàng thêm/bớt hỗ trợ deeplink, tải lại API và cập nhật các file này.
 */
export interface Bank {
  bin: string
  /** Mã viết tắt, ví dụ "TCB". Dạng viết thường dùng trong tham số `ba` của deeplink. */
  code: string
  shortName: string
  name: string
  logo: string
}

export interface BankApp {
  /** Mã app theo VietQR, ví dụ "tcb", "mb", "icb". */
  appId: string
  appName: string
  bankBin: string | null
  /** true = deeplink điền sẵn số TK, số tiền, nội dung; false = chỉ mở được app. */
  autofill: boolean
  /**
   * URL scheme riêng của app trên iOS, ví dụ "tcb://". Lấy từ trường `fallback` của trang
   * dl.vietqr.io/pay?app=<appId>. Gọi thẳng scheme thì iOS mở app ngay, còn đi qua
   * dl.vietqr.io thì PWA chỉ mở trang web trung gian.
   */
  iosScheme: string | null
}

export const banks: Bank[] = banksData
export const bankApps: BankApp[] = bankAppsData

const bankByBin = new Map(banks.map((bank) => [bank.bin, bank]))

export function findBankByBin(bin: string): Bank | undefined {
  return bankByBin.get(bin)
}

export function findBankApp(appId: string): BankApp | undefined {
  return bankApps.find((app) => app.appId === appId)
}

export const DEFAULT_BANK_APP_ID = 'tcb'

/** Mã viết tắt hiện thay logo, ví dụ "TCB"; app không gắn được ngân hàng thì dùng mã app. */
export function bankAppMonogram(app: BankApp): string {
  return (app.bankBin && findBankByBin(app.bankBin)?.code) || app.appId.toUpperCase()
}

/** Tìm app theo tên app, tên ngân hàng (cả tên đầy đủ), mã viết tắt; không phân biệt dấu. */
export function searchBankApps(query: string, apps: BankApp[] = bankApps): BankApp[] {
  return apps.filter((app) => {
    const bank = app.bankBin ? findBankByBin(app.bankBin) : undefined
    return matchesSearch(query, [app.appName, app.appId, bank?.shortName, bank?.name, bank?.code])
  })
}

/** Xếp A–Z theo tên app, kiểu tiếng Việt. */
export function sortBankAppsByName(apps: BankApp[]): BankApp[] {
  return [...apps].sort((a, b) => a.appName.localeCompare(b.appName, 'vi'))
}
