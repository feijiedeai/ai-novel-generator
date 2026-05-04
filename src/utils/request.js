/**
 * 请求封装工具
 * 统一处理请求拦截、响应拦截、错误处理
 */

// 基础配置
const BASE_URL = 'http://localhost:3001'
const TIMEOUT = 30000

// 获取Token
const getToken = () => {
  return uni.getStorageSync('token') || ''
}

/**
 * 发起请求
 * @param {Object} options 请求配置
 */
const request = (options) => {
  return new Promise((resolve, reject) => {
    if (options.showLoading !== false) {
      uni.showLoading({ title: '加载中..', mask: true })
    }

    const requestOptions = {
      url: options.url.startsWith('http') ? options.url : BASE_URL + options.url,
      method: options.method || 'GET',
      timeout: TIMEOUT,
      header: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getToken()}`,
        ...options.header
      },
      data: options.data || {},
      success: (res) => {
        if (options.showLoading !== false) {
          uni.hideLoading()
        }
        if (res.statusCode === 200) {
          if (res.data.code === 0 || res.data.success) {
            resolve(res.data)
          } else if (res.data.code === 401) {
            uni.removeStorageSync('token')
            uni.$emit('tokenExpired')
            uni.showToast({ title: '登录已过期，请重新登录', icon: 'none' })
            reject(res.data)
          } else {
            uni.showToast({ title: res.data.message || '请求失败', icon: 'none' })
            reject(res.data)
          }
        } else {
          handleError(res.statusCode)
          reject(res)
        }
      },
      fail: (err) => {
        if (options.showLoading !== false) {
          uni.hideLoading()
        }
        uni.showToast({ title: '网络请求失败', icon: 'none' })
        reject(err)
      }
    }

    uni.request(requestOptions)
  })
}

/**
 * 处理HTTP错误
 */
const handleError = (statusCode) => {
  const errorMap = {
    400: '请求参数错误',
    401: '未授权，请登录',
    403: '拒绝访问',
    404: '请求地址不存在',
    500: '服务器内部错误',
    502: '网关错误',
    503: '服务不可用',
    504: '网关超时'
  }
  uni.showToast({ title: errorMap[statusCode] || '请求失败', icon: 'none' })
}

export const get = (url, data, options = {}) => {
  return request({ url, method: 'GET', data, ...options })
}

export const post = (url, data, options = {}) => {
  return request({ url, method: 'POST', data, ...options })
}

export const put = (url, data, options = {}) => {
  return request({ url, method: 'PUT', data, ...options })
}

export const del = (url, data, options = {}) => {
  return request({ url, method: 'DELETE', data, ...options })
}

export default { get, post, put, del }
