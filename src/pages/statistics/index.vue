<template>
  <view class="statistics-page">
    <!-- 顶部导航 -->
    <view class="header">
      <view class="header-top">
        <view class="back-btn" @click="goBack">
          <text>←</text>
        </view>
        <text class="header-title">写作统计</text>
        <view class="placeholder"></view>
      </view>
    </view>

    <!-- 总览卡片 -->
    <view class="overview-card">
      <view class="overview-item">
        <text class="overview-value">{{ totalWords }}</text>
        <text class="overview-label">总字数</text>
      </view>
      <view class="overview-divider"></view>
      <view class="overview-item">
        <text class="overview-value">{{ totalNovels }}</text>
        <text class="overview-label">作品数</text>
      </view>
      <view class="overview-divider"></view>
      <view class="overview-item">
        <text class="overview-value">{{ totalChapters }}</text>
        <text class="overview-label">章节</text>
      </view>
    </view>

    <!-- 今日统计 -->
    <view class="section">
      <view class="section-title">今日写作</view>
      <view class="today-card">
        <view class="today-main">
          <text class="today-words">{{ todayWords }}</text>
          <text class="today-unit">字</text>
        </view>
        <view class="today-progress">
          <view class="progress-bar">
            <view class="progress-fill" :style="{ width: progressPercent + '%' }"></view>
          </view>
          <text class="progress-text">目标 {{ dailyGoal }} 字</text>
        </view>
      </view>
    </view>

    <!-- 写作日历 -->
    <view class="section">
      <view class="section-title">写作日历</view>
      <view class="calendar-card">
        <view class="calendar-header">
          <view class="calendar-nav" @click="prevMonth">
            <text>◀</text>
          </view>
          <text class="calendar-month">{{ currentYear }}年{{ currentMonth }}月</text>
          <view class="calendar-nav" @click="nextMonth">
            <text>▶</text>
          </view>
        </view>
        
        <view class="calendar-weekdays">
          <text v-for="day in weekdays" :key="day" class="weekday">{{ day }}</text>
        </view>
        
        <view class="calendar-days">
          <view 
            v-for="(day, index) in calendarDays" 
            :key="index"
            class="calendar-day"
            :class="{ 
              'has-data': day.hasData,
              'is-today': day.isToday,
              'empty': !day.date
            }"
          >
            <text class="day-number">{{ day.date }}</text>
            <view class="day-dot" v-if="day.hasData"></view>
          </view>
        </view>
      </view>
    </view>

    <!-- 最近7天趋势 -->
    <view class="section">
      <view class="section-title">最近7天</view>
      <view class="trend-card">
        <view class="trend-chart">
          <view 
            v-for="(item, index) in weekTrend" 
            :key="index"
            class="trend-bar-wrapper"
          >
            <view class="trend-bar" :style="{ height: item.height + 'rpx' }"></view>
            <text class="trend-day">{{ item.day }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 成就徽章 -->
    <view class="section">
      <view class="section-title">成就徽章</view>
      <view class="achievement-grid">
        <view 
          v-for="badge in achievements" 
          :key="badge.id"
          class="achievement-item"
          :class="{ unlocked: badge.unlocked }"
        >
          <text class="achievement-icon">{{ badge.icon }}</text>
          <text class="achievement-name">{{ badge.name }}</text>
          <text class="achievement-desc">{{ badge.desc }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useNovelStore } from '../../stores/novel.js'
import { useUserStore } from '../../stores/user.js'

const novelStore = useNovelStore()
const userStore = useUserStore()

// 返回
const goBack = () => {
  uni.navigateBack()
}

// 总字数
const totalWords = computed(() => {
  return novelStore.totalWordCount || 0
})

// 作品数
const totalNovels = computed(() => {
  return novelStore.novelCount || 0
})

// 总章节数
const totalChapters = computed(() => {
  let count = 0
  novelStore.novelList.forEach(novel => {
    count += (novel.chapters || []).length
  })
  return count
})

// 今日字数（模拟数据）
const todayWords = ref(1280)

// 每日目标
const dailyGoal = ref(2000)

// 进度百分比
const progressPercent = computed(() => {
  return Math.min(100, (todayWords.value / dailyGoal.value) * 100)
})

// 日历相关
const currentYear = ref(new Date().getFullYear())
const currentMonth = ref(new Date().getMonth() + 1)
const weekdays = ['日', '一', '二', '三', '四', '五', '六']

// 模拟写作数据
const writingData = ref({
  '2026-05-01': 1500,
  '2026-05-02': 2300,
  '2026-05-03': 800,
  '2026-05-04': 1280
})

// 日历天数
const calendarDays = computed(() => {
  const days = []
  const firstDay = new Date(currentYear.value, currentMonth.value - 1, 1)
  const lastDay = new Date(currentYear.value, currentMonth.value, 0)
  const startDay = firstDay.getDay()
  
  // 填充前面的空格
  for (let i = 0; i < startDay; i++) {
    days.push({ date: '', hasData: false, isToday: false })
  }
  
  // 填充日期
  const today = new Date()
  for (let i = 1; i <= lastDay.getDate(); i++) {
    const dateStr = `${currentYear.value}-${String(currentMonth.value).padStart(2, '0')}-${String(i).padStart(2, '0')}`
    days.push({
      date: i,
      hasData: !!writingData.value[dateStr],
      isToday: today.getFullYear() === currentYear.value && 
               today.getMonth() + 1 === currentMonth.value && 
               today.getDate() === i
    })
  }
  
  return days
})

// 上个月
const prevMonth = () => {
  if (currentMonth.value === 1) {
    currentMonth.value = 12
    currentYear.value--
  } else {
    currentMonth.value--
  }
}

// 下个月
const nextMonth = () => {
  if (currentMonth.value === 12) {
    currentMonth.value = 1
    currentYear.value++
  } else {
    currentMonth.value++
  }
}

// 最近7天趋势
const weekTrend = computed(() => {
  const days = ['一', '二', '三', '四', '五', '六', '日']
  const data = [1500, 2300, 800, 1280, 0, 0, 0]
  const max = Math.max(...data, 1)
  
  return days.map((day, index) => ({
    day,
    words: data[index],
    height: Math.max(20, (data[index] / max) * 200)
  }))
})

// 成就徽章
const achievements = ref([
  { id: 1, icon: '✍️', name: '初出茅庐', desc: '创作第一本书', unlocked: true },
  { id: 2, icon: '📝', name: '笔耕不辍', desc: '连续写作7天', unlocked: true },
  { id: 3, icon: '📖', name: '万字作者', desc: '累计1万字', unlocked: true },
  { id: 4, icon: '📚', name: '著作等身', desc: '累计10万字', unlocked: false },
  { id: 5, icon: '🏆', name: '网文大神', desc: '累计100万字', unlocked: false },
  { id: 6, icon: '🔥', name: '爆更达人', desc: '单日更新1万字', unlocked: false }
])

onMounted(() => {
  if (!userStore.isLoggedIn) {
    userStore.login()
  }
})
</script>

<style lang="scss" scoped>
.statistics-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 40rpx;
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
    
    .placeholder {
      width: 60rpx;
    }
  }
}

