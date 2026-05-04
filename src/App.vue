<template>
  <view class="app">
    <slot />
  </view>
</template>

<script>
export default {
  onLaunch() {
    console.log('App Launch')
    // 初始化云开发
    this.initCloud()
    // 检查登录状态
    this.checkLogin()
  },
  onShow() {
    console.log('App Show')
  },
  onHide() {
    console.log('App Hide')
  },
  methods: {
    // 初始化云开发
    initCloud() {
      // #ifdef MP-WEIXIN
      wx.cloud.init({
        env: 'your-env-id', // 替换为你的云环境ID
        traceUser: true
      })
      // #endif
    },
    // 检查登录状态
    checkLogin() {
      const token = uni.getStorageSync('token')
      if (!token) {
        // 触发登录
        uni.$emit('needLogin')
      }
    }
  }
}
</script>

<style lang="scss">
/* 全局样式 */
@import './uni.scss';

/* 主题色变量 */
:root {
  --primary-color: #4A90E2;
  --success-color: #52c41a;
  --warning-color: #faad14;
  --error-color: #ff4d4f;
  --text-color: #333333;
  --text-light: #666666;
  --text-gray: #999999;
  --bg-color: #f5f5f5;
  --border-color: #e5e5e5;
}

.app {
  width: 100%;
  min-height: 100vh;
  background-color: var(--bg-color);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

/* 通用样式 */
.page-container {
  padding: 30rpx;
}

.card {
  background: #ffffff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.card-title {
  font-size: 32rpx;
  font-weight: 600;
  color: var(--text-color);
  margin-bottom: 20rpx;
}

/* 按钮样式 */
.btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 88rpx;
  border-radius: 44rpx;
  font-size: 30rpx;
  font-weight: 500;
  transition: all 0.3s;
  
  &.btn-primary {
    background: linear-gradient(135deg, #4A90E2 0%, #67A6FF 100%);
    color: #ffffff;
  }
  
  &.btn-default {
    background: #ffffff;
    color: var(--text-color);
    border: 2rpx solid var(--border-color);
  }
  
  &.btn-disabled {
    opacity: 0.5;
  }
}

/* 标签样式 */
.tag {
  display: inline-flex;
  align-items: center;
  padding: 8rpx 20rpx;
  border-radius: 30rpx;
  font-size: 24rpx;
  
  &.tag-primary {
    background: rgba(74, 144, 226, 0.1);
    color: var(--primary-color);
  }
  
  &.tag-success {
    background: rgba(82, 196, 26, 0.1);
    color: var(--success-color);
  }
}
</style>
