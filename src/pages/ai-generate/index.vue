<template>
  <view class="ai-generate-page">
    <!-- 顶部导航 -->
    <view class="header">
      <text class="header-title">AI智能创作</text>
      <text class="header-subtitle">让AI帮你激发灵感</text>
    </view>

    <!-- 作品选择器 -->
    <view class="novel-selector" @click="showNovelPicker = true">
      <view class="selector-left">
        <text class="selector-icon">📖</text>
        <view class="selector-info">
          <text class="selector-label">当前作品</text>
          <text class="selector-value">{{ currentNovel ? currentNovel.title : '请选择作品' }}</text>
        </view>
      </view>
      <text class="selector-arrow">▼</text>
    </view>

    <!-- 无作品提示 -->
    <view class="no-novel-tip" v-if="!currentNovel && novelList.length === 0">
      <view class="tip-icon">📝</view>
      <text class="tip-title">还没有作品</text>
      <text class="tip-desc">请先创建一部作品，再开始AI创作</text>
      <view class="tip-btn" @click="goToCreate">
        <text>立即创建</text>
      </view>
    </view>

    <!-- 创作流程引导 -->
    <view class="workflow-section" v-if="currentNovel">
      <view class="workflow-title">
        <text>{{ currentNovel.title }}</text>
        <text class="workflow-step">{{ stepNames[currentStep] }}</text>
      </view>
      <view class="workflow-steps">
        <view 
          v-for="(step, index) in steps" 
          :key="index"
          class="step-item"
          :class="{ 
            active: currentStep === index, 
            completed: isStepCompleted(index),
            locked: isStepLocked(index)
          }"
          @click="handleStepClick(index)"
        >
          <view class="step-number">
            <text v-if="isStepCompleted(index)">✓</text>
            <text v-else-if="isStepLocked(index)">🔒</text>
            <text v-else>{{ index + 1 }}</text>
          </view>
          <text class="step-name">{{ step.name }}</text>
        </view>
      </view>
    </view>

    <!-- 功能选择 -->
    <view class="function-tabs" v-if="currentNovel">
      <view 
        v-for="(tab, index) in tabs" 
        :key="tab.id"
        class="tab-item"
        :class="{ 
          active: currentTab === tab.id,
          locked: isStepLocked(index)
        }"
        @click="handleTabClick(index)"
      >
        <text class="tab-icon">{{ isStepLocked(index) ? '🔒' : tab.icon }}</text>
        <text class="tab-name">{{ tab.name }}</text>
      </view>
    </view>

    <!-- 作品选择弹窗 -->
    <view class="modal-overlay" v-if="showNovelPicker" @click="showNovelPicker = false">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">选择作品</text>
          <text class="modal-close" @click="showNovelPicker = false">×</text>
        </view>
        <scroll-view scroll-y class="modal-body">
          <view 
            v-for="novel in novelList" 
            :key="novel.id"
            class="novel-option"
            :class="{ active: formData.novelId === novel.id }"
            @click="selectNovel(novel)"
          >
            <view class="novel-icon">{{ getGenreIcon(novel.genre) }}</view>
            <view class="novel-info">
              <text class="novel-name">{{ novel.title }}</text>
              <text class="novel-genre">{{ getGenreName(novel.genre) }}</text>
            </view>
            <text class="novel-check" v-if="formData.novelId === novel.id">✓</text>
          </view>
          <view class="empty-novels" v-if="novelList.length === 0">
            <text>暂无作品，请先创建</text>
          </view>
        </scroll-view>
        <view class="modal-footer">
          <view class="create-btn" @click="goToCreate">
            <text>+ 创建新作品</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 表单区域 -->
    <view class="form-section">
      <!-- 步骤1：角色设定 -->
      <view v-if="currentTab === 'character'" class="form-card">
        <view class="form-title">角色设定</view>
        <view class="form-desc">先设定角色，故事围绕角色展开</view>
        
        <!-- 已添加的角色列表 -->
        <view class="character-list" v-if="characterList.length > 0">
          <view 
            v-for="(char, index) in characterList" 
            :key="index"
            class="character-item"
          >
            <view class="char-header">
              <view class="char-avatar" :style="{ background: getCharColor(index) }">
                {{ char.name ? char.name.charAt(0) : '?' }}
              </view>
              <view class="char-info">
                <text class="char-name">{{ char.name || '未命名' }}</text>
                <text class="char-role">{{ char.role || '未设定' }}</text>
              </view>
              <view class="char-actions">
                <text class="edit-btn" @click="editChar(index)">编辑</text>
                <text class="delete-btn" @click="deleteChar(index)">删除</text>
              </view>
            </view>
            <text class="char-personality" v-if="char.personality">{{ char.personality }}</text>
          </view>
        </view>
        
        <!-- 添加/编辑角色表单 -->
        <view class="add-char-form">
          <view class="form-item">
            <text class="form-label">角色名称</text>
            <input 
              class="form-input" 
              v-model="charForm.name"
              placeholder="给角色起个名字"
            />
          </view>
          
          <view class="form-item">
            <text class="form-label">角色定位</text>
            <view class="role-selector">
              <view 
                v-for="role in roleOptions" 
                :key="role"
                class="role-item"
                :class="{ active: charForm.role === role }"
                @click="charForm.role = role"
              >
                <text>{{ role }}</text>
              </view>
            </view>
          </view>
          
          <view class="form-item">
            <text class="form-label">性格特点</text>
            <input 
              class="form-input" 
              v-model="charForm.personality"
              placeholder="例如：外冷内热、重情重义"
            />
          </view>
          
          <view class="form-item">
            <text class="form-label">背景故事（选填）</text>
            <textarea 
              class="form-textarea" 
              v-model="charForm.background"
              placeholder="角色的背景故事、特殊能力等"
              :auto-height="true"
            />
          </view>
          
          <view class="form-row">
            <view class="add-char-btn" @click="addCharacter">
              <text>{{ editingIndex >= 0 ? '更新角色' : '添加角色' }}</text>
            </view>
            <view class="ai-char-btn" @click="generateCharacterFn">
              <text>🤖 AI生成</text>
            </view>
          </view>
        </view>
        
        <view class="generate-btn" @click="goToNextStep" v-if="characterList.length > 0">
          <text class="btn-text">下一步：生成故事大纲 →</text>
        </view>
      </view>

      <!-- 步骤2：故事大纲 -->
      <view v-if="currentTab === 'outline'" class="form-card">
        <view class="form-title">故事大纲</view>
        <view class="form-desc">生成整体故事线，而非单个章节</view>
        
        <view class="form-item">
          <text class="form-label">作品类型</text>
          <view class="genre-selector">
            <view 
              v-for="genre in genreList" 
              :key="genre.id"
              class="genre-item"
              :class="{ selected: formData.genre === genre.id }"
              @click="formData.genre = genre.id"
            >
              <text class="genre-icon">{{ genre.icon }}</text>
              <text class="genre-name">{{ genre.name }}</text>
            </view>
          </view>
        </view>
        
        <view class="form-item">
          <text class="form-label">故事主题</text>
          <input 
            class="form-input" 
            v-model="formData.theme"
            placeholder="例如：废柴逆袭、拯救世界"
          />
        </view>
        
        <view class="form-item">
          <text class="form-label">故事梗概（选填）</text>
          <textarea 
            class="form-textarea" 
            v-model="formData.storySummary"
            placeholder="简单描述你想要的故事走向"
            :auto-height="true"
          />
        </view>
        
        <view class="form-item">
          <text class="form-label">风格偏好</text>
          <input 
            class="form-input" 
            v-model="formData.style"
            placeholder="例如：热血爽文、细腻情感"
          />
        </view>
        
        <!-- 已有角色提示 -->
        <view class="info-tip" v-if="characterList.length > 0">
          <text class="tip-icon">👥</text>
          <text class="tip-text">已设定 {{ characterList.length }} 个角色，大纲将围绕他们展开</text>
        </view>
        
        <view class="generate-btn" @click="generateOutlineFn">
          <text class="btn-icon">✨</text>
          <text class="btn-text">生成故事大纲</text>
        </view>
      </view>

      <!-- 步骤3：章节规划 -->
      <view v-if="currentTab === 'chapter'" class="form-card">
        <view class="form-title">章节规划</view>
        <view class="form-desc">规划每个章节的概要，支持批量生成内容</view>
        
        <!-- 故事大纲提示 -->
        <view class="info-tip" v-if="novelOutline">
          <text class="tip-icon">📝</text>
          <text class="tip-text">已有故事大纲，将基于大纲规划章节</text>
        </view>
        
        <view class="form-item">
          <text class="form-label">计划章节数</text>
          <view class="chapter-count-selector">
            <view 
              v-for="count in chapterCountOptions" 
              :key="count"
              class="count-item"
              :class="{ active: formData.chapterCount === count }"
              @click="formData.chapterCount = count"
            >
              <text>{{ count }}章</text>
            </view>
          </view>
        </view>
        
        <view class="form-item">
          <text class="form-label">每章字数</text>
          <input 
            class="form-input" 
            type="number"
            v-model="formData.wordPerChapter"
            placeholder="2000"
          />
          <text class="form-unit">字</text>
        </view>
        
        <view class="form-item">
          <text class="form-label">特殊要求（选填）</text>
          <textarea 
            class="form-textarea" 
            v-model="formData.chapterRequirement"
            placeholder="例如：前5章要有爽点，最后一章要有反转"
            :auto-height="true"
          />
        </view>
        
        <view class="btn-row">
          <view class="generate-btn half" @click="generateChapterPlanFn">
            <text class="btn-icon">📖</text>
            <text class="btn-text">生成章节规划</text>
          </view>
          <view class="generate-btn half batch" @click="batchGenerateChapters" v-if="chapterPlanList.length > 0">
            <text class="btn-icon">⚡</text>
            <text class="btn-text">批量生成内容</text>
          </view>
        </view>
        
        <!-- 批量生成进度 -->
        <view class="batch-progress" v-if="batchGenerating">
          <view class="progress-header">
            <text class="progress-title">批量生成中...</text>
            <text class="progress-count">{{ batchCurrent }}/{{ batchTotal }}</text>
          </view>
          <view class="progress-bar">
            <view class="progress-fill" :style="{ width: (batchCurrent / batchTotal * 100) + '%' }"></view>
          </view>
          <text class="progress-hint">正在生成第 {{ batchCurrent }} 章，请勿关闭页面</text>
        </view>
        
        <!-- 已生成章节列表 -->
        <view class="chapter-plan-list" v-if="chapterPlanList.length > 0">
          <view class="plan-header">
            <text class="plan-title">章节列表</text>
            <text class="plan-count">{{ chapterPlanList.filter(c => c.content).length }}/{{ chapterPlanList.length }} 章已生成</text>
          </view>
          <view 
            v-for="(chapter, index) in chapterPlanList" 
            :key="index"
            class="plan-item"
            :class="{ 'has-content': chapter.content }"
            @click="selectChapter(index)"
          >
            <view class="plan-index">{{ index + 1 }}</view>
            <view class="plan-info">
              <text class="plan-name">{{ chapter.title }}</text>
              <text class="plan-summary">{{ chapter.summary }}</text>
            </view>
            <view class="plan-status">
              <text v-if="chapter.content" class="status-done">✓</text>
              <text v-else class="status-pending">待生成</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 步骤4：章节续写 -->
      <view v-if="currentTab === 'continue'" class="form-card">
        <view class="form-title">章节续写</view>
        <view class="form-desc">选择章节，AI帮你写具体内容</view>
        
        <!-- 章节选择 -->
        <view class="chapter-selector" v-if="chapterPlanList.length > 0">
          <text class="form-label">选择要续写的章节</text>
          <scroll-view scroll-x class="chapter-scroll">
            <view 
              v-for="(chapter, index) in chapterPlanList" 
              :key="index"
              class="chapter-tag"
              :class="{ active: selectedChapterIndex === index }"
              @click="selectChapter(index)"
            >
              <text>第{{ index + 1 }}章</text>
            </view>
          </scroll-view>
        </view>
        
        <!-- 选中章节的信息 -->
        <view class="selected-chapter" v-if="selectedChapter">
          <view class="chapter-title">{{ selectedChapter.title }}</view>
          <view class="chapter-summary">{{ selectedChapter.summary }}</view>
        </view>
        
        <view class="form-item">
          <text class="form-label">续写字数</text>
          <input 
            class="form-input" 
            type="number"
            v-model="formData.continueWordCount"
            placeholder="2000"
          />
          <text class="form-unit">字</text>
        </view>
        
        <!-- 风格模仿 -->
        <view class="form-item">
          <text class="form-label">风格模仿</text>
          <view class="style-selector">
            <view 
              v-for="style in styleOptions" 
              :key="style.value"
              class="style-item"
              :class="{ active: formData.styleMode === style.value }"
              @click="formData.styleMode = style.value"
            >
              <text class="style-icon">{{ style.icon }}</text>
              <text class="style-name">{{ style.label }}</text>
            </view>
          </view>
        </view>
        
        <view class="generate-btn" @click="generateContinueFn">
          <text class="btn-icon">✍️</text>
          <text class="btn-text">开始续写</text>
        </view>
      </view>
    </view>

    <!-- 生成结果 -->
    <view class="result-section" v-if="result">
      <view class="result-header">
        <text class="result-title">生成结果</text>
        <view class="result-actions">
          <text class="action-btn" @click="copyResult">复制</text>
          <text class="action-btn action-save" @click="saveResult">保存到章节</text>
        </view>
      </view>
      <view class="result-content">
        <text class="result-text">{{ result }}</text>
      </view>
      <view class="result-footer">
        <view class="continue-btn" @click="useAsContinue" v-if="currentTab !== 'continue'">
          <text>🔄</text>
          <text>用此结果继续续写</text>
        </view>
        <view class="next-step-btn" @click="goToNextStep" v-if="currentStep < steps.length - 1">
          <text>下一步：{{ stepNames[currentStep + 1] }} →</text>
        </view>
      </view>
    </view>

    <!-- 加载状态 -->
    <view class="loading-overlay" v-if="loading">
      <view class="loading-content">
        <view class="loading-icon">🤖</view>
        <text class="loading-text">AI正在创作中...</text>
        <text class="loading-hint">请稍候，预计需要10-30秒</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import {
  GENRE_LIST,
  generateOutlinePrompt,
  generateCharacterPrompt,
  generateChapterPrompt,
  generateContinuePrompt
} from '../../utils/ai-prompt.js'
import { useNovelStore } from '../../stores/novel.js'
import { generateOutline, generateCharacter, generateChapter, generateContinue } from '../../api/ai.js'

