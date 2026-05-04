<template>
  <view class="characters-page">
    <!-- 顶部导航 -->
    <view class="header">
      <view class="header-top">
        <view class="back-btn" @click="goBack">
          <text>←</text>
        </view>
        <text class="header-title">角色管理</text>
        <view class="add-btn" @click="showAddModal = true">
          <text>+ 添加</text>
        </view>
      </view>
      <!-- Tab切换 -->
      <view class="tab-bar">
        <view 
          class="tab-item" 
          :class="{ active: currentTab === 'list' }"
          @click="currentTab = 'list'"
        >
          <text>角色列表</text>
        </view>
        <view 
          class="tab-item" 
          :class="{ active: currentTab === 'relation' }"
          @click="currentTab = 'relation'"
        >
          <text>关系图谱</text>
        </view>
      </view>
    </view>

    <!-- 角色列表 -->
    <view class="character-list" v-if="currentTab === 'list'">
      <view 
        v-for="(char, index) in characterList" 
        :key="index"
        class="character-card"
      >
        <view class="card-header">
          <view class="char-avatar" :style="{ background: char.color }">
            <text>{{ char.name.charAt(0) }}</text>
          </view>
          <view class="char-info">
            <text class="char-name">{{ char.name }}</text>
            <text class="char-role">{{ char.role }}</text>
          </view>
          <view class="card-actions">
            <text class="edit-btn" @click="editChar(index)">编辑</text>
            <text class="delete-btn" @click="deleteChar(index)">删除</text>
          </view>
        </view>
        
        <view class="char-details">
          <view class="detail-item">
            <text class="detail-label">性格</text>
            <text class="detail-value">{{ char.personality }}</text>
          </view>
          <view class="detail-item">
            <text class="detail-label">背景</text>
            <text class="detail-value">{{ char.background }}</text>
          </view>
        </view>
        
        <view class="char-tags" v-if="char.tags && char.tags.length > 0">
          <text 
            v-for="tag in char.tags" 
            :key="tag" 
            class="tag"
          >{{ tag }}</text>
        </view>

        <!-- 角色关系 -->
        <view class="char-relations" v-if="char.relations && char.relations.length > 0">
          <text class="relations-title">人物关系</text>
          <view class="relation-list">
            <view 
              v-for="(rel, rIndex) in char.relations" 
              :key="rIndex"
              class="relation-item"
            >
              <text class="relation-name">{{ rel.name }}</text>
              <text class="relation-type">{{ rel.type }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 空状态 -->
      <view class="empty-state" v-if="characterList.length === 0">
        <text class="empty-icon">👤</text>
        <text class="empty-text">还没有角色设定</text>
        <text class="empty-hint">点击右上角添加你的角色</text>
      </view>
    </view>

    <!-- 关系图谱 -->
    <view class="relation-graph" v-if="currentTab === 'relation'">
      <view class="graph-container" v-if="characterList.length > 0">
        <!-- 中心角色 -->
        <view class="graph-center">
          <view class="center-node" :style="{ background: characterList[0]?.color }">
            <text>{{ characterList[0]?.name?.charAt(0) }}</text>
          </view>
          <text class="center-name">{{ characterList[0]?.name }}</text>
        </view>
        
        <!-- 关系连线和节点 -->
        <view class="graph-nodes">
          <view 
            v-for="(char, index) in characterList.slice(1)" 
            :key="index"
            class="node-item"
            :style="{ '--angle': (index * (360 / (characterList.length - 1))) + 'deg' }"
          >
            <view class="relation-line"></view>
            <view class="node-card" @click="showRelationDetail(characterList[0], char)">
              <view class="node-avatar" :style="{ background: char.color }">
                <text>{{ char.name.charAt(0) }}</text>
              </view>
              <text class="node-name">{{ char.name }}</text>
              <text class="node-role">{{ char.role }}</text>
              <text class="node-relation" v-if="getRelation(characterList[0].name, char.name)">
                {{ getRelation(characterList[0].name, char.name) }}
              </text>
            </view>
          </view>
        </view>
        
        <!-- 关系说明 -->
        <view class="graph-legend">
          <text class="legend-title">关系说明</text>
          <view class="legend-items">
            <view class="legend-item" v-for="(rel, index) in allRelations" :key="index">
              <view class="legend-line"></view>
              <text class="legend-text">{{ rel.from }} → {{ rel.to }}: {{ rel.type }}</text>
            </view>
          </view>
          <view class="empty-legend" v-if="allRelations.length === 0">
            <text>暂无关系设定，请在角色中添加关系</text>
          </view>
        </view>
        
        <!-- 添加关系按钮 -->
        <view class="add-relation-btn" @click="showAddRelationModal = true">
          <text>+ 添加关系</text>
        </view>
      </view>
      
      <!-- 空状态 -->
      <view class="empty-state" v-else>
        <text class="empty-icon">🔗</text>
        <text class="empty-text">还没有角色</text>
        <text class="empty-hint">请先添加角色才能查看关系图</text>
      </view>
    </view>

    <!-- 添加/编辑弹窗 -->
    <view class="modal-overlay" v-if="showAddModal" @click="showAddModal = false">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">{{ isEditing ? '编辑角色' : '添加角色' }}</text>
          <text class="modal-close" @click="showAddModal = false">×</text>
        </view>
        
        <scroll-view scroll-y class="modal-body">
          <view class="form-item">
            <text class="form-label">角色名称</text>
            <input 
              class="form-input" 
              v-model="currentForm.name"
              placeholder="输入角色名称"
            />
          </view>
          
          <view class="form-item">
            <text class="form-label">角色定位</text>
            <view class="role-selector">
              <view 
                v-for="role in roleOptions" 
                :key="role"
                class="role-item"
                :class="{ active: currentForm.role === role }"
                @click="currentForm.role = role"
              >
                <text>{{ role }}</text>
              </view>
            </view>
          </view>
          
          <view class="form-item">
            <text class="form-label">性格特点</text>
            <input 
              class="form-input" 
              v-model="currentForm.personality"
              placeholder="例如：外冷内热、重情重义"
            />
          </view>
          
          <view class="form-item">
            <text class="form-label">背景故事</text>
            <textarea 
              class="form-textarea" 
              v-model="currentForm.background"
              placeholder="描述角色的背景故事..."
              :auto-height="true"
            />
          </view>
          
          <view class="form-item">
            <text class="form-label">特殊能力</text>
            <textarea 
              class="form-textarea" 
              v-model="currentForm.ability"
              placeholder="描述角色的特殊能力..."
              :auto-height="true"
            />
          </view>
          
          <view class="form-item">
            <text class="form-label">标签（用逗号分隔）</text>
            <input 
              class="form-input" 
              v-model="currentForm.tagsStr"
              placeholder="例如：天才,废柴逆袭,剑修"
            />
          </view>
        </scroll-view>
        
        <view class="modal-footer">
          <view class="cancel-btn" @click="showAddModal = false">
            <text>取消</text>
          </view>
          <view class="confirm-btn" @click="saveCharacter">
            <text>保存</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 添加关系弹窗 -->
    <view class="modal-overlay" v-if="showAddRelationModal" @click="showAddRelationModal = false">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">添加角色关系</text>
          <text class="modal-close" @click="showAddRelationModal = false">×</text>
        </view>
        
        <scroll-view scroll-y class="modal-body">
          <view class="form-item">
            <text class="form-label">角色A</text>
            <picker :value="relationForm.indexA" :range="characterNames" @change="onCharAChange">
              <view class="picker-value">
                {{ characterNames[relationForm.indexA] || '请选择' }}
                <text class="picker-arrow">▼</text>
              </view>
            </picker>
          </view>
          
          <view class="form-item">
            <text class="form-label">关系类型</text>
            <view class="role-selector">
              <view 
                v-for="type in relationTypes" 
                :key="type"
                class="role-item"
                :class="{ active: relationForm.type === type }"
                @click="relationForm.type = type"
              >
                <text>{{ type }}</text>
              </view>
            </view>
          </view>
          
          <view class="form-item">
            <text class="form-label">角色B</text>
            <picker :value="relationForm.indexB" :range="characterNames" @change="onCharBChange">
              <view class="picker-value">
                {{ characterNames[relationForm.indexB] || '请选择' }}
                <text class="picker-arrow">▼</text>
              </view>
            </picker>
          </view>
        </scroll-view>
        
        <view class="modal-footer">
          <view class="cancel-btn" @click="showAddRelationModal = false">
            <text>取消</text>
          </view>
          <view class="confirm-btn" @click="addRelation">
            <text>添加</text>
          </view>
        </view>
      </view>
    </view>

    <!-- AI生成按钮 -->
    <view class="ai-generate-btn" @click="generateByAI">
      <text class="ai-icon">🤖</text>
      <text class="ai-text">AI生成角色</text>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useNovelStore } from '../../stores/novel.js'

