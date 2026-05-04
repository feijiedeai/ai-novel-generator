<template>
  <view class="index-page">
    <!-- 顶部欢迎区 -->
    <view class="header">
      <view class="header-bg"></view>
      <view class="header-content">
        <view class="welcome-section">
          <text class="welcome-time">{{ greetingText }}</text>
          <text class="welcome-title">开始你的创作之旅</text>
        </view>
        <view class="user-avatar" @click="goToMy">
          <text>{{ userInfo?.nickname?.charAt(0) || '我' }}</text>
        </view>
      </view>
      
      <!-- 今日数据 -->
      <view class="today-stats">
        <view class="stat-item">
          <text class="stat-value">{{ todayWords }}</text>
          <text class="stat-label">今日字数</text>
        </view>
        <view class="stat-divider"></view>
        <view class="stat-item">
          <text class="stat-value">{{ novelStore.novelCount }}</text>
          <text class="stat-label">作品总数</text>
        </view>
        <view class="stat-divider"></view>
        <view class="stat-item">
          <text class="stat-value">{{ formatWordCount(novelStore.totalWordCount) }}</text>
          <text class="stat-label">累计字数</text>
        </view>
      </view>
    </view>

    <!-- 主操作区 -->
    <view class="main-actions">
      <view class="action-card primary" @click="goToAiGenerate">
        <view class="action-icon-wrapper">
          <text class="action-icon">🤖</text>
        </view>
        <view class="action-content">
          <text class="action-title">AI智能创作</text>
          <text class="action-desc">角色→大纲→章节→续写</text>
        </view>
        <text class="action-arrow">›</text>
      </view>
      
      <view class="action-row">
        <view class="action-card small" @click="goToCreate">
          <text class="action-icon-small">✏️</text>
          <text class="action-name">新建作品</text>
        </view>
        <view class="action-card small" @click="goToTemplate">
          <text class="action-icon-small">📋</text>
          <text class="action-name">模板创作</text>
        </view>
        <view class="action-card small" @click="goToStatistics">
          <text class="action-icon-small">📊</text>
          <text class="action-name">写作统计</text>
        </view>
      </view>
    </view>

    <!-- 我的作品 -->
    <view class="section">
      <view class="section-header">
        <text class="section-title">我的作品</text>
        <view class="section-more" @click="goToMy" v-if="novelStore.novelList.length > 3">
          <text>查看全部</text>
          <text class="more-arrow">›</text>
        </view>
      </view>
      
      <!-- 作品列表 -->
      <view class="novel-list" v-if="novelStore.novelList.length > 0">
        <view 
          v-for="novel in novelStore.novelList.slice(0, 5)" 
          :key="novel.id"
          class="novel-card"
          @click="goToNovel(novel)"
        >
          <view class="novel-left">
            <view class="novel-cover" :style="{ background: getCoverGradient(novel.genre) }">
              <text class="cover-icon">{{ getGenreIcon(novel.genre) }}</text>
            </view>
          </view>
          <view class="novel-center">
            <text class="novel-title">{{ novel.title || '未命名作品' }}</text>
            <view class="novel-meta">
              <text class="meta-tag">{{ getGenreName(novel.genre) }}</text>
              <text class="meta-words">{{ formatWordCount(novel.wordCount || 0) }}字</text>
            </view>
            <view class="novel-progress">
              <view class="progress-bar">
                <view class="progress-fill" :style="{ width: getProgress(novel) + '%' }"></view>
              </view>
              <text class="progress-text">{{ novel.chapters?.length || 0 }}章</text>
            </view>
          </view>
          <view class="novel-right">
            <view class="novel-status" :class="novel.status || 'draft'">
              {{ getStatusText(novel.status) }}
            </view>
            <view class="novel-menu" @click.stop="showNovelMenu(novel)">
              <text>⋯</text>
            </view>
          </view>
        </view>
      </view>
      
      <!-- 空状态 -->
      <view class="empty-state" v-else>
        <view class="empty-icon-wrapper">
          <text class="empty-icon">📝</text>
        </view>
        <text class="empty-title">还没有作品</text>
        <text class="empty-desc">点击"新建作品"或"AI智能创作"开始</text>
        <view class="empty-btn" @click="goToCreate">
          <text>立即创建</text>
        </view>
      </view>
    </view>

    <!-- 底部留白 -->
    <view class="bottom-space"></view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '../../stores/user.js'