const novelStore = useNovelStore()

// 作品列表
const novelList = computed(() => novelStore.novelList)

// 显示作品选择弹窗
const showNovelPicker = ref(false)

// 获取类型图标
const getGenreIcon = (genreId) => {
  const genre = GENRE_LIST.find(g => g.id === genreId)
  return genre?.icon || '📖'
}

// 获取类型名称
const getGenreName = (genreId) => {
  const genre = GENRE_LIST.find(g => g.id === genreId)
  return genre?.name || '未分类'
}

// 选择作品
const selectNovel = (novel) => {
  novelStore.setCurrentNovel(novel)
  formData.novelId = novel.id
  // 如果作品有类型，自动填充
  if (novel.genre) {
    formData.genre = novel.genre
  }
  if (novel.theme) {
    formData.theme = novel.theme
  }
  showNovelPicker.value = false
}

// 跳转创建作品
const goToCreate = () => {
  showNovelPicker.value = false
  uni.navigateTo({ url: '/pages/create/index' })
}

// Tab配置（按创作流程排序）
const tabs = [
  { id: 'character', name: '角色设定', icon: '👤' },
  { id: 'outline', name: '故事大纲', icon: '📝' },
  { id: 'chapter', name: '章节规划', icon: '📖' },
  { id: 'continue', name: '章节续写', icon: '✍️' }
]

