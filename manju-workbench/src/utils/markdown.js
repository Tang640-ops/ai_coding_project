import { marked } from 'marked'
import hljs from 'highlight.js'
import 'highlight.js/styles/github.css'

// 配置 marked
marked.setOptions({
  highlight: function (code, lang) {
    if (lang && hljs.getLanguage(lang)) {
      try {
        return hljs.highlight(code, { language: lang }).value
      } catch (e) {
        console.warn('highlight.js error:', e)
      }
    }
    try {
      return hljs.highlightAuto(code).value
    } catch (e) {
      return code
    }
  },
  breaks: true,
  gfm: true
})

/**
 * 渲染 Markdown 文本为 HTML
 * @param {string} markdownText - Markdown 文本内容
 * @returns {string} HTML 字符串
 */
export function renderMarkdown(markdownText) {
  if (!markdownText) return ''
  return marked.parse(markdownText)
}

/**
 * 从 URL 加载 Markdown 文件并渲染
 * @param {string} url - Markdown 文件 URL
 * @returns {Promise<string>} HTML 字符串
 */
export async function loadAndRenderMarkdown(url) {
  try {
    const response = await fetch(url)
    if (!response.ok) {
      throw new Error(`Failed to load markdown: ${response.status}`)
    }
    const text = await response.text()
    return renderMarkdown(text)
  } catch (error) {
    console.error('Error loading markdown:', error)
    return `<p style="color: #f56c6c;">加载失败: ${error.message}</p>`
  }
}

export default {
  renderMarkdown,
  loadAndRenderMarkdown
}