import { useNovelStore } from '../../stores/novel.js'
import { GENRE_LIST } from '../../utils/ai-prompt.js'

const userStore = useUserStore()
const novelStore = useNovelStore()

// 用户信息
const userInfo = computed(() => userStore.userInfo)

// 问候语
const greetingText = computed(() => {
  const hour = new Date().getHours()
  if (hour < 6) return '凌晨了，注意休息'
  if (hour < 9) return '早上好'
  if (hour < 12) return '上午好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  if (hour < 22) return '晚上好'
  return '夜深了，注意休息'
})

// 今日字数（模拟）
const todayWords = ref(1280)

// 格式化字数
const formatWordCount = (count) => {
  if (count >= 10000) {
    return (count / 10000).toFixed(1) + '万'
  }
  return count || 0
}

// 获取类型图标
const getGenreIcon = (genreId) => {
  const genre = GENRE_LIST.find(g => g.id === genreId)
  return genre?.icon || '📖'
}

// 获取类型名称
const getGenreName = (genreId) => {
  const genre = GENRE_LIST.find(g => g.id === genreId)
  return genre?.name || '其他'
}

// 获取封面渐变色
const getCoverGradient = (genreId) => {
  const gradients = {
    xianxia: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    urban: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    scifi: 'linear-gradient(135deg, #0c3483 0%, #a2b6df 100%)',
    romance: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    fantasy: 'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
    detective: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    history: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    game: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
  }
  return gradients[genreId] || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
}

// 获取进度
const getProgress = (novel) => {
  if (!novel.chapters || novel.chapters.length === 0) return 0
  const targetChapters = 20 // 默认目标20章
  return Math.min(100, (novel.chapters.length / targetChapters) * 100)
}

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    draft: '草稿',
    ongoing: '连载中',
    completed: '已完结'
  }
  return statusMap[status] || '草稿'
}

// 跳转AI创作
const goToAiGenerate = () => {
  uni.switchTab({ url: '/pages/ai-generate/index' })
}

// 跳转创建作品
const goToCreate = () => {
  uni.navigateTo({ url: '/pages/create/index' })
}

// 跳转作品详情
const goToNovel = (novel) => {
  novelStore.setCurrentNovel(novel)
  uni.navigateTo({ url: `/pages/novel/detail?id=${novel.id}` })
}

// 跳转我的
const goToMy = () => {
  uni.switchTab({ url: '/pages/my/index' })
}

// 跳转模板市场
const goToTemplate = () => {
  uni.navigateTo({ url: '/pages/template/index' })
}

// 跳转写作统计
const goToStatistics = () => {
  uni.navigateTo({ url: '/pages/statistics/index' })
}

// 跳转世界观
const goToWorldview = () => {
  if (novelStore.novelList.length > 0) {
    novelStore.setCurrentNovel(novelStore.novelList[0])
    uni.navigateTo({ url: '/pages/worldview/index' })
  } else {
    uni.showToast({ title: '请先创建作品', icon: 'none' })
  }
}

// 跳转角色库
const goToCharacters = () => {
  if (novelStore.novelList.length > 0) {
    novelStore.setCurrentNovel(novelStore.novelList[0])
    uni.navigateTo({ url: '/pages/characters/index' })
  } else {
    uni.showToast({ title: '请先创建作品', icon: 'none' })
  }
}

// 显示作品菜单
const showNovelMenu = (novel) => {
  uni.showActionSheet({
    itemList: ['编辑', '删除'],
    success: (res) => {
      if (res.tapIndex === 0) {
        novelStore.setCurrentNovel(novel)
        uni.navigateTo({ url: `/pages/create/index?novelId=${novel.id}` })
      } else if (res.tapIndex === 1) {
        deleteNovel(novel)
      }
    }
  })
}