// 创作流程步骤
const steps = [
  { id: 'character', name: '角色', tab: 'character' },
  { id: 'outline', name: '大纲', tab: 'outline' },
  { id: 'chapter', name: '章节', tab: 'chapter' },
  { id: 'continue', name: '续写', tab: 'continue' }
]

const stepNames = ['角色设定', '故事大纲', '章节规划', '章节续写']

// 当前Tab
const currentTab = ref('character')

// 当前步骤
const currentStep = ref(0)

// 角色列表
const characterList = ref([])

// 当前编辑的角色索引
const editingIndex = ref(-1)

// 角色表单
const charForm = reactive({
  name: '',
  role: '主角',
  personality: '',
  background: ''
})

// 角色颜色
const charColors = [
  'linear-gradient(135deg, #667eea, #764ba2)',
  'linear-gradient(135deg, #f093fb, #f5576c)',
  'linear-gradient(135deg, #4facfe, #00f2fe)',
  'linear-gradient(135deg, #43e97b, #38f9d7)',
  'linear-gradient(135deg, #fa709a, #fee140)',
  'linear-gradient(135deg, #a18cd1, #fbc2eb)'
]

// 章节规划列表
const chapterPlanList = ref([])

// 批量生成相关
const batchGenerating = ref(false)
const batchCurrent = ref(0)
const batchTotal = ref(0)

// 选中的章节索引
const selectedChapterIndex = ref(-1)

// 选中的章节
const selectedChapter = computed(() => {
  if (selectedChapterIndex.value >= 0 && selectedChapterIndex.value < chapterPlanList.value.length) {
    return chapterPlanList.value[selectedChapterIndex.value]
  }
  return null
})

// 章节数量选项
const chapterCountOptions = [5, 10, 15, 20, 30]

// 故事大纲
const novelOutline = ref('')

// 当前作品
const currentNovel = computed(() => novelStore.currentNovel)

// 类型列表
const genreList = GENRE_LIST

// 角色定位选项
const roleOptions = ['主角', '女主', '配角', '反派', '导师', '神秘人物']

// 风格模仿选项
const styleOptions = [
  { value: 'default', label: '默认风格', icon: '✨' },
  { value: 'martial', label: '武侠古风', icon: '⚔️' },
  { value: 'modern', label: '现代都市', icon: '🏙️' },
  { value: 'suspense', label: '悬疑烧脑', icon: '🔍' },
  { value: 'romantic', label: '浪漫言情', icon: '💕' },
  { value: 'funny', label: '轻松搞笑', icon: '😄' }
]

// 表单数据
const formData = reactive({
  genre: 'xianxia',
  theme: '',
  storySummary: '',
  style: '',
  chapterCount: 10,
  wordPerChapter: 2000,
  chapterRequirement: '',
  continueWordCount: 2000,
  styleMode: 'default',
  novelId: ''
})

// 生成结果
const result = ref('')

// 加载状态
const loading = ref(false)

// 当前生成类型（用于保存时判断）
const currentGenerateType = ref('')