const novelStore = useNovelStore()

// 返回
const goBack = () => {
  uni.navigateBack()
}

// 当前Tab
const currentTab = ref('list')

// 角色定位选项
const roleOptions = ['主角', '女主', '配角', '反派', '导师', '神秘人物', '龙套']

// 关系类型
const relationTypes = ['情侣', '夫妻', '亲人', '师徒', '朋友', '敌人', '对手', '上下级']

// 角色颜色
const avatarColors = [
  'linear-gradient(135deg, #667eea, #764ba2)',
  'linear-gradient(135deg, #f093fb, #f5576c)',
  'linear-gradient(135deg, #4facfe, #00f2fe)',
  'linear-gradient(135deg, #43e97b, #38f9d7)',
  'linear-gradient(135deg, #fa709a, #fee140)',
  'linear-gradient(135deg, #a18cd1, #fbc2eb)'
]

// 角色列表
const characterList = ref([])

// 角色名称列表（用于picker）
const characterNames = computed(() => characterList.value.map(c => c.name))

// 所有关系
const allRelations = computed(() => {
  const relations = []
  characterList.value.forEach(char => {
    if (char.relations) {
      char.relations.forEach(rel => {
        relations.push({
          from: char.name,
          to: rel.name,
          type: rel.type
        })
      })
    }
  })
  return relations
})

