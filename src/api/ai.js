/**
 * AI生成相关API
 */
import { post } from '../utils/request.js'

/**
 * 生成小说大纲
 */
export const generateOutline = (params) => {
  return post('/api/ai/outline', params)
}

/**
 * 生成角色设定
 */
export const generateCharacter = (params) => {
  return post('/api/ai/character', params)
}

/**
 * 生成章节内容
 */
export const generateChapter = (params) => {
  return post('/api/ai/chapter', params)
}

/**
 * 续写内容
 */
export const generateContinue = (params) => {
  return post('/api/ai/continue', params)
}

/**
 * 生成书名
 */
export const generateTitle = (params) => {
  return post('/api/ai/title', params)
}

/**
 * 生成简介
 */
export const generateSynopsis = (params) => {
  return post('/api/ai/synopsis', params)
}

/**
 * 文风润色
 */
export const polishContent = (params) => {
  return post('/api/ai/polish', params)
}

/**
 * 批量生成（多个章节）
 */
export const batchGenerate = (params) => {
  return post('/api/ai/batch', params)
}