// 处理参数（统一处理函数）
const handleOptions = () => {
  // 优先读取全局传递的参数（从首页等跳转）
  if (uni.__aiGenerateOptions) {
    const opts = uni.__aiGenerateOptions
    if (opts.type) {
      currentTab.value = opts.type
      const stepIndex = steps.findIndex(s => s.tab === opts.type)
      if (stepIndex !== -1) currentStep.value = stepIndex
    }
    if (opts.genre) formData.genre = opts.genre
    if (opts.theme) formData.theme = decodeURIComponent(opts.theme || '')
    if (opts.novelId) formData.novelId = opts.novelId
    delete uni.__aiGenerateOptions
    
    // 加载已有的角色和大纲
    if (opts.novelId) {
      loadNovelData(opts.novelId)
    }
    return true
  }
  
  // 备用：从 URL 参数读取
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = currentPage.options || {}
  if (options.type) {
    currentTab.value = options.type
    const stepIndex = steps.findIndex(s => s.tab === options.type)
    if (stepIndex !== -1) currentStep.value = stepIndex
  }
  if (options.genre) formData.genre = options.genre
  if (options.theme) formData.theme = decodeURIComponent(options.theme)
  return false
}

// 加载作品数据
const loadNovelData = (novelId) => {
  const novel = novelStore.novelList.find(n => n.id === novelId)
  if (novel) {
    // 加载角色
    if (novel.characters && novel.characters.length > 0) {
      characterList.value = [...novel.characters]
    }
    // 加载大纲
    if (novel.outline) {
      novelOutline.value = novel.outline
    }
    // 加载章节规划
    if (novel.chapterPlan && novel.chapterPlan.length > 0) {
      chapterPlanList.value = [...novel.chapterPlan]
    }
  }
}

// 跳转到指定步骤
const goToStep = (index) => {
  currentStep.value = index
  currentTab.value = steps[index].tab
  result.value = ''
}

// 下一步
const goToNextStep = () => {
  if (currentStep.value < steps.length - 1) {
    currentStep.value++
    currentTab.value = steps[currentStep.value].tab
    result.value = ''
    uni.pageScrollTo({ scrollTop: 0, duration: 300 })
  }
}

// 检查步骤是否完成
const isStepCompleted = (index) => {
  const stepId = steps[index].id
  switch (stepId) {
    case 'character':
      return characterList.value.length > 0
    case 'outline':
      return !!novelOutline.value
    case 'chapter':
      return chapterPlanList.value.length > 0
    case 'continue':
      return chapterPlanList.value.some(c => c.content)
    default:
      return false
  }
}

// 检查步骤是否锁定
const isStepLocked = (index) => {
  if (index === 0) return false // 第一步永远解锁
  // 前一步完成才能解锁当前步
  return !isStepCompleted(index - 1)
}

// 处理步骤点击
const handleStepClick = (index) => {
  if (isStepLocked(index)) {
    uni.showToast({ title: `请先完成${steps[index - 1].name}`, icon: 'none' })
    return
  }
  goToStep(index)
}

// 处理Tab点击
const handleTabClick = (index) => {
  if (!currentNovel.value) {
    uni.showToast({ title: '请先选择作品', icon: 'none' })
    return
  }
  if (isStepLocked(index)) {
    uni.showToast({ title: `请先完成${steps[index - 1].name}`, icon: 'none' })
    return
  }
  switchTab(steps[index].tab)
}

// 获取角色颜色
const getCharColor = (index) => {
  return charColors[index % charColors.length]
}

// 添加/更新角色
const addCharacter = () => {
  if (!charForm.name) {
    uni.showToast({ title: '请输入角色名称', icon: 'none' })
    return
  }
  
  const newChar = {
    name: charForm.name,
    role: charForm.role,
    personality: charForm.personality,
    background: charForm.background
  }
  
  if (editingIndex.value >= 0) {
    // 更新角色
    characterList.value[editingIndex.value] = newChar
    editingIndex.value = -1
    uni.showToast({ title: '角色已更新', icon: 'success' })
  } else {
    // 添加角色
    characterList.value.push(newChar)
    uni.showToast({ title: '角色已添加', icon: 'success' })
  }
  
  // 保存到作品
  saveCharactersToNovel()
  
  // 重置表单
  resetCharForm()
}

// 编辑角色
const editChar = (index) => {
  const char = characterList.value[index]
  charForm.name = char.name
  charForm.role = char.role
  charForm.personality = char.personality
  charForm.background = char.background || ''
  editingIndex.value = index
}

// 删除角色
const deleteChar = (index) => {
  characterList.value.splice(index, 1)
  saveCharactersToNovel()
  uni.showToast({ title: '角色已删除', icon: 'success' })
}

// 重置角色表单
const resetCharForm = () => {
  charForm.name = ''
  charForm.role = '主角'
  charForm.personality = ''
  charForm.background = ''
  editingIndex.value = -1
}

// 保存角色到作品
const saveCharactersToNovel = () => {
  const novelId = formData.novelId || currentNovel.value?.id
  if (novelId) {
    novelStore.updateNovel(novelId, { characters: characterList.value })
  }
}

// 选择章节
const selectChapter = (index) => {
  selectedChapterIndex.value = index
}

// onMounted 只执行一次
onMounted(() => {
  handleOptions()
})

// onShow 每次页面显示时执行（tabBar 页面会缓存）
onShow(() => {
  handleOptions()
})

// 切换Tab
const switchTab = (id) => {
  currentTab.value = id
  result.value = ''
}

// AI生成角色（自动填充到表单）
const generateCharacterFn = async () => {
  loading.value = true
  try {
    const res = await generateCharacter({
      name: charForm.name || '主角',
      role: charForm.role,
      personality: charForm.personality || '坚韧不拔',
      genre: formData.genre
    })
    if (res.success) {
      // 解析生成的角色信息并填充
      charForm.name = charForm.name || '主角'
      charForm.background = res.data
      uni.showToast({ title: 'AI生成成功，请补充角色信息', icon: 'success' })
    } else {
      uni.showToast({ title: res.message || '生成失败', icon: 'none' })
    }
  } catch (e) {
    uni.showToast({ title: 'AI调用失败，请检查网络', icon: 'none' })
  } finally {
    loading.value = false
  }
}

