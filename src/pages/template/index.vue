<template>
  <view class="template-page">
    <!-- 顶部导航 -->
    <view class="header">
      <view class="header-top">
        <view class="back-btn" @click="goBack">
          <text>←</text>
        </view>
        <text class="header-title">模板市场</text>
        <view class="placeholder"></view>
      </view>
      <text class="header-subtitle">选择模板，快速开始创作</text>
    </view>

    <!-- 分类筛选 -->
    <view class="category-bar">
      <scroll-view scroll-x class="category-scroll">
        <view 
          v-for="cat in categories" 
          :key="cat.id"
          class="category-item"
          :class="{ active: currentCategory === cat.id }"
          @click="currentCategory = cat.id"
        >
          <text>{{ cat.name }}</text>
        </view>
      </scroll-view>
    </view>

    <!-- 模板列表 -->
    <view class="template-list">
      <view 
        v-for="template in filteredTemplates" 
        :key="template.id"
        class="template-card"
        @click="useTemplate(template)"
      >
        <view class="template-header">
          <text class="template-icon">{{ template.icon }}</text>
          <view class="template-info">
            <text class="template-name">{{ template.name }}</text>
            <text class="template-genre">{{ template.genreName }}</text>
          </view>
          <view class="template-hot" v-if="template.hot">
            <text>热门</text>
          </view>
        </view>
        
        <text class="template-desc">{{ template.description }}</text>
        
        <view class="template-tags">
          <text 
            v-for="tag in template.tags" 
            :key="tag" 
            class="tag"
          >{{ tag }}</text>
        </view>
        
        <view class="template-footer">
          <text class="template-usage">{{ template.usage }}人使用</text>
          <view class="use-btn">
            <text>使用模板</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 空状态 -->
    <view class="empty-state" v-if="filteredTemplates.length === 0">
      <text class="empty-icon">📭</text>
      <text class="empty-text">暂无该分类模板</text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { GENRE_LIST } from '../../utils/ai-prompt.js'
import { useNovelStore } from '../../stores/novel.js'

const novelStore = useNovelStore()

// 返回
const goBack = () => {
  uni.navigateBack()
}

// 分类列表
const categories = [
  { id: 'all', name: '全部' },
  { id: 'xianxia', name: '修仙玄幻' },
  { id: 'urban', name: '都市异能' },
  { id: 'scifi', name: '科幻未来' },
  { id: 'romance', name: '都市言情' },
  { id: 'fantasy', name: '奇幻冒险' },
  { id: 'detective', name: '悬疑推理' },
  { id: 'history', name: '历史穿越' },
  { id: 'game', name: '游戏电竞' }
]

// 当前分类
const currentCategory = ref('all')

// 模板数据
const templates = ref([
  {
    id: 1,
    name: '废柴逆袭流',
    genre: 'xianxia',
    genreName: '修仙玄幻',
    icon: '🔥',
    description: '从废物到天才，一路逆袭打脸。适合喜欢爽文节奏的作者。',
    tags: ['逆袭', '打脸', '爽文', '升级流'],
    hot: true,
    usage: 12580,
    outline: '主角原本是家族废物，意外获得神秘传承，开始逆袭之路...',
    characters: ['主角：表面废物实则天才', '反派：嘲讽主角的势力'],
    theme: '废物流逆袭'
  },
  {
    id: 2,
    name: '霸道总裁爱上我',
    genre: 'romance',
    genreName: '都市言情',
    icon: '💕',
    description: '经典总裁文模板，霸道总裁与平凡女主的爱情故事。',
    tags: ['总裁', '甜宠', '豪门', '灰姑娘'],
    hot: true,
    usage: 9870,
    outline: '平凡女主意外闯入霸道总裁的世界，两人从误会到相爱...',
    characters: ['女主：坚强独立的平凡女孩', '男主：高冷霸道的总裁'],
    theme: '霸道总裁'
  },
  {
    id: 3,
    name: '系统流',
    genre: 'fantasy',
    genreName: '奇幻冒险',
    icon: '🎮',
    description: '获得系统，开启开挂人生。适合游戏化设定。',
    tags: ['系统', '任务', '升级', '开挂'],
    hot: false,
    usage: 8560,
    outline: '主角获得神秘系统，通过完成任务获得奖励，不断变强...',
    characters: ['主角：系统的宿主', '系统：发布任务的神秘存在'],
    theme: '系统流'
  },
  {
    id: 4,
    name: '星际争霸',
    genre: 'scifi',
    genreName: '科幻未来',
    icon: '🚀',
    description: '星际背景，机甲战斗，宇宙探险。',
    tags: ['星际', '机甲', '战争', '探险'],
    hot: false,
    usage: 6540,
    outline: '人类进入星际时代，主角驾驶机甲在宇宙中冒险...',
    characters: ['主角：天才机甲驾驶员', '伙伴：AI助手'],
    theme: '星际探险'
  },
  {
    id: 5,
    name: '穿越重生',
    genre: 'history',
    genreName: '历史穿越',
    icon: '🏯',
    description: '穿越到古代，利用现代知识改变命运。',
    tags: ['穿越', '重生', '种田', '宫斗'],
    hot: true,
    usage: 11200,
    outline: '现代人穿越到古代，利用现代知识逆袭...',
    characters: ['主角：穿越者', '配角：古代各色人物'],
    theme: '穿越重生'
  },
  {
    id: 6,
    name: '悬疑推理',
    genre: 'detective',
    genreName: '悬疑推理',
    icon: '🔍',
    description: '缜密推理，层层揭秘，烧脑剧情。',
    tags: ['推理', '破案', '悬疑', '烧脑'],
    hot: false,
    usage: 5430,
    outline: '主角卷入一系列离奇案件，通过推理揭开真相...',
    characters: ['主角：天才侦探', '助手：记录者'],
    theme: '推理破案'
  },
  {
    id: 7,
    name: '电竞王者',
    genre: 'game',
    genreName: '游戏电竞',
    icon: '🎮',
    description: '电竞舞台，热血竞技，追逐冠军梦想。',
    tags: ['电竞', '热血', '竞技', '团队'],
    hot: false,
    usage: 4320,
    outline: '天才少年踏上电竞之路，带领队伍冲击世界冠军...',
    characters: ['主角：天才选手', '队友：各具特色的队员'],
    theme: '电竞热血'
  },
  {
    id: 8,
    name: '都市异能',
    genre: 'urban',
    genreName: '都市异能',
    icon: '🏙️',
    description: '都市背景下觉醒异能，开启不一样的人生。',
    tags: ['异能', '都市', '低调', '装逼'],
    hot: false,
    usage: 7890,
    outline: '普通都市青年意外觉醒异能，在都市中低调装逼...',
    characters: ['主角：觉醒异能的普通人', '势力：各路异能者'],
    theme: '都市异能'
  }
])

