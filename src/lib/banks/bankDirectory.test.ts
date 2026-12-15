import { describe, expect, it } from 'vitest'
import { bankAppMonogram, findBankApp, searchBankApps, sortBankAppsByName } from './bankDirectory'

describe('searchBankApps', () => {
  it('tìm được theo tên ngân hàng có dấu khi gõ không dấu', () => {
    const ids = searchBankApps('ky thuong').map((app) => app.appId)
    expect(ids).toContain('tcb')
  })

  it('tìm được theo mã viết tắt', () => {
    expect(searchBankApps('vcb').map((app) => app.appId)).toContain('vcb')
  })

  it('không có kết quả với chuỗi lạ', () => {
    expect(searchBankApps('khong co ngan hang nay')).toEqual([])
  })
})

describe('bankAppMonogram', () => {
  it('dùng mã ngân hàng của app', () => {
    expect(bankAppMonogram(findBankApp('tcb')!)).toBe('TCB')
  })
})

describe('sortBankAppsByName', () => {
  it('xếp A–Z theo tên app', () => {
    const names = sortBankAppsByName([findBankApp('vcb')!, findBankApp('acb')!]).map((app) => app.appName)
    expect(names).toEqual(['ACB ONE', 'VCB Digibank'])
  })
})