// 生成故事大纲
const generateOutlineFn = async () => {
  if (!formData.theme) {
    uni.showToast({ title: '请输入故事主题', icon: 'none' })
    return
  }
  loading.value = true
  currentGenerateType.value = 'outline'
  
  // 获取角色信息
  const characterInfo = characterList.value.length > 0 
    ? characterList.value.map(c => `${c.name}（${c.role}：${c.personality}）`).join('\n')
    : ''
  
  try {
    const res = await generateOutline({
      genre: formData.genre,
      theme: formData.theme,
      style: formData.style,
      characters: characterInfo,
      storySummary: formData.storySummary
    })
    if (res.success) {
      result.value = res.data
      novelOutline.value = res.data
      // 保存大纲到作品
      const novelId = formData.novelId || currentNovel.value?.id
      if (novelId) {
        novelStore.updateNovel(novelId, { outline: res.data })
      }
      uni.showToast({ title: '故事大纲生成成功！', icon: 'success' })
    } else {
      uni.showToast({ title: res.message || '生成失败', icon: 'none' })
    }
  } catch (e) {
    uni.showToast({ title: 'AI调用失败，请检查网络', icon: 'none' })
  } finally {
    loading.value = false
  }
}

// 生成章节规划
const generateChapterPlanFn = async () => {
  loading.value = true
  currentGenerateType.value = 'chapter'
  
  // 获取角色和大纲信息
  const characterInfo = characterList.value.length > 0 
    ? characterList.value.map(c => `${c.name}（${c.role}）`).join('、')
    : ''
  
  try {
    const res = await generateChapter({
      genre: formData.genre,
      outline: novelOutline.value || formData.storySummary,
      characters: characterInfo,
      chapterCount: formData.chapterCount,
      wordPerChapter: formData.wordPerChapter,
      requirement: formData.chapterRequirement
    })
    if (res.success) {
      result.value = res.data
      // 解析章节规划
      parseChapterPlan(res.data)
      uni.showToast({ title: '章节规划生成成功！', icon: 'success' })
    } else {
      uni.showToast({ title: res.message || '生成失败', icon: 'none' })
    }
  } catch (e) {
    uni.showToast({ title: 'AI调用失败，请检查网络', icon: 'none' })
  } finally {
    loading.value = false
  }
}

// 解析章节规划
const parseChapterPlan = (text) => {
  // 简单解析，实际可能需要更复杂的逻辑
  const chapters = []
  const lines = text.split('\n')
  let currentChapter = null
  
  for (const line of lines) {
    if (line.match(/第[一二三四五六七八九十\d]+章|Chapter \d+|^\d+[\.\、]/)) {
      if (currentChapter) {
        chapters.push(currentChapter)
      }
      currentChapter = {
        title: line.replace(/^[\d\.\、\s]+/, '').trim(),
        summary: ''
      }
    } else if (currentChapter && line.trim()) {
      currentChapter.summary += line.trim() + '\n'
    }
  }
  if (currentChapter) {
    chapters.push(currentChapter)
  }
  
  if (chapters.length > 0) {
    chapterPlanList.value = chapters
    // 保存到作品
    const novelId = formData.novelId || currentNovel.value?.id
    if (novelId) {
      novelStore.updateNovel(novelId, { chapterPlan: chapters })
    }
  }
}

// 批量生成章节内容
const batchGenerateChapters = async () => {
  if (chapterPlanList.value.length === 0) {
    uni.showToast({ title: '请先生成章节规划', icon: 'none' })
    return
  }
  
  // 找出未生成内容的章节
  const pendingChapters = chapterPlanList.value.filter(c => !c.content)
  if (pendingChapters.length === 0) {
    uni.showToast({ title: '所有章节已生成完毕', icon: 'none' })
    return
  }
  
  batchGenerating.value = true
  batchTotal.value = pendingChapters.length
  batchCurrent.value = 0
  
  // 获取角色信息
  const characterInfo = characterList.value.length > 0 
    ? characterList.value.map(c => `${c.name}（${c.role}）`).join('、')
    : ''
  
  for (let i = 0; i < chapterPlanList.value.length; i++) {
    const chapter = chapterPlanList.value[i]
    if (chapter.content) continue // 跳过已生成的
    
    batchCurrent.value++
    
    // 获取上一章内容作为参考
    let prevContent = ''
    if (i > 0 && chapterPlanList.value[i - 1].content) {
      prevContent = chapterPlanList.value[i - 1].content.slice(-500)
    }
    
    try {
      const res = await generateContinue({
        content: `章节标题：${chapter.title}\n章节概要：${chapter.summary}`,
        style: formData.styleMode,
        wordCount: parseInt(formData.wordPerChapter) || 2000,
        prevContent: prevContent,
        characters: characterInfo
      })
      
      if (res.success) {
        chapterPlanList.value[i].content = res.data
      }
    } catch (e) {
      console.log(`第${i + 1}章生成失败:`, e)
    }
  }
  
  // 保存到作品
  const novelId = formData.novelId || currentNovel.value?.id
  if (novelId) {
    novelStore.updateNovel(novelId, { chapterPlan: chapterPlanList.value })
  }
  
  batchGenerating.value = false
  uni.showToast({ title: '批量生成完成！', icon: 'success' })
}

// 章节续写
const generateContinueFn = async () => {
  if (selectedChapterIndex.value < 0) {
    uni.showToast({ title: '请先选择要续写的章节', icon: 'none' })
    return
  }
  
  const chapter = chapterPlanList.value[selectedChapterIndex.value]
  loading.value = true
  currentGenerateType.value = 'continue'
  
  // 获取上一章内容作为参考
  let prevContent = ''
  if (selectedChapterIndex.value > 0) {
    const prevChapter = chapterPlanList.value[selectedChapterIndex.value - 1]
    if (prevChapter.content) {
      prevContent = prevChapter.content.slice(-500) // 取最后500字
    }
  }
  
  try {
    const res = await generateContinue({
      content: `章节标题：${chapter.title}\n章节概要：${chapter.summary}`,
      style: formData.styleMode,
      wordCount: formData.continueWordCount,
      prevContent: prevContent
    })
    if (res.success) {
      result.value = res.data
      // 保存内容到章节
      chapterPlanList.value[selectedChapterIndex.value].content = res.data
      // 保存到作品
      const novelId = formData.novelId || currentNovel.value?.id
      if (novelId) {
        novelStore.updateNovel(novelId, { chapterPlan: chapterPlanList.value })
      }
      uni.showToast({ title: '续写成功！', icon: 'success' })
    } else {
      uni.showToast({ title: res.message || '续写失败', icon: 'none' })
    }
  } catch (e) {
    uni.showToast({ title: 'AI调用失败，请检查网络', icon: 'none' })
  } finally {
    loading.value = false
  }
}

