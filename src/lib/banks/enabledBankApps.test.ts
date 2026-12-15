import { describe, expect, it } from 'vitest'
import { normalizeSelection, setAppEnabled, setDefaultApp } from './enabledBankApps'

describe('normalizeSelection', () => {
  it('cài đặt cũ chưa có danh sách bật thì bật app mặc định', () => {
    expect(normalizeSelection({ defaultAppId: 'tcb', enabledAppIds: [] })).toEqual({
      defaultAppId: 'tcb',
      enabledAppIds: ['tcb'],
    })
  })
})

describe('setAppEnabled', () => {
  it('bật thêm app', () => {
    expect(setAppEnabled({ defaultAppId: 'tcb', enabledAppIds: ['tcb'] }, 'mb', true)).toEqual({
      defaultAppId: 'tcb',
      enabledAppIds: ['tcb', 'mb'],
    })
  })

  it('tắt app mặc định thì app bật kế tiếp thành mặc định', () => {
    expect(setAppEnabled({ defaultAppId: 'tcb', enabledAppIds: ['tcb', 'mb'] }, 'tcb', false)).toEqual({
      defaultAppId: 'mb',
      enabledAppIds: ['mb'],
    })
  })

  it('không cho tắt app cuối cùng', () => {
    expect(setAppEnabled({ defaultAppId: 'tcb', enabledAppIds: ['tcb'] }, 'tcb', false)).toEqual({
      defaultAppId: 'tcb',
      enabledAppIds: ['tcb'],
    })
  })
})

describe('setDefaultApp', () => {
  it('đặt mặc định cho app đang tắt thì bật luôn', () => {
    expect(setDefaultApp({ defaultAppId: 'tcb', enabledAppIds: ['tcb'] }, 'mb')).toEqual({
      defaultAppId: 'mb',
      enabledAppIds: ['tcb', 'mb'],
    })
  })
})
