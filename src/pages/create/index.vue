<template>
  <view class="create-page">
    <view class="page-header">
      <text class="page-title">创建新作品</text>
      <text class="page-subtitle">开始你的创作之旅</text>
    </view>

    <view class="form-container">
      <!-- 作品基本信息 -->
      <view class="form-section">
        <view class="section-title">基本信息</view>
        
        <!-- 作品名称 -->
        <view class="form-item">
          <text class="form-label required">作品名称</text>
          <input 
            class="form-input" 
            v-model="formData.title"
            placeholder="给你的小说起个响亮的名字"
            maxlength="30"
          />
          <text class="char-count">{{ formData.title.length }}/30</text>
        </view>
        
        <!-- 类型选择 -->
        <view class="form-item">
          <text class="form-label required">作品类型</text>
          <view class="genre-grid">
            <view 
              v-for="genre in genreList" 
              :key="genre.id"
              class="genre-card"
              :class="{ selected: formData.genre === genre.id }"
              @click="selectGenre(genre.id)"
            >
              <text class="genre-icon">{{ genre.icon }}</text>
              <text class="genre-name">{{ genre.name }}</text>
            </view>
          </view>
        </view>
        
        <!-- 作品简介 -->
        <view class="form-item">
          <text class="form-label">作品简介</text>
          <textarea 
            class="form-textarea" 
            v-model="formData.synopsis"
            placeholder="简要介绍一下你的故事..."
            maxlength="500"
            :auto-height="true"
          />
          <text class="char-count">{{ formData.synopsis.length }}/500</text>
        </view>
      </view>

      <!-- AI辅助生成 -->
      <view class="form-section">
        <view class="section-title">
          <text>AI辅助设定</text>
          <text class="section-tip">可选填，使用AI帮你完善设定</text>
        </view>
        
        <view class="form-item">
          <text class="form-label">故事主题</text>
          <input 
            class="form-input" 
            v-model="formData.theme"
            placeholder="例如：废物流逆袭、星际探险"
          />
        </view>
        
        <view class="form-item">
          <text class="form-label">预计字数</text>
          <view class="input-with-unit">
            <input 
              class="form-input" 
              type="number"
              v-model="formData.targetWordCount"
              placeholder="50"
            />
            <text class="unit">万字</text>
          </view>
        </view>
        
        <view class="form-item">
          <text class="form-label">风格偏好</text>
          <view class="style-chips">
            <view 
              v-for="style in styleOptions" 
              :key="style"
              class="style-chip"
              :class="{ selected: formData.styles.includes(style) }"
              @click="toggleStyle(style)"
            >
              {{ style }}
            </view>
          </view>
        </view>
      </view>

      <!-- 高级设置 -->
      <view class="form-section">
        <view class="section-title">高级设置</view>
        
        <view class="form-item">
          <text class="form-label">主角名称</text>
          <input 
            class="form-input" 
            v-model="formData.mainCharacter"
            placeholder="小说的主角叫什么名字"
          />
        </view>
        
        <view class="form-item">
          <text class="form-label">世界观设定</text>
          <textarea 
            class="form-textarea" 
            v-model="formData.worldSetting"
            placeholder="描述故事发生的世界背景..."
            :auto-height="true"
          />
        </view>
      </view>

      <!-- 操作按钮 -->
      <view class="action-buttons">
        <view class="btn-create" @click="createNovel">
          <text class="btn-icon">✨</text>
          <text class="btn-text">创建作品</text>
        </view>
        <view class="btn-create-ai" @click="createWithAI">
          <text class="btn-icon">🤖</text>
          <text class="btn-text">AI辅助创建</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { GENRE_LIST } from '../../utils/ai-prompt.js'
import { useNovelStore } from '../../stores/novel.js'
import { useUserStore } from '../../stores/user.js'

const novelStore = useNovelStore()
const userStore = useUserStore()

// 类型列表
const genreList = GENRE_LIST

// 风格选项
const styleOptions = [
  '热血', '搞笑', '悬疑', '浪漫', '黑暗', '轻松', 
  '治愈', '异能', '穿越', '系统流', '凡人流', '退婚流'
]

// 表单数据
const formData = reactive({
  title: '',
  genre: '',
  synopsis: '',
  theme: '',
  targetWordCount: 50,
  styles: [],
  mainCharacter: '',
  worldSetting: ''
})

// 选择类型
const selectGenre = (genreId) => {
  formData.genre = genreId
}

// 切换风格
const toggleStyle = (style) => {
  const index = formData.styles.indexOf(style)
  if (index > -1) {
    formData.styles.splice(index, 1)
  } else {
    if (formData.styles.length < 3) {
      formData.styles.push(style)
    } else {
      uni.showToast({ title: '最多选择3个风格', icon: 'none' })
    }
  }
}

// 创建作品
const createNovel = () => {
  if (!formData.title) {
    uni.showToast({ title: '请输入作品名称', icon: 'none' })
    return
  }
  if (!formData.genre) {
    uni.showToast({ title: '请选择作品类型', icon: 'none' })
    return
  }
  
  // 创建新作品
  const newNovel = {
    id: Date.now().toString(),
    title: formData.title,
    genre: formData.genre,
    synopsis: formData.synopsis,
    theme: formData.theme,
    targetWordCount: formData.targetWordCount,
    styles: formData.styles,
    mainCharacter: formData.mainCharacter,
    worldSetting: formData.worldSetting,
    status: 'draft',
    wordCount: 0,
    chapters: [],
    characters: [],
    outline: '',
    createdAt: Date.now()
  }
  
  novelStore.addNovel(newNovel)
  novelStore.setCurrentNovel(newNovel)
  
  uni.showModal({
    title: '创建成功',
    content: '是否进入AI创作流程？',
    confirmText: '开始AI创作',
    cancelText: '稍后再创作',
    success: (res) => {
      if (res.confirm) {
        // 跳转到AI创作，从角色设定开始（角色是核心）
        uni.__aiGenerateOptions = { 
          type: 'character', 
          genre: formData.genre, 
          theme: formData.theme || formData.title,
          novelId: newNovel.id
        }
        uni.switchTab({ url: '/pages/ai-generate/index' })
      } else {
        uni.navigateBack()
      }
    }
  })
}