// 添加关系弹窗
const showAddRelationModal = ref(false)
const relationForm = reactive({
  indexA: 0,
  indexB: 1,
  type: '朋友'
})

// 角色A选择
const onCharAChange = (e) => {
  relationForm.indexA = e.detail.value
}

// 角色B选择
const onCharBChange = (e) => {
  relationForm.indexB = e.detail.value
}

// 获取关系
const getRelation = (fromName, toName) => {
  const char = characterList.value.find(c => c.name === fromName)
  if (char && char.relations) {
    const rel = char.relations.find(r => r.name === toName)
    return rel?.type || ''
  }
  return ''
}

// 添加关系
const addRelation = () => {
  const charA = characterList.value[relationForm.indexA]
  const charB = characterList.value[relationForm.indexB]
  
  if (!charA || !charB) {
    uni.showToast({ title: '请选择角色', icon: 'none' })
    return
  }
  
  if (relationForm.indexA === relationForm.indexB) {
    uni.showToast({ title: '不能选择同一个角色', icon: 'none' })
    return
  }
  
  // 添加双向关系
  if (!charA.relations) charA.relations = []
  if (!charB.relations) charB.relations = []
  
  // 检查是否已存在
  const exists = charA.relations.some(r => r.name === charB.name)
  if (!exists) {
    charA.relations.push({ name: charB.name, type: relationForm.type })
    charB.relations.push({ name: charA.name, type: relationForm.type })
  }
  
  // 保存到作品
  saveCharactersToNovel()
  
  showAddRelationModal.value = false
  uni.showToast({ title: '关系添加成功', icon: 'success' })
}

// 显示关系详情
const showRelationDetail = (charA, charB) => {
  const relation = getRelation(charA.name, charB.name)
  uni.showModal({
    title: `${charA.name} 与 ${charB.name}`,
    content: relation ? `关系：${relation}` : '暂无关系设定',
    showCancel: false
  })
}

// 弹窗控制
const showAddModal = ref(false)
const isEditing = ref(false)
const editIndex = ref(-1)

// 表单数据
const currentForm = reactive({
  name: '',
  role: '主角',
  personality: '',
  background: '',
  ability: '',
  tagsStr: ''
})

// 编辑
const editChar = (index) => {
  isEditing.value = true
  editIndex.value = index
  const char = characterList.value[index]
  currentForm.name = char.name
  currentForm.role = char.role
  currentForm.personality = char.personality
  currentForm.background = char.background
  currentForm.ability = char.ability || ''
  currentForm.tagsStr = (char.tags || []).join(',')
  showAddModal.value = true
}

// 删除
const deleteChar = (index) => {
  uni.showModal({
    title: '确认删除',
    content: '确定要删除这个角色吗？',
    success: (res) => {
      if (res.confirm) {
        characterList.value.splice(index, 1)
        saveToLocal()
      }
    }
  })
}

