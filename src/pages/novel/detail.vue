<template>
  <view class="novel-detail-page">
    <!-- 顶部信息 -->
    <view class="novel-header">
      <view class="header-bg"></view>
      <view class="header-content">
        <view class="back-btn" @click="goBack">
          <text>←</text>
        </view>
        <view class="novel-cover" v-if="novel?.cover">
          <image :src="novel.cover" mode="aspectFill" />
        </view>
        <view class="novel-cover cover-default" v-else>
          <text>{{ getGenreName(novel?.genre) }}</text>
        </view>
        <view class="novel-info">
          <text class="novel-title">{{ novel?.title || '未命名作品' }}</text>
          <view class="novel-meta">
            <text class="novel-genre">{{ getGenreName(novel?.genre) }}</text>
            <text class="novel-status" :class="novel?.status">{{ getStatusText(novel?.status) }}</text>
          </view>
          <view class="novel-stats">
            <view class="stat-item">
              <text class="stat-value">{{ novel?.wordCount || 0 }}</text>
              <text class="stat-label">字数</text>
            </view>
            <view class="stat-item">
              <text class="stat-value">{{ chapters.length }}</text>
              <text class="stat-label">章节</text>
            </view>
            <view class="stat-item">
              <text class="stat-value">{{ formatDate(novel?.createdAt) }}</text>
              <text class="stat-label">创建</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 功能入口 -->
    <view class="feature-grid">
      <view class="feature-item" @click="goToEditor">
        <view class="feature-icon blue">
          <text>✏️</text>
        </view>
        <text class="feature-name">写章节</text>
      </view>
      <view class="feature-item" @click="goToAI">
        <view class="feature-icon purple">
          <text>🤖</text>
        </view>
        <text class="feature-name">AI创作</text>
      </view>
      <view class="feature-item" @click="goToCharacters">
        <view class="feature-icon green">
          <text>👥</text>
        </view>
        <text class="feature-name">角色库</text>
      </view>
      <view class="feature-item" @click="goToWorldview">
        <view class="feature-icon orange">
          <text>🌍</text>
        </view>
        <text class="feature-name">世界观</text>
      </view>
    </view>

    <!-- 章节列表 -->
    <view class="chapter-section">
      <view class="section-header">
        <text class="section-title">章节列表</text>
        <view class="add-chapter" @click="goToEditor">
          <text>+</text>
          <text>新建章节</text>
        </view>
      </view>

      <view class="chapter-list" v-if="chapters.length > 0">
        <view 
          v-for="(chapter, index) in chapters" 
          :key="chapter.id"
          class="chapter-item"
          @click="editChapter(chapter)"
        >
          <view class="chapter-info">
            <text class="chapter-number">第{{ index + 1 }}章</text>
            <text class="chapter-title">{{ chapter.title || '无标题' }}</text>
          </view>
          <view class="chapter-meta">
            <text class="chapter-words">{{ chapter.wordCount || 0 }}字</text>
            <text class="chapter-time">{{ formatDate(chapter.updatedAt) }}</text>
          </view>
        </view>
      </view>

      <view class="empty-chapters" v-else>
        <text class="empty-icon">📝</text>
        <text class="empty-text">还没有章节</text>
        <text class="empty-hint">点击上方"写章节"开始创作</text>
      </view>
    </view>

    <!-- 作品简介 -->
    <view class="synopsis-section" v-if="novel?.synopsis">
      <view class="section-header">
        <text class="section-title">作品简介</text>
      </view>
      <view class="synopsis-content">
        <text>{{ novel.synopsis }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useNovelStore } from '../../stores/novel.js'
import { useUserStore } from '../../stores/user.js'
import { GENRE_LIST } from '../../utils/ai-prompt.js'
import { getChapterList } from '../../api/novel.js'

const novelStore = useNovelStore()
const userStore = useUserStore()

// 获取当前作品
const novel = computed(() => novelStore.currentNovel)

// 章节列表 - 优先从作品的 chapters 数组获取
const chapters = computed(() => {
  if (novel.value?.chapters && novel.value.chapters.length > 0) {
    return novel.value.chapters
  }
  return novelStore.chapterList
})

