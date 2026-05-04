<template>
  <view class="editor-page">
    <!-- 编辑器工具栏 -->
    <view class="editor-toolbar">
      <view class="toolbar-left">
        <text class="back-btn" @click="goBack">取消</text>
      </view>
      <view class="toolbar-title">
        <text>{{ isNewChapter ? '新建章节' : '编辑章节' }}</text>
      </view>
      <view class="toolbar-right">
        <text class="save-btn" @click="saveContent">保存</text>
      </view>
    </view>

    <!-- 章节标题 -->
    <view class="chapter-title-input">
      <input 
        class="title-input" 
        v-model="chapterTitle"
        placeholder="输入章节标题"
        placeholder-class="placeholder"
      />
    </view>

    <!-- 富文本编辑器 -->
    <view class="editor-container">
      <textarea 
        class="content-editor" 
        v-model="content"
        placeholder="开始创作..."
        placeholder-class="placeholder"
        :auto-height="true"
        :focus="isFocus"
        @focus="onFocus"
        @blur="onBlur"
      />
    </view>

    <!-- AI辅助工具 -->
    <view class="ai-tools" :class="{ show: showTools }">
      <view class="tools-header">
        <text class="tools-title">AI辅助</text>
        <text class="tools-close" @click="showTools = false">×</text>
      </view>
      <view class="tools-grid">
        <view class="tool-item" @click="aiPolish">
          <text class="tool-icon">✨</text>
          <text class="tool-name">润色</text>
        </view>
        <view class="tool-item" @click="aiExpand">
          <text class="tool-icon">📝</text>
          <text class="tool-name">扩写</text>
        </view>
        <view class="tool-item" @click="aiShorten">
          <text class="tool-icon">✂️</text>
          <text class="tool-name">精简</text>
        </view>
        <view class="tool-item" @click="aiContinue">
          <text class="tool-icon">🔄</text>
          <text class="tool-name">续写</text>
        </view>
      </view>
    </view>

    <!-- 底部操作栏 -->
    <view class="bottom-bar">
      <view class="word-count">
        <text>{{ wordCount }}</text>
        <text class="unit">字</text>
      </view>
      <view class="ai-btn" @click="showTools = !showTools">
        <text class="ai-icon">🤖</text>
        <text class="ai-text">AI辅助</text>
      </view>
    </view>

    <!-- 保存成功提示 -->
    <view class="save-toast" :class="{ show: showToast }">
      <text>保存成功</text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useNovelStore } from '../../stores/novel.js'
import { polishContent, generateContinue } from '../../api/ai.js'
import { createChapter, updateChapter } from '../../api/novel.js'
import { useUserStore } from '../../stores/user.js'

const novelStore = useNovelStore()
const userStore = useUserStore()

// 章节标题
const chapterTitle = ref('')

// 内容
const content = ref('')

// 是否是新章节
const isNewChapter = ref(true)

// 是否聚焦
const isFocus = ref(false)

// 显示AI工具
const showTools = ref(false)

// 显示保存提示
const showToast = ref(false)

// 计算字数
const wordCount = computed(() => {
  return content.value.replace(/\s/g, '').length
})

// 获取页面参数
onMounted(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = currentPage.options || {}
  
  if (options.content) {
    // 从AI生成页面跳转过来
    content.value = decodeURIComponent(options.content)
  }
  
  if (options.chapterId) {
    // 编辑现有章节
    isNewChapter.value = false
    const chapter = novelStore.currentChapter
    if (chapter) {
      chapterTitle.value = chapter.title || ''
      content.value = chapter.content || ''
    }
  }
  
  if (options.novelId) {
    isNewChapter.value = true
    novelStore.setCurrentNovel(novelStore.novelList.find(n => n.id === options.novelId) || novelStore.currentNovel)
  }
  if (!userStore.isLoggedIn) {
    userStore.login()
  }
})

// 返回
const goBack = () => {
  if (content.value || chapterTitle.value) {
    uni.showModal({
      title: '提示',
      content: '有未保存的内容，确定要退出吗？',
      success: (res) => {
        if (res.confirm) {
          uni.navigateBack()
        }
      }
    })
  } else {
    uni.navigateBack()
  }
}

// 保存内容
const saveContent = () => {
  if (!chapterTitle.value) {
    uni.showToast({ title: '请输入章节标题', icon: 'none' })
    return
  }
  
  if (!content.value) {
    uni.showToast({ title: '请输入内容', icon: 'none' })
    return
  }
  
  // 保存到store和后端
  const chapterData = {
    title: chapterTitle.value,
    content: content.value,
    wordCount: wordCount.value,
    updatedAt: Date.now()
  }
  
  if (isNewChapter.value) {
    const newChapter = { id: Date.now().toString(), ...chapterData, createdAt: Date.now() }
    novelStore.addChapter(newChapter)
    // 同步到后端
    const novelId = novelStore.currentNovel?.id
    if (novelId) {
      createChapter(novelId, chapterData).catch(() => {})
    }
  } else {
    const chapterId = novelStore.currentChapter?.id
    novelStore.updateChapter(chapterId, chapterData)
    // 同步到后端
    if (chapterId) {
      updateChapter(chapterId, chapterData).catch(() => {})
    }
  }
  
  showToast.value = true
  setTimeout(() => { showToast.value = false }, 2000)
  uni.showToast({ title: '保存成功', icon: 'success' })
}

// 聚焦
const onFocus = () => {
  isFocus.value = true
}

// 失焦
const onBlur = () => {
  isFocus.value = false
}

// AI润色

// AI扩写

// AI精简

// AI续写

