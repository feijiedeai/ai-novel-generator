/**
 * 作品状态管理
 */
import { defineStore } from 'pinia'

export const useNovelStore = defineStore('novel', {
  state: () => ({
    // 当前作品列表
    novelList: [],
    
    // 当前编辑的作品
    currentNovel: null,
    
    // 当前章节列表
    chapterList: [],
    
    // 当前编辑的章节
    currentChapter: null,
    
    // 加载状态
    loading: false
  }),

  getters: {
    // 获取作品数量
    novelCount: (state) => state.novelList.length,
    
    // 获取连载中的作品
    ongoingNovels: (state) => state.novelList.filter(n => n.status === 'ongoing'),
    
    // 获取已完成的作品
    completedNovels: (state) => state.novelList.filter(n => n.status === 'completed'),
    
    // 计算总字数
    totalWordCount: (state) => {
      return state.novelList.reduce((total, novel) => total + (novel.wordCount || novel.word_count || 0), 0)
    }
  },

  actions: {
    // 设置作品列表
    setNovelList(list) {
      this.novelList = list
    },

    // 添加作品
    addNovel(novel) {
      this.novelList.unshift(novel)
    },

    // 更新作品
    updateNovel(id, data) {
      const index = this.novelList.findIndex(n => n.id === id)
      if (index !== -1) {
        this.novelList[index] = { ...this.novelList[index], ...data }
        if (this.currentNovel?.id === id) {
          this.currentNovel = { ...this.currentNovel, ...data }
        }
      }
    },

    // 删除作品
    removeNovel(id) {
      this.novelList = this.novelList.filter(n => n.id !== id)
      if (this.currentNovel?.id === id) {
        this.currentNovel = null
      }
    },

    // 设置当前作品
    setCurrentNovel(novel) {
      this.currentNovel = novel
    },

    // 设置章节列表
    setChapterList(list) {
      this.chapterList = list
    },

    // 添加章节
    addChapter(chapter) {
      this.chapterList.push(chapter)
      // 同步更新作品的 chapters 数组
      if (this.currentNovel) {
        const novelIndex = this.novelList.findIndex(n => n.id === this.currentNovel.id)
        if (novelIndex !== -1) {
          if (!this.novelList[novelIndex].chapters) {
            this.novelList[novelIndex].chapters = []
          }
          this.novelList[novelIndex].chapters.push(chapter)
          // 更新字数
          this.novelList[novelIndex].wordCount = (this.novelList[novelIndex].wordCount || 0) + (chapter.wordCount || 0)
        }
      }
    },

    // 更新章节
    updateChapter(id, data) {
      const index = this.chapterList.findIndex(c => c.id === id)
      if (index !== -1) {
        const oldWordCount = this.chapterList[index].wordCount || 0
        this.chapterList[index] = { ...this.chapterList[index], ...data }
        // 同步更新作品的 chapters 数组
        if (this.currentNovel) {
          const novelIndex = this.novelList.findIndex(n => n.id === this.currentNovel.id)
          if (novelIndex !== -1 && this.novelList[novelIndex].chapters) {
            const chapterIndex = this.novelList[novelIndex].chapters.findIndex(c => c.id === id)
            if (chapterIndex !== -1) {
              this.novelList[novelIndex].chapters[chapterIndex] = this.chapterList[index]
              // 更新字数
              this.novelList[novelIndex].wordCount = (this.novelList[novelIndex].wordCount || 0) - oldWordCount + (data.wordCount || 0)
            }
          }
        }
      }
    },

    // 删除章节
    removeChapter(id) {
      const chapter = this.chapterList.find(c => c.id === id)
      this.chapterList = this.chapterList.filter(c => c.id !== id)
      // 同步更新作品的 chapters 数组
      if (this.currentNovel && chapter) {
        const novelIndex = this.novelList.findIndex(n => n.id === this.currentNovel.id)
        if (novelIndex !== -1 && this.novelList[novelIndex].chapters) {
          this.novelList[novelIndex].chapters = this.novelList[novelIndex].chapters.filter(c => c.id !== id)
          this.novelList[novelIndex].wordCount = Math.max(0, (this.novelList[novelIndex].wordCount || 0) - (chapter.wordCount || 0))
        }
      }
    },

    // 设置当前章节
    setCurrentChapter(chapter) {
      this.currentChapter = chapter
    },

    // 设置加载状态
    setLoading(status) {
      this.loading = status
    }
  },

  persist: true
})
