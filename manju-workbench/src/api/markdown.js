import axios from 'axios'

/**
 * 加载 Markdown 文件内容
 * @param {string} url - Markdown 文件的 URL 路径
 * @returns {Promise<Object>} { success, data, error }
 */
export async function loadMarkdownFile(url) {
  try {
    const response = await axios.get(url, {
      responseType: 'text'
    })
    return {
      success: true,
      data: response.data
    }
  } catch (error) {
    console.error('加载 Markdown 文件失败:', url, error)
    return {
      success: false,
      error: error.message,
      data: ''
    }
  }
}

/**
 * 加载多个 Markdown 文件
 * @param {Array<string>} urls - Markdown 文件 URL 数组
 * @returns {Promise<Array>} [{ url, success, data, error }]
 */
export async function loadMarkdownFiles(urls) {
  const results = await Promise.allSettled(
    urls.map(async (url) => {
      const result = await loadMarkdownFile(url)
      return { url, ...result }
    })
  )
  return results.map(r =>
    r.status === 'fulfilled' ? r.value : { url: '', success: false, error: r.reason?.message, data: '' }
  )
}

/**
 * 获取项目内的 Markdown 文件路径
 * @param {string} projectId - 项目 ID
 * @param {string} relativePath - 相对于项目的文件路径
 * @returns {string} 完整的 Markdown 文件 URL
 */
export function getProjectMarkdownUrl(projectId, relativePath) {
  if (!relativePath) return ''
  return `/projects/${projectId}/${relativePath}`
}
