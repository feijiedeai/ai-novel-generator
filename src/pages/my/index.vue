<template>
  <view class="my-page">
    <!-- 用户信息头部 -->
    <view class="user-header">
      <view class="header-bg"></view>
      <view class="user-info">
        <view class="avatar-area">
          <image 
            v-if="userInfo?.avatar" 
            :src="userInfo.avatar" 
            class="avatar" 
            mode="aspectFill"
          />
          <view v-else class="avatar avatar-default">
            <text>{{ userInfo?.nickname?.slice(0, 1) || '游' }}</text>
          </view>
          <view class="vip-badge" v-if="userStore.isVip">VIP</view>
        </view>
        <view class="user-detail">
          <text class="nickname">{{ userInfo?.nickname || '游客用户' }}</text>
          <text class="user-desc" v-if="userStore.isVip">尊贵VIP会员</text>
          <text class="user-desc" v-else>免费用户</text>
        </view>
      </view>
      
      <!-- 配额信息 -->
      <view class="quota-card">
        <view class="quota-item">
          <text class="quota-label">今日剩余</text>
          <text class="quota-value">{{ remainingQuota }}</text>
          <text class="quota-unit">字</text>
        </view>
        <view class="quota-divider"></view>
        <view class="quota-item">
          <text class="quota-label">已使用</text>
          <text class="quota-value used">{{ usedQuota }}</text>
          <text class="quota-unit">字</text>
        </view>
        <view class="quota-btn" @click="openVip">
          {{ userStore.isVip ? '续费会员' : '开通会员' }}
        </view>
      </view>
    </view>

    <!-- 统计信息 -->
    <view class="stats-section">
      <view class="stat-card">
        <text class="stat-value">{{ novelStore.novelCount }}</text>
        <text class="stat-label">作品</text>
      </view>
      <view class="stat-card">
        <text class="stat-value">{{ totalChapters }}</text>
        <text class="stat-label">章节</text>
      </view>
      <view class="stat-card">
        <text class="stat-value">{{ formatWordCount(novelStore.totalWordCount) }}</text>
        <text class="stat-label">总字数</text>
      </view>
    </view>

    <!-- 功能菜单 -->
    <view class="menu-section">
      <view class="menu-item" @click="goToMyNovels">
        <text class="menu-icon">📚</text>
        <text class="menu-name">我的作品</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="goToStatistics">
        <text class="menu-icon">📊</text>
        <text class="menu-name">写作统计</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="goToTemplates">
        <text class="menu-icon">📋</text>
        <text class="menu-name">模板市场</text>
        <text class="menu-arrow">›</text>
      </view>
    </view>

    <view class="menu-section">
      <view class="menu-item" @click="goToSettings">
        <text class="menu-icon">⚙️</text>
        <text class="menu-name">设置</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="goToHelp">
        <text class="menu-icon">❓</text>
        <text class="menu-name">帮助与反馈</text>
        <text class="menu-arrow">›</text>
      </view>
    </view>

    <!-- 退出登录 -->
    <view class="logout-section" v-if="userStore.isLoggedIn">
      <view class="logout-btn" @click="handleLogout">
        退出登录
      </view>
    </view>

    <!-- 底部占位 -->
    <view class="bottom-space"></view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '../../stores/user.js'
import { useNovelStore } from '../../stores/novel.js'

const userStore = useUserStore()
const novelStore = useNovelStore()

// 用户信息
const userInfo = computed(() => userStore.userInfo)

// 剩余配额
const remainingQuota = computed(() => {
  if (!userInfo.value) return 0
  return Math.max(0, userInfo.value.word_quota - userInfo.value.used_word)
})

// 已使用配额
const usedQuota = computed(() => {
  return userInfo.value?.used_word || 0
})

// 总章节数（模拟）
const totalChapters = computed(() => {
  return novelStore.novelList.reduce((sum, n) => sum + (n.chapters?.length || 0), 0)
})

// 格式化字数
const formatWordCount = (count) => {
  if (count >= 10000) {
    return (count / 10000).toFixed(1) + 'w'
  }
  return count || 0
}

// 开通VIP
const openVip = () => {
  uni.showToast({ title: '会员功能暂未开放', icon: 'none' })
}

// 跳转我的作品
const goToMyNovels = () => {
  if (novelStore.novelList.length > 0) {
    novelStore.setCurrentNovel(novelStore.novelList[0])
    uni.navigateTo({ url: '/pages/novel/detail?id=' + novelStore.novelList[0].id })
  } else {
    uni.showToast({ title: '暂无作品，请先创建', icon: 'none' })
  }
}

// 跳转写作统计
const goToStatistics = () => {
  uni.navigateTo({ url: '/pages/statistics/index' })
}

// 跳转模板市场
const goToTemplates = () => {
  uni.navigateTo({ url: '/pages/template/index' })
}

