import axios from 'axios'

const KNOWLEDGE_BASE = '/knowledge'

/**
 * 获取提示词模板列表
 * @returns {Promise<Object>} { success, data, error }
 */
export async function getPromptTemplates() {
  try {
    const response = await axios.get(`${KNOWLEDGE_BASE}/prompts.json`)
    return {
      success: true,
      data: response.data
    }
  } catch (error) {
    console.error('获取提示词模板失败:', error)
    return {
      success: false,
      error: error.message,
      data: { templates: [] }
    }
  }
}

/**
 * 获取特效参考列表
 * @returns {Promise<Object>} { success, data, error }
 */
export async function getEffectReferences() {
  try {
    const response = await axios.get(`${KNOWLEDGE_BASE}/effects.json`)
    return {
      success: true,
      data: response.data
    }
  } catch (error) {
    console.error('获取特效参考失败:', error)
    return {
      success: false,
      error: error.message,
      data: { effects: [] }
    }
  }
}

/**
 * 获取制作笔记列表
 * @returns {Promise<Object>} { success, data, error }
 */
export async function getNotesList() {
  try {
    const response = await axios.get(`${KNOWLEDGE_BASE}/notes/index.json`)
    return {
      success: true,
      data: response.data
    }
  } catch (error) {
    console.error('获取制作笔记列表失败:', error)
    return {
      success: false,
      error: error.message,
      data: { notes: [] }
    }
  }
}

/**
 * 获取单篇制作笔记内容
 * @param {string} noteFile - 笔记文件名（如 note_01.md）
 * @returns {Promise<Object>} { success, data, error }
 */
export async function getNoteContent(noteFile) {
  try {
    const response = await axios.get(`${KNOWLEDGE_BASE}/notes/${noteFile}`, {
      responseType: 'text'
    })
    return {
      success: true,
      data: response.data
    }
  } catch (error) {
    console.error('获取笔记内容失败:', error)
    return {
      success: false,
      error: error.message,
      data: ''
    }
  }
}