// 复制结果
const copyResult = () => {
  uni.setClipboardData({
    data: result.value,
    success: () => {
      uni.showToast({ title: '已复制到剪贴板', icon: 'success' })
    }
  })
}

// 保存结果到编辑器
const saveResult = () => {
  const novelId = formData.novelId || currentNovel.value?.id
  if (novelId) {
    uni.navigateTo({
      url: '/pages/editor/index?novelId=' + novelId + '&content=' + encodeURIComponent(result.value)
    })
  } else {
    uni.navigateTo({
      url: '/pages/editor/index?content=' + encodeURIComponent(result.value)
    })
  }
}

// 使用结果作为续写
const useAsContinue = () => {
  // 保存到当前选中章节
  if (selectedChapterIndex.value >= 0) {
    chapterPlanList.value[selectedChapterIndex.value].content = result.value
  }
  result.value = ''
  uni.pageScrollTo({ scrollTop: 0, duration: 300 })
}
</script>

<style lang="scss" scoped>
.ai-generate-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 120rpx;
}

// 顶部导航
.header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 40rpx 30rpx;
  text-align: center;
  
  .header-title {
    display: block;
    font-size: 36rpx;
    font-weight: 600;
    color: #ffffff;
  }
  
  .header-subtitle {
    display: block;
    font-size: 26rpx;
    color: rgba(255,255,255,0.8);
    margin-top: 8rpx;
  }
}

// 作品选择器
.novel-selector {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 20rpx 30rpx;
  padding: 24rpx;
  background: #ffffff;
  border-radius: 16rpx;
  box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.05);
  
  .selector-left {
    display: flex;
    align-items: center;
    gap: 16rpx;
    
    .selector-icon {
      font-size: 40rpx;
    }
    
    .selector-info {
      .selector-label {
        display: block;
        font-size: 24rpx;
        color: #999999;
        margin-bottom: 4rpx;
      }
      
      .selector-value {
        display: block;
        font-size: 28rpx;
        color: #333333;
        font-weight: 500;
      }
    }
  }
  
  .selector-arrow {
    font-size: 24rpx;
    color: #999999;
  }
}

// 无作品提示
.no-novel-tip {
  margin: 40rpx 30rpx;
  padding: 60rpx 40rpx;
  background: #ffffff;
  border-radius: 20rpx;
  text-align: center;
  box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.05);
  
  .tip-icon {
    font-size: 80rpx;
    display: block;
    margin-bottom: 24rpx;
  }
  
  .tip-title {
    display: block;
    font-size: 32rpx;
    font-weight: 600;
    color: #333333;
    margin-bottom: 12rpx;
  }
  
  .tip-desc {
    display: block;
    font-size: 26rpx;
    color: #999999;
    margin-bottom: 32rpx;
  }
  
  .tip-btn {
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

// 创作流程引导
.workflow-section {
  background: #ffffff;
  margin: 0 30rpx 20rpx;
  border-radius: 16rpx;
  padding: 24rpx;
  box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.05);
  
  .workflow-title {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20rpx;
    
    text:first-child {
      font-size: 28rpx;
      font-weight: 600;
      color: #333333;
    }
    
    .workflow-step {
      font-size: 24rpx;
      color: #4A90E2;
    }
  }
  
  .workflow-steps {
    display: flex;
    justify-content: space-between;
    
    .step-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      flex: 1;
      position: relative;
      
      &::after {
        content: '';
        position: absolute;
        top: 20rpx;
        left: 50%;
        width: 100%;
        height: 2rpx;
        background: #e5e5e5;
        z-index: 0;
      }
      
      &:last-child::after {
        display: none;
      }
      
      .step-number {
        width: 40rpx;
        height: 40rpx;
        border-radius: 50%;
        background: #e5e5e5;
        color: #999999;
        font-size: 24rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1;
        margin-bottom: 8rpx;
      }
      
      .step-name {
        font-size: 22rpx;
        color: #999999;
      }
      
      &.active {
        .step-number {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: #ffffff;
        }
        
        .step-name {
          color: #4A90E2;
          font-weight: 500;
        }
      }
      
      &.completed {
        .step-number {
          background: #52c41a;
          color: #ffffff;
        }
        
        .step-name {
          color: #52c41a;
        }
        
        &::after {
          background: #52c41a;
        }
      }
      
      &.locked {
        opacity: 0.5;
        
        .step-number {
          background: #e5e5e5;
          color: #cccccc;
        }
        
        .step-name {
          color: #cccccc;
        }
      }
    }
  }
}

// 功能标签
.function-tabs {
  display: flex;
  padding: 0 30rpx 30rpx;
  gap: 20rpx;
  
  .tab-item {
    flex: 1;
    background: #ffffff;
    border-radius: 16rpx;
    padding: 24rpx 16rpx;
    text-align: center;
    box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.08);
    transition: all 0.3s;
    
    &.active {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      
      .tab-icon,
      .tab-name {
        color: #ffffff;
      }
    }
    
    &.locked {
      opacity: 0.5;
      background: #f5f5f5;
      
      .tab-icon,
      .tab-name {
        color: #cccccc;
      }
    }
    
    .tab-icon {
      display: block;
      font-size: 40rpx;
      margin-bottom: 8rpx;
    }
    
    .tab-name {
      display: block;
      font-size: 24rpx;
      color: #666666;
    }
  }
}

// 表单区域
.form-section {
  padding: 0 30rpx;
}

.form-card {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.05);
  
  .form-title {
    font-size: 32rpx;
    font-weight: 600;
    color: #333333;
    margin-bottom: 30rpx;
    padding-bottom: 20rpx;
    border-bottom: 2rpx solid #f0f0f0;
  }
  
  .form-item {
    margin-bottom: 30rpx;
    display: flex;
    align-items: flex-start;
    flex-wrap: wrap;
    position: relative;
    
    .form-label {
      display: block;
      width: 100%;
      font-size: 28rpx;
      color: #666666;
      margin-bottom: 16rpx;
    }
    
    .form-input {
      flex: 1;
      height: 88rpx;
      padding: 0 30rpx;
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
    
    .textarea-large {
      min-height: 240rpx;
    }
    
    .form-unit {
      position: absolute;
      right: 30rpx;
      bottom: 24rpx;
      font-size: 28rpx;
      color: #999999;
    }
  }
}