// 跳转设置
const goToSettings = () => {
  uni.showToast({ title: '设置功能暂未开放', icon: 'none' })
}

// 跳转帮助
const goToHelp = () => {
  uni.showModal({ title: '帮助与反馈', content: '版本 v1.0.0\n\n如有问题请反馈至：support@ainovel.com', showCancel: false })
}

// 退出登录
const handleLogout = () => {
  uni.showModal({
    title: '确认退出',
    content: '确定要退出登录吗？',
    success: (res) => {
      if (res.confirm) {
        userStore.logout()
        uni.showToast({ title: '已退出登录', icon: 'success' })
      }
    }
  })
}

onMounted(() => {
  // 确保已登录
  if (!userStore.isLoggedIn) {
    userStore.login()
  }
})
</script>

<style lang="scss" scoped>
.my-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 120rpx;
}

// 用户信息头部
.user-header {
  position: relative;
  padding: 60rpx 30rpx 0;
  
  .header-bg {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 400rpx;
    background: linear-gradient(135deg, #4A90E2 0%, #67A6FF 100%);
    border-radius: 0 0 60rpx 60rpx;
  }
  
  .user-info {
    position: relative;
    display: flex;
    align-items: center;
    gap: 30rpx;
    margin-bottom: 40rpx;
    
    .avatar-area {
      position: relative;
      
      .avatar {
        width: 120rpx;
        height: 120rpx;
        border-radius: 50%;
        border: 6rpx solid rgba(255,255,255,0.5);
      }
      
      .avatar-default {
        background: rgba(255,255,255,0.2);
        display: flex;
        align-items: center;
        justify-content: center;
        
        text {
          font-size: 48rpx;
          color: #ffffff;
        }
      }
      
      .vip-badge {
        position: absolute;
        bottom: 0;
        right: 0;
        background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
        color: #ffffff;
        font-size: 20rpx;
        font-weight: bold;
        padding: 4rpx 12rpx;
        border-radius: 20rpx;
      }
    }
    
    .user-detail {
      .nickname {
        display: block;
        font-size: 36rpx;
        font-weight: 600;
        color: #ffffff;
        margin-bottom: 8rpx;
      }
      
      .user-desc {
        display: block;
        font-size: 26rpx;
        color: rgba(255,255,255,0.8);
      }
    }
  }
  
  // 配额卡片
  .quota-card {
    position: relative;
    background: #ffffff;
    border-radius: 24rpx;
    padding: 30rpx;
    display: flex;
    align-items: center;
    box-shadow: 0 8rpx 24rpx rgba(0,0,0,0.08);
    
    .quota-item {
      flex: 1;
      text-align: center;
      
      .quota-label {
        display: block;
        font-size: 24rpx;
        color: #999999;
        margin-bottom: 8rpx;
      }
      
      .quota-value {
        font-size: 48rpx;
        font-weight: 700;
        color: #4A90E2;
        
        &.used {
          color: #666666;
        }
      }
      
      .quota-unit {
        font-size: 24rpx;
        color: #999999;
      }
    }
    
    .quota-divider {
      width: 2rpx;
      height: 80rpx;
      background: #f0f0f0;
    }
    
    .quota-btn {
      padding: 16rpx 30rpx;
      background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
      border-radius: 30rpx;
      font-size: 26rpx;
      font-weight: 500;
      color: #ffffff;
    }
  }
}

// 统计区域
.stats-section {
  display: flex;
  padding: 30rpx;
  gap: 20rpx;
  
  .stat-card {
    flex: 1;
    background: #ffffff;
    border-radius: 16rpx;
    padding: 30rpx;
    text-align: center;
    box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.05);
    
    .stat-value {
      display: block;
      font-size: 40rpx;
      font-weight: 700;
      color: #333333;
      margin-bottom: 8rpx;
    }
    
    .stat-label {
      display: block;
      font-size: 24rpx;
      color: #999999;
    }
  }
}

// 菜单区域
.menu-section {
  margin: 0 30rpx 24rpx;
  background: #ffffff;
  border-radius: 20rpx;
  overflow: hidden;
  
  .menu-item {
    display: flex;
    align-items: center;
    padding: 32rpx 30rpx;
    border-bottom: 1rpx solid #f5f5f5;
    
    &:last-child {
      border-bottom: none;
    }
    
    .menu-icon {
      font-size: 40rpx;
      margin-right: 20rpx;
    }
    
    .menu-name {
      flex: 1;
      font-size: 30rpx;
      color: #333333;
    }
    
    .menu-arrow {
      font-size: 36rpx;
      color: #cccccc;
    }
  }
}

// 退出登录
.logout-section {
  padding: 30rpx;
  
  .logout-btn {
    background: #ffffff;
    border-radius: 16rpx;
    padding: 32rpx;
    text-align: center;
    font-size: 30rpx;
    color: #ff4d4f;
  }
}

.bottom-space {
  height: 40rpx;
}
</style>