.overview-card {
  display: flex;
  background: #ffffff;
  margin: 30rpx;
  border-radius: 20rpx;
  padding: 40rpx 20rpx;
  box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.05);
  
  .overview-item {
    flex: 1;
    text-align: center;
    
    .overview-value {
      display: block;
      font-size: 40rpx;
      font-weight: 700;
      color: #333333;
      margin-bottom: 10rpx;
    }
    
    .overview-label {
      display: block;
      font-size: 24rpx;
      color: #999999;
    }
  }
  
  .overview-divider {
    width: 1rpx;
    background: #f0f0f0;
    margin: 10rpx 0;
  }
}

.section {
  padding: 0 30rpx;
  margin-bottom: 30rpx;
  
  .section-title {
    font-size: 30rpx;
    font-weight: 600;
    color: #333333;
    margin-bottom: 20rpx;
  }
}

.today-card {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 30rpx;
  box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.05);
  
  .today-main {
    display: flex;
    align-items: baseline;
    justify-content: center;
    margin-bottom: 30rpx;
    
    .today-words {
      font-size: 64rpx;
      font-weight: 700;
      color: #4A90E2;
    }
    
    .today-unit {
      font-size: 28rpx;
      color: #999999;
      margin-left: 10rpx;
    }
  }
  
  .today-progress {
    .progress-bar {
      height: 16rpx;
      background: #f0f0f0;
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
    
    .progress-text {
      display: block;
      text-align: center;
      font-size: 24rpx;
      color: #999999;
    }
  }
}

.calendar-card {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 30rpx;
  box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.05);
  
  .calendar-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 30rpx;
    
    .calendar-nav {
      padding: 10rpx 20rpx;
      
      text {
        font-size: 28rpx;
        color: #4A90E2;
      }
    }
    
    .calendar-month {
      font-size: 30rpx;
      font-weight: 600;
      color: #333333;
    }
  }
  
  .calendar-weekdays {
    display: flex;
    margin-bottom: 20rpx;
    
    .weekday {
      flex: 1;
      text-align: center;
      font-size: 24rpx;
      color: #999999;
    }
  }
  
  .calendar-days {
    display: flex;
    flex-wrap: wrap;
    
    .calendar-day {
      width: calc(100% / 7);
      height: 80rpx;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      
      .day-number {
        font-size: 28rpx;
        color: #333333;
      }
      
      .day-dot {
        width: 8rpx;
        height: 8rpx;
        background: #4A90E2;
        border-radius: 50%;
        margin-top: 4rpx;
      }
      
      &.has-data .day-number {
        color: #4A90E2;
        font-weight: 600;
      }
      
      &.is-today {
        background: #f0f5ff;
        border-radius: 12rpx;
      }
      
      &.empty {
        visibility: hidden;
      }
    }
  }
}

.trend-card {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 30rpx;
  box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.05);
  
  .trend-chart {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    height: 240rpx;
    padding: 0 10rpx;
    
    .trend-bar-wrapper {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      
      .trend-bar {
        width: 40rpx;
        background: linear-gradient(180deg, #4A90E2, #67A6FF);
        border-radius: 8rpx 8rpx 0 0;
        margin-bottom: 10rpx;
      }
      
      .trend-day {
        font-size: 22rpx;
        color: #999999;
      }
    }
  }
}

.achievement-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
  
  .achievement-item {
    width: calc(33.33% - 14rpx);
    background: #ffffff;
    border-radius: 16rpx;
    padding: 24rpx 16rpx;
    text-align: center;
    box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.05);
    opacity: 0.5;
    
    &.unlocked {
      opacity: 1;
    }
    
    .achievement-icon {
      display: block;
      font-size: 48rpx;
      margin-bottom: 12rpx;
    }
    
    .achievement-name {
      display: block;
      font-size: 26rpx;
      font-weight: 600;
      color: #333333;
      margin-bottom: 6rpx;
    }
    
    .achievement-desc {
      display: block;
      font-size: 20rpx;
      color: #999999;
    }
  }
}
</style>
