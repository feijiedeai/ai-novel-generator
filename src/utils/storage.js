/**
 * 本地存储工具
 */

// 存储Keys
const STORAGE_KEYS = {
  USER_INFO: 'user_info',
  TOKEN: 'token',
  NOVEL_LIST: 'novel_list',
  DRAFT: 'draft_',
  SETTINGS: 'settings'
}

/**
 * 存储数据
 */
export const setStorage = (key, value) => {
  try {
    uni.setStorageSync(key, value)
    return true
  } catch (e) {
    console.error('存储失败:', e)
    return false
  }
}

/**
 * 获取数据
 */
export const getStorage = (key, defaultValue = null) => {
  try {
    const value = uni.getStorageSync(key)
    return value !== '' ? value : defaultValue
  } catch (e) {
    console.error('读取失败:', e)
    return defaultValue
  }
}

/**
 * 移除数据
 */
export const removeStorage = (key) => {
  try {
    uni.removeStorageSync(key)
    return true
  } catch (e) {
    console.error('删除失败:', e)
    return false
  }
}

/**
 * 清空所有数据
 */
export const clearStorage = () => {
  try {
    uni.clearStorageSync()
    return true
  } catch (e) {
    console.error('清空失败:', e)
    return false
  }
}

/**
 * 用户信息相关
 */
export const userStorage = {
  setUserInfo: (info) => setStorage(STORAGE_KEYS.USER_INFO, info),
  getUserInfo: () => getStorage(STORAGE_KEYS.USER_INFO),
  clearUserInfo: () => removeStorage(STORAGE_KEYS.USER_INFO)
}

/**
 * Token相关
 */
export const tokenStorage = {
  setToken: (token) => setStorage(STORAGE_KEYS.TOKEN, token),
  getToken: () => getStorage(STORAGE_KEYS.TOKEN),
  clearToken: () => removeStorage(STORAGE_KEYS.TOKEN)
}

/**
 * 作品草稿相关
 */
export const draftStorage = {
  saveDraft: (novelId, content) => {
    setStorage(STORAGE_KEYS.DRAFT + novelId, {
      content,
      updateTime: Date.now()
    })
  },
  getDraft: (novelId) => getStorage(STORAGE_KEYS.DRAFT + novelId),
  clearDraft: (novelId) => removeStorage(STORAGE_KEYS.DRAFT + novelId)
}

export { STORAGE_KEYS }
export default { setStorage, getStorage, removeStorage, clearStorage }