// AI辅助创建
const createWithAI = () => {
  if (!formData.title) {
    uni.showToast({ title: '请输入作品名称', icon: 'none' })
    return
  }
  if (!formData.genre) {
    uni.showToast({ title: '请选择作品类型', icon: 'none' })
    return
  }
  
  // 先创建作品
  const newNovel = {
    id: Date.now().toString(),
    title: formData.title,
    genre: formData.genre,
    synopsis: formData.synopsis,
    theme: formData.theme,
    targetWordCount: formData.targetWordCount,
    styles: formData.styles,
    mainCharacter: formData.mainCharacter,
    worldSetting: formData.worldSetting,
    status: 'draft',
    wordCount: 0,
    chapters: [],
    characters: [],
    outline: '',
    createdAt: Date.now()
  }
  
  novelStore.addNovel(newNovel)
  novelStore.setCurrentNovel(newNovel)
  
  // 跳转到AI创作，从角色设定开始
  uni.__aiGenerateOptions = { 
    type: 'character', 
    genre: formData.genre, 
    theme: formData.theme || formData.title,
    novelId: newNovel.id
  }
  uni.switchTab({ url: '/pages/ai-generate/index' })
}
</script>

<style lang="scss" scoped>
.create-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 120rpx;
}

.page-header {
  background: linear-gradient(135deg, #4A90E2 0%, #67A6FF 100%);
  padding: 40rpx 30rpx;
  
  .page-title {
    display: block;
    font-size: 36rpx;
    font-weight: 600;
    color: #ffffff;
  }
  
  .page-subtitle {
    display: block;
    font-size: 26rpx;
    color: rgba(255,255,255,0.8);
    margin-top: 8rpx;
  }
}

.form-container {
  padding: 30rpx;
}

.form-section {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.05);
  
  .section-title {
    font-size: 30rpx;
    font-weight: 600;
    color: #333333;
    margin-bottom: 30rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
    
    .section-tip {
      font-size: 24rpx;
      font-weight: normal;
      color: #999999;
    }
  }
  
  .form-item {
    margin-bottom: 30rpx;
    position: relative;
    
    &:last-child {
      margin-bottom: 0;
    }
    
    .form-label {
      display: block;
      font-size: 28rpx;
      color: #666666;
      margin-bottom: 16rpx;
      
      &.required::after {
        content: ' *';
        color: #ff4d4f;
      }
    }
    
    .form-input {
      width: 100%;
      height: 88rpx;
      padding: 0 30rpx;
      background: #f8f8f8;
      border-radius: 12rpx;
      font-size: 28rpx;
      color: #333333;
    }
    
    .form-textarea {
      width: 100%;
      min-height: 200rpx;
      padding: 24rpx;
      background: #f8f8f8;
      border-radius: 12rpx;
      font-size: 28rpx;
      color: #333333;
      line-height: 1.6;
    }
    
    .char-count {
      position: absolute;
      right: 20rpx;
      bottom: 16rpx;
      font-size: 24rpx;
      color: #999999;
    }
    
    .input-with-unit {
      display: flex;
      align-items: center;
      gap: 16rpx;
      
      .form-input {
        flex: 1;
      }
      
      .unit {
        font-size: 28rpx;
        color: #666666;
      }
    }
  }
}

// 类型选择
.genre-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16rpx;
  
  .genre-card {
    padding: 24rpx 16rpx;
    background: #f8f8f8;
    border-radius: 12rpx;
    text-align: center;
    border: 2rpx solid transparent;
    transition: all 0.3s;
    
    &.selected {
      border-color: #4A90E2;
      background: rgba(74, 144, 226, 0.1);
      
      .genre-name {
        color: #4A90E2;
      }
    }
    
    .genre-icon {
      display: block;
      font-size: 40rpx;
      margin-bottom: 8rpx;
    }
    
    .genre-name {
      display: block;
      font-size: 24rpx;
      color: #666666;
    }
  }
}

// 风格选择
.style-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  
  .style-chip {
    padding: 12rpx 24rpx;
    background: #f8f8f8;
    border-radius: 30rpx;
    font-size: 26rpx;
    color: #666666;
    border: 2rpx solid transparent;
    transition: all 0.3s;
    
    &.selected {
      border-color: #52c41a;
      background: rgba(82, 196, 26, 0.1);
      color: #52c41a;
    }
  }
}

// 操作按钮
.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  
  .btn-create {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16rpx;
    height: 96rpx;
    background: linear-gradient(135deg, #4A90E2 0%, #67A6FF 100%);
    border-radius: 48rpx;
    
    .btn-icon {
      font-size: 36rpx;
    }
    
    .btn-text {
      font-size: 32rpx;
      font-weight: 500;
      color: #ffffff;
    }
  }
  
  .btn-create-ai {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16rpx;
    height: 96rpx;
    background: #ffffff;
    border: 2rpx solid #4A90E2;
    border-radius: 48rpx;
    
    .btn-icon {
      font-size: 36rpx;
    }
    
    .btn-text {
      font-size: 32rpx;
      font-weight: 500;
      color: #4A90E2;
    }
  }
}
</style>
