import { ensureIncomeCategories } from './categoryRepository'
import { db, type SettingRow } from './db'
import type { Category, Expense } from './types'

/**
 * iOS có thể xoá dữ liệu PWA nếu lâu không mở hoặc khi xoá dữ liệu Safari,
 * nên người dùng cần xuất file sao lưu định kỳ.
 */
const BACKUP_FORMAT_VERSION = 1

interface BackupFile {
  app: 'wallet-scanner'
  version: number
  exportedAt: string
  expenses: Expense[]
  categories: Category[]
  settings: SettingRow[]
}

export async function exportBackup(): Promise<Blob> {
  const backup: BackupFile = {
    app: 'wallet-scanner',
    version: BACKUP_FORMAT_VERSION,
    exportedAt: new Date().toISOString(),
    expenses: await db.expenses.toArray(),
    categories: await db.categories.toArray(),
    settings: await db.settings.toArray(),
  }
  return new Blob([JSON.stringify(backup, null, 1)], { type: 'application/json' })
}

/** Gộp vào dữ liệu hiện có: giao dịch trùng id sẽ được ghi đè bằng bản trong file. */
export async function importBackup(file: File): Promise<number> {
  const backup = JSON.parse(await file.text()) as Partial<BackupFile>
  if (backup.app !== 'wallet-scanner' || !Array.isArray(backup.expenses)) {
    throw new Error('File không phải bản sao lưu của WalletScanner.')
  }
  if ((backup.version ?? 0) > BACKUP_FORMAT_VERSION) {
    throw new Error('File sao lưu được tạo từ phiên bản app mới hơn. Hãy cập nhật app trước.')
  }

  await db.transaction('rw', db.expenses, db.categories, db.settings, async () => {
    await db.expenses.bulkPut(backup.expenses!)
    if (backup.categories) await db.categories.bulkPut(backup.categories)
    if (backup.settings) await db.settings.bulkPut(backup.settings)
  })
  // File sao lưu từ bản cũ chưa có danh mục Thu: bổ sung để người dùng vẫn ghi khoản thu được.
  await ensureIncomeCategories()
  return backup.expenses.length
}

/** Xin Safari đánh dấu dữ liệu là "lưu bền", giảm khả năng bị iOS tự xoá. */
export async function requestPersistentStorage(): Promise<boolean> {
  if (!navigator.storage?.persist) return false
  if (await navigator.storage.persisted()) return true
  return navigator.storage.persist()
}