// 筛选后的模板
const filteredTemplates = computed(() => {
  if (currentCategory.value === 'all') {
    return templates.value
  }
  return templates.value.filter(t => t.genre === currentCategory.value)
})

// 使用模板
const useTemplate = (template) => {
  uni.showModal({
    title: '使用模板',
    content: `确定要使用"${template.name}"模板创建新作品吗？`,
    success: (res) => {
      if (res.confirm) {
        // 跳转到创建页面，带上模板参数
        const params = encodeURIComponent(JSON.stringify({
          genre: template.genre,
          theme: template.theme,
          outline: template.outline,
          characters: template.characters
        }))
        uni.navigateTo({ 
          url: '/pages/create/index?template=' + params
        })
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.template-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 60rpx 30rpx 30rpx;
  
  .header-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16rpx;
    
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
  
  .header-subtitle {
    display: block;
    text-align: center;
    font-size: 26rpx;
    color: rgba(255,255,255,0.8);
  }
}

.category-bar {
  background: #ffffff;
  padding: 20rpx 0;
  box-shadow: 0 2rpx 10rpx rgba(0,0,0,0.05);
  
  .category-scroll {
    white-space: nowrap;
    padding: 0 20rpx;
  }
  
  .category-item {
    display: inline-block;
    padding: 12rpx 28rpx;
    margin: 0 10rpx;
    background: #f5f5f5;
    border-radius: 30rpx;
    font-size: 26rpx;
    color: #666666;
    
    &.active {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: #ffffff;
    }
  }
}

.template-list {
  padding: 30rpx;
}

.template-card {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.05);
  
  .template-header {
    display: flex;
    align-items: center;
    margin-bottom: 20rpx;
    
    .template-icon {
      font-size: 48rpx;
      margin-right: 20rpx;
    }
    
    .template-info {
      flex: 1;
      
      .template-name {
        display: block;
        font-size: 32rpx;
        font-weight: 600;
        color: #333333;
        margin-bottom: 6rpx;
      }
      
      .template-genre {
        display: block;
        font-size: 24rpx;
        color: #999999;
      }
    }
    
    .template-hot {
      background: #ff6b6b;
      padding: 6rpx 16rpx;
      border-radius: 20rpx;
      
      text {
        font-size: 22rpx;
        color: #ffffff;
      }
    }
  }
  
  .template-desc {
    display: block;
    font-size: 28rpx;
    color: #666666;
    line-height: 1.6;
    margin-bottom: 20rpx;
  }
  
  .template-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 12rpx;
    margin-bottom: 20rpx;
    
    .tag {
      padding: 8rpx 20rpx;
      background: #f0f5ff;
      border-radius: 20rpx;
      font-size: 24rpx;
      color: #4A90E2;
    }
  }
  
  .template-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 20rpx;
    border-top: 1rpx solid #f0f0f0;
    
    .template-usage {
      font-size: 24rpx;
      color: #999999;
    }
    
    .use-btn {
      padding: 12rpx 30rpx;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 30rpx;
      
      text {
        font-size: 26rpx;
        color: #ffffff;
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
    color: #999999;
  }
}
</style>