// 保存
const saveCharacter = () => {
  if (!currentForm.name) {
    uni.showToast({ title: '请输入角色名称', icon: 'none' })
    return
  }
  
  const newChar = {
    name: currentForm.name,
    role: currentForm.role,
    personality: currentForm.personality || '待设定',
    background: currentForm.background || '待设定',
    ability: currentForm.ability,
    tags: currentForm.tagsStr ? currentForm.tagsStr.split(',').map(t => t.trim()).filter(t => t) : [],
    color: avatarColors[characterList.value.length % avatarColors.length],
    relations: []
  }
  
  if (isEditing.value) {
    newChar.color = characterList.value[editIndex.value].color
    newChar.relations = characterList.value[editIndex.value].relations || []
    characterList.value[editIndex.value] = newChar
  } else {
    characterList.value.push(newChar)
  }
  
  saveToLocal()
  showAddModal.value = false
  resetForm()
}

// 重置表单
const resetForm = () => {
  currentForm.name = ''
  currentForm.role = '主角'
  currentForm.personality = ''
  currentForm.background = ''
  currentForm.ability = ''
  currentForm.tagsStr = ''
  isEditing.value = false
  editIndex.value = -1
}

// 保存到本地
const saveToLocal = () => {
  const novelId = novelStore.currentNovel?.id
  if (novelId) {
    uni.setStorageSync(`characters_${novelId}`, characterList.value)
    // 同时保存到作品
    novelStore.updateNovel(novelId, { characters: characterList.value })
  }
}

// 保存角色到作品（关系图用）
const saveCharactersToNovel = () => {
  const novelId = novelStore.currentNovel?.id
  if (novelId) {
    novelStore.updateNovel(novelId, { characters: characterList.value })
    uni.setStorageSync(`characters_${novelId}`, characterList.value)
  }
}

// 从本地加载
const loadFromLocal = () => {
  const novelId = novelStore.currentNovel?.id
  if (novelId) {
    // 优先从作品加载
    const novel = novelStore.novelList.find(n => n.id === novelId)
    if (novel && novel.characters && novel.characters.length > 0) {
      characterList.value = novel.characters
    } else {
      const data = uni.getStorageSync(`characters_${novelId}`)
      if (data && data.length > 0) {
        characterList.value = data
      }
    }
  }
}

// AI生成
const generateByAI = () => {
  uni.navigateTo({ url: '/pages/ai-generate/index?tab=character' })
}

onMounted(() => {
  loadFromLocal()
})
</script>

<style lang="scss" scoped>
.characters-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 120rpx;
}

.header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 60rpx 30rpx 0;
  
  .header-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20rpx;
    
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
  
  .tab-bar {
    display: flex;
    gap: 0;
    
    .tab-item {
      flex: 1;
      padding: 20rpx;
      text-align: center;
      font-size: 28rpx;
      color: rgba(255,255,255,0.7);
      border-bottom: 4rpx solid transparent;
      
      &.active {
        color: #ffffff;
        border-bottom-color: #ffffff;
        font-weight: 600;
      }
    }
  }
}

.character-list {
  padding: 30rpx;
}