// 获取类型名称
const getGenreName = (genreId) => {
  const genre = GENRE_LIST.find(g => g.id === genreId)
  return genre?.name || '未分类'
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

// 格式化日期
const formatDate = (timestamp) => {
  if (!timestamp) return '-'
  const date = new Date(timestamp)
  const month = date.getMonth() + 1
  const day = date.getDate()
  return month + "/" + day
}

// 返回
const goBack = () => {
  uni.navigateBack()
}

// 去编辑器
const goToEditor = () => {
  if (!novel.value?.id) return
  uni.navigateTo({ url: '/pages/editor/index?novelId=' + novel.value.id })
}

// 去AI续写
const goToAI = () => {
  if (!novel.value?.id) return
  uni.__aiGenerateOptions = { type: 'character', novelId: novel.value.id }
  uni.switchTab({ url: '/pages/ai-generate/index' })
}

// 去角色库
const goToCharacters = () => {
  if (!novel.value?.id) return
  uni.navigateTo({ url: '/pages/characters/index?novelId=' + novel.value.id })
}

// 去世界观
const goToWorldview = () => {
  if (!novel.value?.id) return
  uni.navigateTo({ url: '/pages/worldview/index?novelId=' + novel.value.id })
}

// 查看大纲
const showOutline = () => {
  uni.showModal({
    title: '作品大纲',
    content: novel.value?.synopsis || novel.value?.outline || '暂无大纲，请先创建作品',
    showCancel: false
  })
}

// 更多操作
const showMore = () => {
  uni.showActionSheet({
    itemList: ['修改信息', '导出TXT', '复制全文', '删除作品'],
    success: (res) => {
      if (res.tapIndex === 0) {
        uni.navigateTo({ url: '/pages/create/index?novelId=' + novel.value?.id })
      } else if (res.tapIndex === 1) {
        exportAsTxt()
      } else if (res.tapIndex === 2) {
        copyAllContent()
      } else if (res.tapIndex === 3) {
        confirmDelete()
      }
    }
  })
}

// 导出为TXT
const exportAsTxt = () => {
  if (!novel.value || chapters.value.length === 0) {
    uni.showToast({ title: '暂无内容可导出', icon: 'none' })
    return
  }
  
  let content = novel.value.title + '\n\n'
  content += '简介：' + (novel.value.synopsis || '暂无') + '\n\n'
  content += '='.repeat(40) + '\n\n'
  
  chapters.value.forEach((chapter, index) => {
    content += '第' + (index + 1) + '章 ' + (chapter.title || '无标题') + '\n\n'
    content += (chapter.content || '暂无内容') + '\n\n\n'
  })
  
  // #ifdef H5
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = (novel.value.title || '小说') + '.txt'
  a.click()
  URL.revokeObjectURL(url)
  uni.showToast({ title: '导出成功', icon: 'success' })
  // #endif
  
  // #ifdef MP-WEIXIN
  uni.setClipboardData({
    data: content,
    success: () => {
      uni.showToast({ title: '内容已复制到剪贴板', icon: 'success' })
    }
  })
  // #endif
}

// 复制全文
const copyAllContent = () => {
  if (!novel.value || chapters.value.length === 0) {
    uni.showToast({ title: '暂无内容可复制', icon: 'none' })
    return
  }
  
  let content = novel.value.title + '\n\n'
  chapters.value.forEach((chapter, index) => {
    content += '第' + (index + 1) + '章 ' + (chapter.title || '无标题') + '\n\n'
    content += (chapter.content || '') + '\n\n'
  })
  
  uni.setClipboardData({
    data: content,
    success: () => {
      uni.showToast({ title: '已复制到剪贴板', icon: 'success' })
    }
  })
}

// 编辑章节
const editChapter = (chapter) => {
  novelStore.setCurrentChapter(chapter)
  uni.navigateTo({ url: '/pages/editor/index?chapterId=' + chapter.id })
}

// 确认删除
const confirmDelete = () => {
  uni.showModal({
    title: '确认删除',
    content: '确定要删除这部作品吗？此操作不可恢复',
    success: (res) => {
      if (res.confirm) {
        novelStore.removeNovel(novel.value.id)
        uni.showToast({ title: '删除成功', icon: 'success' })
        setTimeout(() => {
          uni.navigateBack()
        }, 1500)
      }
    }
  })
}

onMounted(async () => {
  // 确保用户已登录
  if (!userStore.isLoggedIn) {
    userStore.login()
  }
  // 加载章节列表 - 优先从作品的 chapters 数组获取
  if (novel.value?.id) {
    if (novel.value.chapters && novel.value.chapters.length > 0) {
      // 从作品的 chapters 数组同步到 chapterList
      novelStore.setChapterList(novel.value.chapters)
    } else {
      // 尝试从后端获取
      try {
        const res = await getChapterList(novel.value.id)
        if (res.success) {
          novelStore.setChapterList(res.data || [])
        }
      } catch (e) {
        console.log('加载章节列表失败:', e)
      }
    }
  }
})
</script>

<style lang="scss" scoped>
.novel-detail-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 120rpx;
}

