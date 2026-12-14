import { DEFAULT_BANK_APP_ID } from '../banks/bankDirectory'
import { db } from './db'
import type { AppSettings } from './types'

const DEFAULT_SETTINGS: AppSettings = {
  bankAppId: DEFAULT_BANK_APP_ID,
}

export async function getSettings(): Promise<AppSettings> {
  const rows = await db.settings.toArray()
  const stored = Object.fromEntries(rows.map((row) => [row.key, row.value]))
  return { ...DEFAULT_SETTINGS, ...stored }
}

export async function updateSetting<K extends keyof AppSettings>(
  key: K,
  value: AppSettings[K],
): Promise<void> {
  await db.settings.put({ key, value })
}