// 删除作品
const deleteNovel = (novel) => {
  uni.showModal({
    title: '确认删除',
    content: `确定要删除《${novel.title}》吗？`,
    confirmColor: '#ff4d4f',
    success: (res) => {
      if (res.confirm) {
        novelStore.removeNovel(novel.id)
        uni.showToast({ title: '已删除', icon: 'success' })
      }
    }
  })
}

onMounted(() => {
  if (!userStore.isLoggedIn) {
    userStore.login()
  }
})
</script>

<style lang="scss" scoped>
.index-page {
  min-height: 100vh;
  background: #f5f7fa;
}

// 顶部区域
.header {
  position: relative;
  padding: 0 32rpx 40rpx;
  
  .header-bg {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 380rpx;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 0 0 40rpx 40rpx;
  }
  
  .header-content {
    position: relative;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 80rpx 0 40rpx;
    
    .welcome-section {
      .welcome-time {
        display: block;
        font-size: 26rpx;
        color: rgba(255,255,255,0.8);
        margin-bottom: 8rpx;
      }
      
      .welcome-title {
        display: block;
        font-size: 40rpx;
        font-weight: 700;
        color: #ffffff;
      }
    }
    
    .user-avatar {
      width: 80rpx;
      height: 80rpx;
      border-radius: 50%;
      background: rgba(255,255,255,0.2);
      display: flex;
      align-items: center;
      justify-content: center;
      border: 4rpx solid rgba(255,255,255,0.3);
      
      text {
        font-size: 32rpx;
        color: #ffffff;
        font-weight: 600;
      }
    }
  }
  
  .today-stats {
    position: relative;
    background: #ffffff;
    border-radius: 24rpx;
    padding: 32rpx;
    display: flex;
    justify-content: space-around;
    box-shadow: 0 8rpx 32rpx rgba(0,0,0,0.08);
    
    .stat-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      
      .stat-value {
        font-size: 40rpx;
        font-weight: 700;
        color: #333333;
        margin-bottom: 8rpx;
      }
      
      .stat-label {
        font-size: 24rpx;
        color: #999999;
      }
    }
    
    .stat-divider {
      width: 2rpx;
      height: 60rpx;
      background: #f0f0f0;
    }
  }
}

// 主操作区
.main-actions {
  padding: 32rpx;
  margin-top: -20rpx;
  
  .action-card {
    background: #ffffff;
    border-radius: 20rpx;
    padding: 32rpx;
    display: flex;
    align-items: center;
    box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.05);
    
    &.primary {
      margin-bottom: 24rpx;
      background: linear-gradient(135deg, #f8f9ff 0%, #e8ecff 100%);
      border: 2rpx solid #d4dcff;
      
      .action-icon-wrapper {
        width: 96rpx;
        height: 96rpx;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border-radius: 24rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 24rpx;
        
        .action-icon {
          font-size: 48rpx;
        }
      }
      
      .action-content {
        flex: 1;
        
        .action-title {
          display: block;
          font-size: 32rpx;
          font-weight: 600;
          color: #333333;
          margin-bottom: 8rpx;
        }
        
        .action-desc {
          display: block;
          font-size: 24rpx;
          color: #666666;
        }
      }
      
      .action-arrow {
        font-size: 40rpx;
        color: #999999;
      }
    }
  }
  
  .action-row {
    display: flex;
    gap: 20rpx;
    
    .action-card.small {
      flex: 1;
      flex-direction: column;
      padding: 24rpx 16rpx;
      text-align: center;
      
      .action-icon-small {
        font-size: 48rpx;
        margin-bottom: 12rpx;
      }
      
      .action-name {
        font-size: 26rpx;
        color: #333333;
      }
    }
  }
}

