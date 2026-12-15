import { DEFAULT_BANK_APP_ID } from '../banks/bankDirectory'
import { normalizeSelection, type BankAppSelection } from '../banks/enabledBankApps'
import { db } from './db'
import type { AppSettings } from './types'

const DEFAULT_SETTINGS: AppSettings = {
  bankAppId: DEFAULT_BANK_APP_ID,
  enabledBankAppIds: [DEFAULT_BANK_APP_ID],
}

export async function getSettings(): Promise<AppSettings> {
  const rows = await db.settings.toArray()
  const stored = { ...DEFAULT_SETTINGS, ...Object.fromEntries(rows.map((row) => [row.key, row.value])) }
  // Cài đặt lưu từ bản cũ chỉ có app mặc định: chuẩn hoá để app đó luôn nằm trong danh sách bật.
  const selection = normalizeSelection({
    defaultAppId: stored.bankAppId,
    enabledAppIds: stored.enabledBankAppIds,
  })
  return { ...stored, bankAppId: selection.defaultAppId, enabledBankAppIds: selection.enabledAppIds }
}

export async function updateSetting<K extends keyof AppSettings>(
  key: K,
  value: AppSettings[K],
): Promise<void> {
  await db.settings.put({ key, value })
}

/** Ghi cùng lúc app mặc định và danh sách bật để hai giá trị không bao giờ lệch nhau. */
export async function saveBankAppSelection(selection: BankAppSelection): Promise<void> {
  await db.settings.bulkPut([
    { key: 'bankAppId', value: selection.defaultAppId },
    { key: 'enabledBankAppIds', value: selection.enabledAppIds },
  ])
}
