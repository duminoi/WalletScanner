/**
 * Quy tắc cho danh sách app ngân hàng đang dùng:
 * - luôn còn ít nhất một app bật, để màn chuyển khoản lúc nào cũng có app để mở;
 * - app mặc định luôn nằm trong danh sách đang bật.
 */
export interface BankAppSelection {
  defaultAppId: string
  enabledAppIds: string[]
}

/** Đọc từ cài đặt cũ (trước khi có danh sách bật) hoặc dữ liệu hỏng thì vẫn ra lựa chọn hợp lệ. */
export function normalizeSelection(selection: BankAppSelection): BankAppSelection {
  const enabledAppIds = selection.enabledAppIds.includes(selection.defaultAppId)
    ? selection.enabledAppIds
    : [selection.defaultAppId, ...selection.enabledAppIds]
  return { defaultAppId: selection.defaultAppId, enabledAppIds }
}

export function setAppEnabled(selection: BankAppSelection, appId: string, enabled: boolean): BankAppSelection {
  const { defaultAppId, enabledAppIds } = normalizeSelection(selection)

  if (enabled) {
    return {
      defaultAppId,
      enabledAppIds: enabledAppIds.includes(appId) ? enabledAppIds : [...enabledAppIds, appId],
    }
  }

  const remaining = enabledAppIds.filter((id) => id !== appId)
  if (remaining.length === 0) return { defaultAppId, enabledAppIds }

  // Tắt đúng app mặc định thì app đang bật kế tiếp trở thành mặc định.
  return { defaultAppId: appId === defaultAppId ? remaining[0] : defaultAppId, enabledAppIds: remaining }
}

/** Đặt mặc định cũng bật luôn app đó nếu đang tắt. */
export function setDefaultApp(selection: BankAppSelection, appId: string): BankAppSelection {
  const { enabledAppIds } = normalizeSelection(selection)
  return {
    defaultAppId: appId,
    enabledAppIds: enabledAppIds.includes(appId) ? enabledAppIds : [...enabledAppIds, appId],
  }
}