// 区块通用
.section {
  padding: 0 32rpx;
  margin-bottom: 32rpx;
  
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24rpx;
    
    .section-title {
      font-size: 32rpx;
      font-weight: 600;
      color: #333333;
    }
    
    .section-more {
      display: flex;
      align-items: center;
      gap: 4rpx;
      
      text {
        font-size: 26rpx;
        color: #999999;
      }
      
      .more-arrow {
        font-size: 32rpx;
      }
    }
  }
}

// 作品列表
.novel-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.novel-card {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 24rpx;
  display: flex;
  align-items: center;
  box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.04);
  
  .novel-left {
    margin-right: 20rpx;
    
    .novel-cover {
      width: 100rpx;
      height: 130rpx;
      border-radius: 12rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      
      .cover-icon {
        font-size: 48rpx;
      }
    }
  }
  
  .novel-center {
    flex: 1;
    min-width: 0;
    
    .novel-title {
      display: block;
      font-size: 30rpx;
      font-weight: 600;
      color: #333333;
      margin-bottom: 12rpx;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    
    .novel-meta {
      display: flex;
      align-items: center;
      gap: 12rpx;
      margin-bottom: 16rpx;
      
      .meta-tag {
        font-size: 22rpx;
        color: #4A90E2;
        background: rgba(74, 144, 226, 0.1);
        padding: 4rpx 12rpx;
        border-radius: 8rpx;
      }
      
      .meta-words {
        font-size: 22rpx;
        color: #999999;
      }
    }
    
    .novel-progress {
      display: flex;
      align-items: center;
      gap: 12rpx;
      
      .progress-bar {
        flex: 1;
        height: 8rpx;
        background: #f0f0f0;
        border-radius: 4rpx;
        overflow: hidden;
        
        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #667eea, #764ba2);
          border-radius: 4rpx;
        }
      }
      
      .progress-text {
        font-size: 22rpx;
        color: #999999;
      }
    }
  }
  
  .novel-right {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 16rpx;
    margin-left: 16rpx;
    
    .novel-status {
      font-size: 22rpx;
      padding: 6rpx 16rpx;
      border-radius: 8rpx;
      
      &.draft {
        background: #f5f5f5;
        color: #999999;
      }
      
      &.ongoing {
        background: rgba(82, 196, 26, 0.1);
        color: #52c41a;
      }
      
      &.completed {
        background: rgba(74, 144, 226, 0.1);
        color: #4A90E2;
      }
    }
    
    .novel-menu {
      width: 48rpx;
      height: 48rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      
      text {
        font-size: 36rpx;
        color: #999999;
      }
    }
  }
}

// 空状态
.empty-state {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 80rpx 40rpx;
  text-align: center;
  
  .empty-icon-wrapper {
    width: 120rpx;
    height: 120rpx;
    background: #f5f7fa;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 24rpx;
    
    .empty-icon {
      font-size: 60rpx;
    }
  }
  
  .empty-title {
    display: block;
    font-size: 32rpx;
    font-weight: 600;
    color: #333333;
    margin-bottom: 12rpx;
  }
  
  .empty-desc {
    display: block;
    font-size: 26rpx;
    color: #999999;
    margin-bottom: 32rpx;
  }
  
  .empty-btn {
    display: inline-flex;
    padding: 20rpx 48rpx;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 40rpx;
    
    text {
      font-size: 28rpx;
      color: #ffffff;
      font-weight: 500;
    }
  }
}

// 工具网格
.tool-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24rpx;
  
  .tool-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12rpx;
    
    .tool-icon-bg {
      width: 96rpx;
      height: 96rpx;
      border-radius: 24rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      
      text {
        font-size: 40rpx;
      }
      
      &.blue {
        background: rgba(74, 144, 226, 0.1);
      }
      
      &.purple {
        background: rgba(118, 75, 162, 0.1);
      }
      
      &.green {
        background: rgba(82, 196, 26, 0.1);
      }
      
      &.orange {
        background: rgba(255, 165, 0, 0.1);
      }
    }
    
    .tool-name {
      font-size: 24rpx;
      color: #333333;
    }
  }
}

.bottom-space {
  height: 120rpx;
}
</style>
