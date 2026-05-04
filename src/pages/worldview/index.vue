<template>
  <view class="worldview-page">
    <!-- 顶部导航 -->
    <view class="header">
      <view class="header-top">
        <view class="back-btn" @click="goBack">
          <text>←</text>
        </view>
        <text class="header-title">世界观管理</text>
        <view class="add-btn" @click="showAddModal = true">
          <text>+ 添加</text>
        </view>
      </view>
    </view>

    <!-- 世界观列表 -->
    <view class="worldview-list">
      <view 
        v-for="(item, index) in worldviewList" 
        :key="index"
        class="worldview-card"
      >
        <view class="card-header">
          <text class="card-icon">{{ item.icon }}</text>
          <view class="card-info">
            <text class="card-title">{{ item.title }}</text>
            <text class="card-type">{{ item.type }}</text>
          </view>
          <view class="card-actions">
            <text class="edit-btn" @click="editItem(index)">编辑</text>
            <text class="delete-btn" @click="deleteItem(index)">删除</text>
          </view>
        </view>
        <text class="card-content">{{ item.content }}</text>
      </view>

      <!-- 空状态 -->
      <view class="empty-state" v-if="worldviewList.length === 0">
        <text class="empty-icon">🌍</text>
        <text class="empty-text">还没有世界观设定</text>
        <text class="empty-hint">点击右上角添加你的世界观</text>
      </view>
    </view>

    <!-- 添加/编辑弹窗 -->
    <view class="modal-overlay" v-if="showAddModal" @click="showAddModal = false">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">{{ isEditing ? '编辑世界观' : '添加世界观' }}</text>
          <text class="modal-close" @click="showAddModal = false">×</text>
        </view>
        
        <view class="modal-body">
          <view class="form-item">
            <text class="form-label">分类</text>
            <view class="type-selector">
              <view 
                v-for="type in typeOptions" 
                :key="type.value"
                class="type-item"
                :class="{ active: currentForm.type === type.value }"
                @click="currentForm.type = type.value"
              >
                <text class="type-icon">{{ type.icon }}</text>
                <text class="type-name">{{ type.label }}</text>
              </view>
            </view>
          </view>
          
          <view class="form-item">
            <text class="form-label">标题</text>
            <input 
              class="form-input" 
              v-model="currentForm.title"
              placeholder="例如：修仙等级体系"
            />
          </view>
          
          <view class="form-item">
            <text class="form-label">详细描述</text>
            <textarea 
              class="form-textarea" 
              v-model="currentForm.content"
              placeholder="描述你的世界观设定..."
              :auto-height="true"
            />
          </view>
        </view>
        
        <view class="modal-footer">
          <view class="cancel-btn" @click="showAddModal = false">
            <text>取消</text>
          </view>
          <view class="confirm-btn" @click="saveWorldview">
            <text>保存</text>
          </view>
        </view>
      </view>
    </view>

    <!-- AI生成按钮 -->
    <view class="ai-generate-btn" @click="generateByAI">
      <text class="ai-icon">🤖</text>
      <text class="ai-text">AI生成世界观</text>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useNovelStore } from '../../stores/novel.js'

const novelStore = useNovelStore()

// 返回
const goBack = () => {
  uni.navigateBack()
}

// 类型选项
const typeOptions = [
  { value: 'world', label: '世界背景', icon: '🌍' },
  { value: 'power', label: '力量体系', icon: '⚡' },
  { value: 'geography', label: '地理环境', icon: '🏔️' },
  { value: 'faction', label: '势力分布', icon: '⚔️' },
  { value: 'history', label: '历史背景', icon: '📜' },
  { value: 'rule', label: '特殊规则', icon: '📐' }
]

// 世界观列表
const worldviewList = ref([
  {
    icon: '🌍',
    title: '修仙世界背景',
    type: '世界背景',
    content: '这是一个以灵气为基础的修仙世界，分为凡人界、修仙界、仙界三大层次。凡人界灵气稀薄，修仙者通过吸收灵气修炼，突破境界后可飞升至更高层次的世界。'
  },
  {
    icon: '⚡',
    title: '修仙等级体系',
    type: '力量体系',
    content: '炼气期 → 筑基期 → 金丹期 → 元婴期 → 化神期 → 合体期 → 大乘期 → 渡劫期 → 仙人。每个大境界分为初期、中期、后期、大圆满四个小境界。'
  }
])

// 弹窗控制
const showAddModal = ref(false)
const isEditing = ref(false)
const editIndex = ref(-1)

// 表单数据
const currentForm = reactive({
  type: 'world',
  title: '',
  content: ''
})

// 编辑
const editItem = (index) => {
  isEditing.value = true
  editIndex.value = index
  const item = worldviewList.value[index]
  currentForm.type = typeOptions.find(t => t.label === item.type)?.value || 'world'
  currentForm.title = item.title
  currentForm.content = item.content
  showAddModal.value = true
}

// 删除
const deleteItem = (index) => {
  uni.showModal({
    title: '确认删除',
    content: '确定要删除这个世界观设定吗？',
    success: (res) => {
      if (res.confirm) {
        worldviewList.value.splice(index, 1)
        saveToLocal()
      }
    }
  })
}