const aiPolish = async () => {
  if (!content.value) {
    uni.showToast({ title: '请先输入内容', icon: 'none' })
    return
  }
  uni.showLoading({ title: 'AI润色中...', mask: true })
  try {
    const res = await polishContent({ content: content.value, instruction: '优化语言表达，提升写作质量' })
    if (res.success) {
      content.value = res.data
      uni.showToast({ title: '润色完成', icon: 'success' })
    } else {
      uni.showToast({ title: res.message || 'AI调用失败', icon: 'none' })
    }
  } catch (e) {
    uni.showToast({ title: 'AI调用失败', icon: 'none' })
  } finally {
    uni.hideLoading()
    showTools.value = false
  }
}

const aiExpand = async () => {
  if (!content.value) {
    uni.showToast({ title: '请先输入内容', icon: 'none' })
    return
  }
  uni.showLoading({ title: 'AI扩写中...', mask: true })
  try {
    const res = await generateContinue({ content: content.value, direction: '扩写当前内容，增加更多细节和描写' })
    if (res.success) {
      content.value = content.value + String.fromCharCode(10,10) + res.data
      uni.showToast({ title: '扩写完成', icon: 'success' })
    } else {
      uni.showToast({ title: res.message || 'AI调用失败', icon: 'none' })
    }
  } catch (e) {
    uni.showToast({ title: 'AI调用失败', icon: 'none' })
  } finally {
    uni.hideLoading()
    showTools.value = false
  }
}

const aiShorten = async () => {
  if (!content.value) {
    uni.showToast({ title: '请先输入内容', icon: 'none' })
    return
  }
  uni.showLoading({ title: 'AI精简中...', mask: true })
  try {
    const res = await polishContent({ content: content.value, instruction: '精简文字，去除冗余，保留核心剧情' })
    if (res.success) {
      content.value = res.data
      uni.showToast({ title: '精简完成', icon: 'success' })
    } else {
      uni.showToast({ title: res.message || 'AI调用失败', icon: 'none' })
    }
  } catch (e) {
    uni.showToast({ title: 'AI调用失败', icon: 'none' })
  } finally {
    uni.hideLoading()
    showTools.value = false
  }
}

const aiContinue = () => {
  if (!content.value) {
    uni.showToast({ title: '请先输入内容', icon: 'none' })
    return
  }
  
  uni.__aiGenerateOptions = { type: 'continue', content: content.value }
  uni.switchTab({ url: '/pages/ai-generate/index' })
}
</script>

<style lang="scss" scoped>
.editor-page {
  min-height: 100vh;
  background: #ffffff;
  display: flex;
  flex-direction: column;
}

// 工具栏
.editor-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 88rpx;
  padding: 0 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
  
  .back-btn,
  .save-btn {
    font-size: 30rpx;
    color: #4A90E2;
    padding: 10rpx 0;
  }
  
  .toolbar-title {
    font-size: 32rpx;
    font-weight: 600;
    color: #333333;
  }
}

// 章节标题
.chapter-title-input {
  padding: 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
  
  .title-input {
    font-size: 36rpx;
    font-weight: 600;
    color: #333333;
    
    .placeholder {
      color: #cccccc;
    }
  }
}

// 编辑器
.editor-container {
  flex: 1;
  padding: 30rpx;
  
  .content-editor {
    width: 100%;
    min-height: 600rpx;
    font-size: 32rpx;
    line-height: 2;
    color: #333333;
    
    .placeholder {
      color: #cccccc;
      font-size: 32rpx;
    }
  }
}

// AI工具
.ai-tools {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #ffffff;
  border-radius: 24rpx 24rpx 0 0;
  padding: 30rpx;
  padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
  box-shadow: 0 -4rpx 20rpx rgba(0,0,0,0.1);
  transform: translateY(100%);
  transition: transform 0.3s;
  
  &.show {
    transform: translateY(0);
  }
  
  .tools-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 30rpx;
    
    .tools-title {
      font-size: 30rpx;
      font-weight: 600;
      color: #333333;
    }
    
    .tools-close {
      font-size: 48rpx;
      color: #999999;
      line-height: 1;
    }
  }
  
  .tools-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20rpx;
    
    .tool-item {
      background: #f8f9fa;
      border-radius: 16rpx;
      padding: 30rpx 16rpx;
      text-align: center;
      
      .tool-icon {
        display: block;
        font-size: 48rpx;
        margin-bottom: 12rpx;
      }
      
      .tool-name {
        display: block;
        font-size: 26rpx;
        color: #666666;
      }
    }
  }
}

// 底部栏
.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 100rpx;
  padding: 0 30rpx;
  padding-bottom: env(safe-area-inset-bottom);
  background: #ffffff;
  border-top: 1rpx solid #f0f0f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  .word-count {
    display: flex;
    align-items: baseline;
    gap: 4rpx;
    
    text:first-child {
      font-size: 32rpx;
      font-weight: 600;
      color: #4A90E2;
    }
    
    .unit {
      font-size: 24rpx;
      color: #999999;
    }
  }
  
  .ai-btn {
    display: flex;
    align-items: center;
    gap: 8rpx;
    padding: 16rpx 30rpx;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 30rpx;
    
    .ai-icon {
      font-size: 32rpx;
    }
    
    .ai-text {
      font-size: 28rpx;
      color: #ffffff;
    }
  }
}

// 保存提示
.save-toast {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) scale(0);
  background: rgba(0,0,0,0.7);
  color: #ffffff;
  padding: 30rpx 60rpx;
  border-radius: 12rpx;
  font-size: 28rpx;
  transition: transform 0.3s;
  z-index: 999;
  
  &.show {
    transform: translate(-50%, -50%) scale(1);
  }
}
</style>
