/**
 * 作品相关API
 */
import { get, post, put, del } from '../utils/request.js'

/**
 * 获取作品列表
 */
export const getNovelList = (params) => {
  return get('/api/novels', params)
}

/**
 * 获取作品详情
 */
export const getNovelDetail = (id) => {
  return get(`/api/novels/${id}`)
}

/**
 * 创建作品
 */
export const createNovel = (data) => {
  return post('/api/novels', data)
}

/**
 * 更新作品
 */
export const updateNovel = (id, data) => {
  return put(`/api/novels/${id}`, data)
}

/**
 * 删除作品
 */
export const deleteNovel = (id) => {
  return del(`/api/novels/${id}`)
}

/**
 * 获取章节列表
 */
export const getChapterList = (novelId) => {
  return get(`/api/novels/${novelId}/chapters`)
}

/**
 * 获取章节详情
 */
export const getChapterDetail = (chapterId) => {
  return get(`/api/chapters/${chapterId}`)
}

/**
 * 创建章节
 */
export const createChapter = (novelId, data) => {
  return post(`/api/novels/${novelId}/chapters`, data)
}

/**
 * 更新章节
 */
export const updateChapter = (chapterId, data) => {
  return put(`/api/chapters/${chapterId}`, data)
}

/**
 * 删除章节
 */
export const deleteChapter = (chapterId) => {
  return del(`/api/chapters/${chapterId}`)
}