// 顶部信息
.novel-header {
  position: relative;
  
  .header-bg {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 400rpx;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  }
  
  .header-content {
    position: relative;
    padding: 80rpx 30rpx 30rpx;
    display: flex;
    gap: 30rpx;
    
    .back-btn {
      position: absolute;
      top: 60rpx;
      left: 30rpx;
      width: 60rpx;
      height: 60rpx;
      background: rgba(255,255,255,0.2);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      
      text {
        font-size: 32rpx;
        color: #ffffff;
      }
    }
    
    .novel-cover {
      width: 200rpx;
      height: 280rpx;
      border-radius: 16rpx;
      overflow: hidden;
      flex-shrink: 0;
      box-shadow: 0 8rpx 24rpx rgba(0,0,0,0.2);
      
      image {
        width: 100%;
        height: 100%;
      }
    }
    
    .cover-default {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      
      text {
        color: #ffffff;
        font-size: 28rpx;
        text-align: center;
        padding: 20rpx;
      }
    }
    
    .novel-info {
      flex: 1;
      padding-top: 160rpx;
      
      .novel-title {
        font-size: 36rpx;
        font-weight: 700;
        color: #ffffff;
        margin-bottom: 16rpx;
      }
      
      .novel-meta {
        display: flex;
        gap: 16rpx;
        margin-bottom: 24rpx;
        
        .novel-genre {
          font-size: 24rpx;
          color: rgba(255,255,255,0.9);
          background: rgba(255,255,255,0.2);
          padding: 6rpx 16rpx;
          border-radius: 20rpx;
        }
        
        .novel-status {
          font-size: 24rpx;
          padding: 6rpx 16rpx;
          border-radius: 20rpx;
          
          &.ongoing {
            background: rgba(82, 196, 26, 0.2);
            color: #52c41a;
          }
          
          &.completed {
            background: rgba(74, 144, 226, 0.2);
            color: #4A90E2;
          }
          
          &.draft {
            background: rgba(153, 153, 153, 0.2);
            color: #ffffff;
          }
        }
      }
      
      .novel-stats {
        display: flex;
        gap: 30rpx;
        
        .stat-item {
          display: flex;
          flex-direction: column;
          
          .stat-value {
            font-size: 32rpx;
            font-weight: 600;
            color: #ffffff;
          }
          
          .stat-label {
            font-size: 24rpx;
            color: rgba(255,255,255,0.7);
          }
        }
      }
    }
  }
}

// 功能入口
.feature-grid {
  display: flex;
  padding: 30rpx;
  gap: 24rpx;
  margin-top: -20rpx;
  
  .feature-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12rpx;
    background: #ffffff;
    border-radius: 16rpx;
    padding: 24rpx 16rpx;
    box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.05);
    
    .feature-icon {
      width: 80rpx;
      height: 80rpx;
      border-radius: 20rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      
      text {
        font-size: 36rpx;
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
    
    .feature-name {
      font-size: 24rpx;
      color: #333333;
    }
  }
}

// 章节列表
.chapter-section {
  padding: 0 30rpx;
  
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20rpx;
    
    .section-title {
      font-size: 32rpx;
      font-weight: 600;
      color: #333333;
    }
    
    .add-chapter {
      display: flex;
      align-items: center;
      gap: 8rpx;
      font-size: 28rpx;
      color: #4A90E2;
      
      text:first-child {
        font-size: 36rpx;
        font-weight: bold;
      }
    }
  }
  
  .chapter-list {
    background: #ffffff;
    border-radius: 16rpx;
    overflow: hidden;
    
    .chapter-item {
      padding: 30rpx;
      border-bottom: 1rpx solid #f0f0f0;
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      &:last-child {
        border-bottom: none;
      }
      
      .chapter-info {
        flex: 1;
        
        .chapter-number {
          display: block;
          font-size: 24rpx;
          color: #999999;
          margin-bottom: 8rpx;
        }
        
        .chapter-title {
          display: block;
          font-size: 30rpx;
          color: #333333;
        }
      }
      
      .chapter-meta {
        text-align: right;
        
        .chapter-words {
          display: block;
          font-size: 24rpx;
          color: #666666;
          margin-bottom: 4rpx;
        }
        
        .chapter-time {
          display: block;
          font-size: 22rpx;
          color: #999999;
        }
      }
    }
  }
  
  .empty-chapters {
    background: #ffffff;
    border-radius: 16rpx;
    padding: 80rpx 0;
    text-align: center;
    
    .empty-icon {
      display: block;
      font-size: 80rpx;
      margin-bottom: 20rpx;
    }
    
    .empty-text {
      display: block;
      font-size: 30rpx;
      color: #333333;
      margin-bottom: 12rpx;
    }
    
    .empty-hint {
      display: block;
      font-size: 26rpx;
      color: #999999;
    }
  }
}

// 简介
.synopsis-section {
  padding: 30rpx;
  
  .section-header {
    margin-bottom: 20rpx;
    
    .section-title {
      font-size: 32rpx;
      font-weight: 600;
      color: #333333;
    }
  }
  
  .synopsis-content {
    background: #ffffff;
    border-radius: 16rpx;
    padding: 30rpx;
    
    text {
      font-size: 28rpx;
      color: #666666;
      line-height: 1.8;
    }
  }
}
</style>
