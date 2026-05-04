/**
 * 用户状态管理
 */
import { defineStore } from 'pinia'
import { tokenStorage, userStorage } from '../utils/storage.js'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: tokenStorage.getToken() || '',
    userInfo: userStorage.getUserInfo() || null,
    isLogin: !!tokenStorage.getToken()
  }),

  getters: {
    // 是否已登录
    isLoggedIn: (state) => !!state.token,
    
    // 获取用户ID
    userId: (state) => state.userInfo?.id || '',
    
    // 是否是VIP
    isVip: (state) => state.userInfo?.membership_type === 'premium',
    
    // 获取昵称
    nickname: (state) => state.userInfo?.nickname || '未登录'
  },

  actions: {
    // 设置Token
    setToken(token) {
      this.token = token
      tokenStorage.setToken(token)
    },

    // 设置用户信息
    setUserInfo(info) {
      this.userInfo = info
      userStorage.setUserInfo(info)
    },

    // 登录
    async login(code) {
      // 调用微信登录接口获取code
      // #ifdef MP-WEIXIN
      const { code: wxCode } = await wx.login()
      // #endif
      
      // 调用后端登录接口
      // const res = await post('/api/auth/login', { code: wxCode })
      // this.setToken(res.token)
      // this.setUserInfo(res.userInfo)
      
      // 模拟登录（开发阶段）
      this.setToken('mock_token_' + Date.now())
      this.setUserInfo({
        id: '1',
        nickname: '小说创作者',
        avatar: '',
        membership_type: 'free',
        word_quota: 10000,
        used_word: 3000
      })
    },

    // 登出
    logout() {
      this.token = ''
      this.userInfo = null
      this.isLogin = false
      tokenStorage.clearToken()
      userStorage.clearUserInfo()
    },

    // 更新配额
    updateQuota(used) {
      if (this.userInfo) {
        this.userInfo.used_word = used
        userStorage.setUserInfo(this.userInfo)
      }
    }
  },

  persist: true
})