// 保存
const saveWorldview = () => {
  if (!currentForm.title) {
    uni.showToast({ title: '请输入标题', icon: 'none' })
    return
  }
  if (!currentForm.content) {
    uni.showToast({ title: '请输入内容', icon: 'none' })
    return
  }
  
  const typeInfo = typeOptions.find(t => t.value === currentForm.type)
  const newItem = {
    icon: typeInfo.icon,
    title: currentForm.title,
    type: typeInfo.label,
    content: currentForm.content
  }
  
  if (isEditing.value) {
    worldviewList.value[editIndex.value] = newItem
  } else {
    worldviewList.value.push(newItem)
  }
  
  saveToLocal()
  showAddModal.value = false
  resetForm()
}

// 重置表单
const resetForm = () => {
  currentForm.type = 'world'
  currentForm.title = ''
  currentForm.content = ''
  isEditing.value = false
  editIndex.value = -1
}

// 保存到本地
const saveToLocal = () => {
  const novelId = novelStore.currentNovel?.id
  if (novelId) {
    uni.setStorageSync(`worldview_${novelId}`, worldviewList.value)
  }
}

// 从本地加载
const loadFromLocal = () => {
  const novelId = novelStore.currentNovel?.id
  if (novelId) {
    const data = uni.getStorageSync(`worldview_${novelId}`)
    if (data && data.length > 0) {
      worldviewList.value = data
    }
  }
}

// AI生成
const generateByAI = () => {
  uni.showToast({ title: 'AI生成功能开发中', icon: 'none' })
}

onMounted(() => {
  loadFromLocal()
})
</script>

<style lang="scss" scoped>
.worldview-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 120rpx;
}

.header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 60rpx 30rpx 30rpx;
  
  .header-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    
    .back-btn {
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
    
    .header-title {
      font-size: 36rpx;
      font-weight: 600;
      color: #ffffff;
    }
    
    .add-btn {
      padding: 10rpx 24rpx;
      background: rgba(255,255,255,0.2);
      border-radius: 30rpx;
      
      text {
        font-size: 26rpx;
        color: #ffffff;
      }
    }
  }
}

.worldview-list {
  padding: 30rpx;
}

.worldview-card {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.05);
  
  .card-header {
    display: flex;
    align-items: center;
    margin-bottom: 20rpx;
    
    .card-icon {
      font-size: 40rpx;
      margin-right: 16rpx;
    }
    
    .card-info {
      flex: 1;
      
      .card-title {
        display: block;
        font-size: 30rpx;
        font-weight: 600;
        color: #333333;
        margin-bottom: 4rpx;
      }
      
      .card-type {
        display: block;
        font-size: 24rpx;
        color: #999999;
      }
    }
    
    .card-actions {
      display: flex;
      gap: 16rpx;
      
      .edit-btn, .delete-btn {
        font-size: 24rpx;
        padding: 8rpx 16rpx;
        border-radius: 20rpx;
      }
      
      .edit-btn {
        color: #4A90E2;
        background: rgba(74, 144, 226, 0.1);
      }
      
      .delete-btn {
        color: #ff4d4f;
        background: rgba(255, 77, 79, 0.1);
      }
    }
  }
  
  .card-content {
    font-size: 28rpx;
    color: #666666;
    line-height: 1.8;
  }
}

.empty-state {
  padding: 100rpx 0;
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

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}

.modal-content {
  width: 90%;
  max-height: 80vh;
  background: #ffffff;
  border-radius: 24rpx;
  overflow: hidden;
  
  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 30rpx;
    border-bottom: 1rpx solid #f0f0f0;
    
    .modal-title {
      font-size: 32rpx;
      font-weight: 600;
      color: #333333;
    }
    
    .modal-close {
      font-size: 48rpx;
      color: #999999;
      line-height: 1;
    }
  }
  
  .modal-body {
    padding: 30rpx;
    max-height: 60vh;
    overflow-y: auto;
  }
  
  .modal-footer {
    display: flex;
    padding: 20rpx 30rpx 30rpx;
    gap: 20rpx;
    
    .cancel-btn, .confirm-btn {
      flex: 1;
      height: 88rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 44rpx;
      font-size: 30rpx;
    }
    
    .cancel-btn {
      background: #f5f5f5;
      color: #666666;
    }
    
    .confirm-btn {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: #ffffff;
    }
  }
}

.form-item {
  margin-bottom: 24rpx;
  
  .form-label {
    display: block;
    font-size: 28rpx;
    color: #333333;
    margin-bottom: 16rpx;
    font-weight: 500;
  }
  
  .form-input {
    width: 100%;
    height: 88rpx;
    padding: 0 24rpx;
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
}

.type-selector {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  
  .type-item {
    display: flex;
    align-items: center;
    gap: 8rpx;
    padding: 16rpx 24rpx;
    background: #f8f8f8;
    border-radius: 30rpx;
    border: 2rpx solid transparent;
    
    &.active {
      border-color: #4A90E2;
      background: rgba(74, 144, 226, 0.1);
    }
    
    .type-icon {
      font-size: 28rpx;
    }
    
    .type-name {
      font-size: 24rpx;
      color: #333333;
    }
  }
}

.ai-generate-btn {
  position: fixed;
  bottom: 40rpx;
  left: 30rpx;
  right: 30rpx;
  height: 96rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16rpx;
  box-shadow: 0 8rpx 24rpx rgba(102, 126, 234, 0.4);
  
  .ai-icon {
    font-size: 36rpx;
  }
  
  .ai-text {
    font-size: 32rpx;
    font-weight: 500;
    color: #ffffff;
  }
}
</style>