// 类型选择器
.genre-selector {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16rpx;
  
  .genre-item {
    padding: 20rpx;
    background: #f8f8f8;
    border-radius: 12rpx;
    text-align: center;
    border: 2rpx solid transparent;
    transition: all 0.3s;
    
    &.selected {
      border-color: #667eea;
      background: rgba(102, 126, 234, 0.1);
    }
    
    .genre-icon {
      display: block;
      font-size: 36rpx;
      margin-bottom: 8rpx;
    }
    
    .genre-name {
      display: block;
      font-size: 22rpx;
      color: #666666;
    }
  }
}

// Picker
.picker-value {
  height: 88rpx;
  padding: 0 30rpx;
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

// 风格选择器
.style-selector {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  
  .style-item {
    display: flex;
    align-items: center;
    gap: 8rpx;
    padding: 16rpx 24rpx;
    background: #f8f8f8;
    border-radius: 30rpx;
    border: 2rpx solid transparent;
    
    &.active {
      border-color: #667eea;
      background: rgba(102, 126, 234, 0.1);
    }
    
    .style-icon {
      font-size: 28rpx;
    }
    
    .style-name {
      font-size: 24rpx;
      color: #333333;
    }
  }
}

// 高级参数
.advanced-toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16rpx 0;
  margin-bottom: 20rpx;
  
  text {
    font-size: 26rpx;
    color: #4A90E2;
  }
  
  .toggle-icon {
    font-size: 24rpx;
  }
}

.advanced-params {
  background: #f8f9fa;
  border-radius: 12rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
  
  .slider-wrapper {
    display: flex;
    align-items: center;
    gap: 20rpx;
    
    slider {
      flex: 1;
    }
    
    .slider-value {
      font-size: 28rpx;
      color: #4A90E2;
      font-weight: 600;
      width: 60rpx;
      text-align: center;
    }
  }
  
  .form-hint {
    display: block;
    font-size: 22rpx;
    color: #999999;
    margin-top: 8rpx;
  }
}

// 生成按钮
.generate-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16rpx;
  height: 96rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 48rpx;
  margin-top: 30rpx;
  
  .btn-icon {
    font-size: 36rpx;
  }
  
  .btn-text {
    font-size: 32rpx;
    font-weight: 500;
    color: #ffffff;
  }
}

// 结果区域
.result-section {
  margin: 30rpx;
  background: #ffffff;
  border-radius: 20rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.05);
  
  .result-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 24rpx 30rpx;
    background: #f8f9fa;
    border-bottom: 1rpx solid #eee;
    
    .result-title {
      font-size: 28rpx;
      font-weight: 600;
      color: #333333;
    }
    
    .result-actions {
      display: flex;
      gap: 20rpx;
      
      .action-btn {
        font-size: 26rpx;
        color: #4A90E2;
        padding: 8rpx 20rpx;
        background: rgba(74, 144, 226, 0.1);
        border-radius: 20rpx;
        
        &.action-save {
          color: #52c41a;
          background: rgba(82, 196, 26, 0.1);
        }
      }
    }
  }
  
  .result-content {
    padding: 30rpx;
    
    .result-text {
      font-size: 28rpx;
      color: #333333;
      line-height: 2;
      white-space: pre-wrap;
    }
  }
  
  .result-footer {
    display: flex;
    flex-wrap: wrap;
    padding: 20rpx 30rpx;
    border-top: 1rpx solid #f0f0f0;
    gap: 16rpx;
    
    .continue-btn {
      flex: 1;
      min-width: 200rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8rpx;
      padding: 16rpx;
      background: #f8f9fa;
      border-radius: 12rpx;
      
      text:first-child {
        font-size: 28rpx;
      }
      
      text:last-child {
        font-size: 24rpx;
        color: #4A90E2;
      }
    }
    
    .next-step-btn {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20rpx;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 12rpx;
      margin-top: 8rpx;
      
      text {
        font-size: 28rpx;
        color: #ffffff;
        font-weight: 500;
      }
    }
  }
}

// 加载状态
.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
  
  .loading-content {
    background: #ffffff;
    border-radius: 24rpx;
    padding: 60rpx 80rpx;
    text-align: center;
    
    .loading-icon {
      font-size: 80rpx;
      display: block;
      margin-bottom: 20rpx;
      animation: pulse 1.5s infinite;
    }
    
    .loading-text {
      font-size: 32rpx;
      font-weight: 500;
      color: #333333;
      display: block;
      margin-bottom: 12rpx;
    }
    
    .loading-hint {
      font-size: 26rpx;
      color: #999999;
    }
  }
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

// 作品选择弹窗
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
  
  .modal-content {
    width: 90%;
    max-height: 70vh;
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
      flex: 1;
      max-height: 50vh;
      padding: 20rpx;
    }
    
    .modal-footer {
      padding: 20rpx 30rpx 30rpx;
      flex-shrink: 0;
      
      .create-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24rpx;
        background: #f8f9fa;
        border-radius: 12rpx;
        
        text {
          font-size: 28rpx;
          color: #4A90E2;
        }
      }
    }
  }
}

.novel-option {
  display: flex;
  align-items: center;
  padding: 24rpx;
  margin-bottom: 16rpx;
  background: #f8f9fa;
  border-radius: 12rpx;
  border: 2rpx solid transparent;
  
  &.active {
    border-color: #4A90E2;
    background: rgba(74, 144, 226, 0.1);
  }
  
  .novel-icon {
    font-size: 40rpx;
    margin-right: 16rpx;
  }
  
  .novel-info {
    flex: 1;
    
    .novel-name {
      display: block;
      font-size: 28rpx;
      color: #333333;
      font-weight: 500;
      margin-bottom: 4rpx;
    }
    
    .novel-genre {
      display: block;
      font-size: 24rpx;
      color: #999999;
    }
  }
  
  .novel-check {
    font-size: 32rpx;
    color: #4A90E2;
    font-weight: 600;
  }
}

.empty-novels {
  padding: 60rpx 0;
  text-align: center;
  
  text {
    font-size: 28rpx;
    color: #999999;
  }
}

// 表单描述
.form-desc {
  font-size: 24rpx;
  color: #999999;
  margin-bottom: 24rpx;
}

