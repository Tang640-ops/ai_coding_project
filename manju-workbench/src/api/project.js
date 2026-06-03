import axios from 'axios'

const PROJECTS_BASE = '/projects'

/**
 * 获取项目索引列表
 * 通过加载 index.json 获取所有项目摘要信息
 * @returns {Promise<Array>} 项目列表
 */
export async function getProjectList() {
  try {
    const response = await axios.get(`${PROJECTS_BASE}/index.json`)
    return {
      success: true,
      data: response.data
    }
  } catch (error) {
    console.error('获取项目列表失败:', error)
    return {
      success: false,
      error: error.message,
      data: []
    }
  }
}

/**
 * 获取单个项目的详细配置
 * @param {string} projectId - 项目文件夹名称
 * @returns {Promise<Object>} 项目详情
 */
export async function getProjectDetail(projectId) {
  try {
    const response = await axios.get(`${PROJECTS_BASE}/${projectId}/project.json`)
    return {
      success: true,
      data: response.data
    }
  } catch (error) {
    console.error('获取项目详情失败:', error)
    return {
      success: false,
      error: error.message,
      data: null
    }
  }
}

/**
 * 获取项目内文件（Markdown、图片等）的基础路径
 * @param {string} projectId - 项目文件夹名称
 * @returns {string} 项目基础路径
 */
export function getProjectBasePath(projectId) {
  return `${PROJECTS_BASE}/${projectId}`
}

/**
 * 获取项目内文件的完整 URL
 * @param {string} projectId - 项目文件夹名称
 * @param {string} relativePath - 文件相对路径（相对于项目文件夹）
 * @returns {string} 文件完整 URL
 */
export function getProjectFileUrl(projectId, relativePath) {
  if (!relativePath) return ''
  return `${PROJECTS_BASE}/${projectId}/${relativePath}`
}
