import Dexie, { type EntityTable } from 'dexie'
import { DEFAULT_CATEGORIES, DEFAULT_INCOME_CATEGORIES } from './defaultCategories'
import type { Category, Expense } from './types'

interface SettingRow {
  key: string
  value: unknown
}

/** Toàn bộ dữ liệu nằm trong IndexedDB của Safari trên máy, không gửi đi đâu. */
export const db = new Dexie('wallet-scanner') as Dexie & {
  expenses: EntityTable<Expense, 'id'>
  categories: EntityTable<Category, 'id'>
  settings: EntityTable<SettingRow, 'key'>
}

// Chỉ khai báo các cột cần lọc/sắp xếp; các trường khác vẫn được lưu bình thường.
db.version(1).stores({
  expenses: 'id, createdAt, status, categoryId',
  categories: 'id, order',
  settings: 'key',
})

db.on('populate', (transaction) => {
  transaction.table('categories').bulkAdd([...DEFAULT_CATEGORIES, ...DEFAULT_INCOME_CATEGORIES])
})

export type { SettingRow }