.character-card {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.05);
  
  .card-header {
    display: flex;
    align-items: center;
    margin-bottom: 20rpx;
    
    .char-avatar {
      width: 80rpx;
      height: 80rpx;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 20rpx;
      
      text {
        font-size: 36rpx;
        font-weight: 600;
        color: #ffffff;
      }
    }
    
    .char-info {
      flex: 1;
      
      .char-name {
        display: block;
        font-size: 32rpx;
        font-weight: 600;
        color: #333333;
        margin-bottom: 4rpx;
      }
      
      .char-role {
        display: block;
        font-size: 24rpx;
        color: #4A90E2;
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
  
  .char-details {
    margin-bottom: 16rpx;
    
    .detail-item {
      display: flex;
      margin-bottom: 12rpx;
      
      .detail-label {
        font-size: 24rpx;
        color: #999999;
        width: 80rpx;
        flex-shrink: 0;
      }
      
      .detail-value {
        font-size: 26rpx;
        color: #666666;
        flex: 1;
      }
    }
  }
  
  .char-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 12rpx;
    margin-bottom: 16rpx;
    
    .tag {
      padding: 6rpx 16rpx;
      background: #f0f5ff;
      border-radius: 20rpx;
      font-size: 22rpx;
      color: #4A90E2;
    }
  }
  
  .char-relations {
    padding-top: 16rpx;
    border-top: 1rpx solid #f0f0f0;
    
    .relations-title {
      display: block;
      font-size: 24rpx;
      color: #999999;
      margin-bottom: 12rpx;
    }
    
    .relation-list {
      display: flex;
      flex-wrap: wrap;
      gap: 12rpx;
      
      .relation-item {
        display: flex;
        align-items: center;
        gap: 8rpx;
        padding: 8rpx 16rpx;
        background: #fff7e6;
        border-radius: 20rpx;
        
        .relation-name {
          font-size: 24rpx;
          color: #333333;
        }
        
        .relation-type {
          font-size: 20rpx;
          color: #fa8c16;
        }
      }
    }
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
  max-height: 85vh;
  background: #ffffff;
  border-radius: 24rpx;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  
  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 30rpx;
    border-bottom: 1rpx solid #f0f0f0;
    flex-shrink: 0;
    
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
    flex: 1;
    overflow-y: auto;
  }
  
  .modal-footer {
    display: flex;
    padding: 20rpx 30rpx 30rpx;
    gap: 20rpx;
    flex-shrink: 0;
    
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
    min-height: 160rpx;
    padding: 24rpx;
    background: #f8f8f8;
    border-radius: 12rpx;
    font-size: 28rpx;
    color: #333333;
    line-height: 1.6;
  }
}

.role-selector {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  
  .role-item {
    padding: 14rpx 28rpx;
    background: #f8f8f8;
    border-radius: 30rpx;
    border: 2rpx solid transparent;
    
    &.active {
      border-color: #4A90E2;
      background: rgba(74, 144, 226, 0.1);
    }
    
    text {
      font-size: 26rpx;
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

// 关系图谱
.relation-graph {
  padding: 30rpx;
  
  .graph-container {
    background: #ffffff;
    border-radius: 20rpx;
    padding: 40rpx 30rpx;
    box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.05);
  }
  
  .graph-center {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-bottom: 40rpx;
    
    .center-node {
      width: 120rpx;
      height: 120rpx;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 12rpx;
      box-shadow: 0 8rpx 24rpx rgba(0,0,0,0.2);
      
      text {
        font-size: 48rpx;
        color: #ffffff;
        font-weight: 600;
      }
    }
    
    .center-name {
      font-size: 32rpx;
      font-weight: 600;
      color: #333333;
    }
  }
  
  .graph-nodes {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 24rpx;
    margin-bottom: 40rpx;
    
    .node-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      
      .node-card {
        background: #f8f9fa;
        border-radius: 16rpx;
        padding: 20rpx;
        text-align: center;
        min-width: 160rpx;
        border: 2rpx solid #e5e5e5;
        
        .node-avatar {
          width: 64rpx;
          height: 64rpx;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 12rpx;
          
          text {
            font-size: 28rpx;
            color: #ffffff;
            font-weight: 600;
          }
        }
        
        .node-name {
          display: block;
          font-size: 26rpx;
          font-weight: 500;
          color: #333333;
          margin-bottom: 4rpx;
        }
        
        .node-role {
          display: block;
          font-size: 22rpx;
          color: #999999;
          margin-bottom: 8rpx;
        }
        
        .node-relation {
          display: block;
          font-size: 20rpx;
          color: #4A90E2;
          background: rgba(74, 144, 226, 0.1);
          padding: 4rpx 12rpx;
          border-radius: 8rpx;
        }
      }
    }
  }
  
  .graph-legend {
    background: #f8f9fa;
    border-radius: 12rpx;
    padding: 24rpx;
    
    .legend-title {
      display: block;
      font-size: 28rpx;
      font-weight: 600;
      color: #333333;
      margin-bottom: 16rpx;
    }
    
    .legend-items {
      display: flex;
      flex-wrap: wrap;
      gap: 12rpx;
      
      .legend-item {
        display: flex;
        align-items: center;
        gap: 8rpx;
        
        .legend-line {
          width: 40rpx;
          height: 4rpx;
          background: #4A90E2;
        }
        
        .legend-text {
          font-size: 24rpx;
          color: #666666;
        }
      }
    }
    
    .empty-legend {
      text-align: center;
      padding: 20rpx;
      
      text {
        font-size: 26rpx;
        color: #999999;
      }
    }
  }
  
  .add-relation-btn {
    margin-top: 24rpx;
    padding: 24rpx;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 12rpx;
    text-align: center;
    
    text {
      font-size: 28rpx;
      color: #ffffff;
      font-weight: 500;
    }
  }
}

// Picker样式
.picker-value {
  height: 88rpx;
  padding: 0 24rpx;
  background: #f8f8f8;
  border-radius: 12rpx;
  font-size: 28rpx;
  color: #333333;
  display: flex;
  align-items: center;
  justify-content: space-between;
  
  .picker-arrow {
    font-size: 24rpx;
    color: #999999;
  }
}
</style>