// 角色列表
.character-list {
  margin-bottom: 24rpx;
  
  .character-item {
    background: #f8f9fa;
    border-radius: 12rpx;
    padding: 20rpx;
    margin-bottom: 16rpx;
    
    .char-header {
      display: flex;
      align-items: center;
      gap: 16rpx;
      
      .char-avatar {
        width: 60rpx;
        height: 60rpx;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #ffffff;
        font-size: 28rpx;
        font-weight: 600;
      }
      
      .char-info {
        flex: 1;
        
        .char-name {
          display: block;
          font-size: 28rpx;
          font-weight: 600;
          color: #333333;
        }
        
        .char-role {
          display: block;
          font-size: 24rpx;
          color: #4A90E2;
        }
      }
      
      .char-actions {
        display: flex;
        gap: 12rpx;
        
        .edit-btn, .delete-btn {
          font-size: 24rpx;
          padding: 6rpx 16rpx;
          border-radius: 8rpx;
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
    
    .char-personality {
      display: block;
      font-size: 24rpx;
      color: #666666;
      margin-top: 12rpx;
      padding-top: 12rpx;
      border-top: 1rpx solid #e5e5e5;
    }
  }
}

// 添加角色表单
.add-char-form {
  background: #f8f9fa;
  border-radius: 12rpx;
  padding: 24rpx;
  margin-bottom: 24rpx;
}

// 角色选择器
.role-selector {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  
  .role-item {
    padding: 12rpx 24rpx;
    background: #ffffff;
    border-radius: 20rpx;
    border: 2rpx solid transparent;
    
    &.active {
      border-color: #4A90E2;
      background: rgba(74, 144, 226, 0.1);
    }
    
    text {
      font-size: 24rpx;
      color: #333333;
    }
  }
}

// 表单按钮行
.form-row {
  display: flex;
  gap: 16rpx;
  
  .add-char-btn, .ai-char-btn {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20rpx;
    border-radius: 12rpx;
    font-size: 28rpx;
  }
  
  .add-char-btn {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #ffffff;
  }
  
  .ai-char-btn {
    background: #ffffff;
    color: #4A90E2;
    border: 2rpx solid #4A90E2;
  }
}

// 信息提示
.info-tip {
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 16rpx 20rpx;
  background: #f0f5ff;
  border-radius: 12rpx;
  margin-bottom: 24rpx;
  
  .tip-icon {
    font-size: 28rpx;
  }
  
  .tip-text {
    font-size: 24rpx;
    color: #4A90E2;
  }
}

// 章节数量选择器
.chapter-count-selector {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  
  .count-item {
    padding: 12rpx 28rpx;
    background: #f8f8f8;
    border-radius: 20rpx;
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

// 章节选择器
.chapter-selector {
  margin-bottom: 24rpx;
  
  .chapter-scroll {
    white-space: nowrap;
    padding: 16rpx 0;
  }
  
  .chapter-tag {
    display: inline-block;
    padding: 12rpx 28rpx;
    margin-right: 16rpx;
    background: #f8f8f8;
    border-radius: 20rpx;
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

// 选中的章节
.selected-chapter {
  background: #f0f5ff;
  border-radius: 12rpx;
  padding: 20rpx;
  margin-bottom: 24rpx;
  
  .chapter-title {
    font-size: 28rpx;
    font-weight: 600;
    color: #333333;
    margin-bottom: 12rpx;
  }
  
  .chapter-summary {
    font-size: 24rpx;
    color: #666666;
    line-height: 1.6;
  }
}

// 风格选择器
.style-selector {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  
  .style-item {
    display: flex;
    align-items: center;
    gap: 8rpx;
    padding: 12rpx 20rpx;
    background: #f8f8f8;
    border-radius: 20rpx;
    border: 2rpx solid transparent;
    
    &.active {
      border-color: #4A90E2;
      background: rgba(74, 144, 226, 0.1);
    }
    
    .style-icon {
      font-size: 24rpx;
    }
    
    .style-name {
      font-size: 22rpx;
      color: #333333;
    }
  }
}

// 按钮行
.btn-row {
  display: flex;
  gap: 16rpx;
  
  .generate-btn.half {
    flex: 1;
    margin-top: 0;
  }
  
  .generate-btn.batch {
    background: linear-gradient(135deg, #52c41a 0%, #73d13d 100%);
  }
}

// 批量生成进度
.batch-progress {
  background: #f0f5ff;
  border-radius: 12rpx;
  padding: 24rpx;
  margin-top: 24rpx;
  
  .progress-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16rpx;
    
    .progress-title {
      font-size: 28rpx;
      font-weight: 600;
      color: #333333;
    }
    
    .progress-count {
      font-size: 28rpx;
      color: #4A90E2;
      font-weight: 600;
    }
  }
  
  .progress-bar {
    height: 16rpx;
    background: #e5e5e5;
    border-radius: 8rpx;
    overflow: hidden;
    margin-bottom: 12rpx;
    
    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #4A90E2, #67A6FF);
      border-radius: 8rpx;
      transition: width 0.3s;
    }
  }
  
  .progress-hint {
    font-size: 24rpx;
    color: #999999;
  }
}

// 章节规划列表
.chapter-plan-list {
  margin-top: 24rpx;
  
  .plan-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16rpx;
    
    .plan-title {
      font-size: 28rpx;
      font-weight: 600;
      color: #333333;
    }
    
    .plan-count {
      font-size: 24rpx;
      color: #4A90E2;
    }
  }
  
  .plan-item {
    display: flex;
    align-items: center;
    gap: 16rpx;
    padding: 20rpx;
    background: #f8f9fa;
    border-radius: 12rpx;
    margin-bottom: 12rpx;
    border: 2rpx solid transparent;
    
    &.has-content {
      border-color: #52c41a;
      background: rgba(82, 196, 26, 0.05);
    }
    
    .plan-index {
      width: 48rpx;
      height: 48rpx;
      background: #4A90E2;
      color: #ffffff;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24rpx;
      font-weight: 600;
      flex-shrink: 0;
    }
    
    .plan-info {
      flex: 1;
      min-width: 0;
      
      .plan-name {
        display: block;
        font-size: 26rpx;
        font-weight: 500;
        color: #333333;
        margin-bottom: 4rpx;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      
      .plan-summary {
        display: block;
        font-size: 22rpx;
        color: #999999;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }
    
    .plan-status {
      flex-shrink: 0;
      
      .status-done {
        font-size: 28rpx;
        color: #52c41a;
        font-weight: 600;
      }
      
      .status-pending {
        font-size: 22rpx;
        color: #999999;
      }
    }
  }
}
</style>
