<template>
  <div class="markdown-viewer">
    <!-- 加载状态 -->
    <div v-if="loading" class="markdown-loading">
      <i class="el-icon-loading"></i>
      <span>加载中...</span>
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error" class="markdown-error">
      <i class="el-icon-warning"></i>
      <span>{{ error }}</span>
      <el-button type="text" @click="retry">重试</el-button>
    </div>

    <!-- 空状态 -->
    <div v-else-if="!renderedHtml" class="markdown-empty">
      <i class="el-icon-document"></i>
      <span>暂无内容</span>
    </div>

    <!-- 渲染内容 -->
    <div
      v-else
      class="markdown-body"
      v-html="renderedHtml"
    ></div>
  </div>
</template>

<script>
import { renderMarkdown, loadAndRenderMarkdown } from '@/utils/markdown'

export default {
  name: 'MarkdownViewer',
  props: {
    // 直接传入 Markdown 文本
    content: {
      type: String,
      default: ''
    },
    // 传入 Markdown 文件 URL，组件自动加载
    fileUrl: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      loading: false,
      error: '',
      renderedHtml: ''
    }
  },
  watch: {
    content: {
      immediate: true,
      handler(val) {
        if (val && !this.fileUrl) {
          this.renderContent(val)
        }
      }
    },
    fileUrl: {
      immediate: true,
      handler(val) {
        if (val) {
          this.loadFile(val)
        }
      }
    }
  },
  methods: {
    renderContent(markdown) {
      try {
        this.renderedHtml = renderMarkdown(markdown)
        this.error = ''
      } catch (e) {
        this.error = 'Markdown 渲染失败'
        console.error('Markdown render error:', e)
      }
    },
    async loadFile(url) {
      this.loading = true
      this.error = ''
      this.renderedHtml = ''
      try {
        this.renderedHtml = await loadAndRenderMarkdown(url)
      } catch (e) {
        this.error = '文件加载失败: ' + e.message
      } finally {
        this.loading = false
      }
    },
    retry() {
      if (this.fileUrl) {
        this.loadFile(this.fileUrl)
      } else if (this.content) {
        this.renderContent(this.content)
      }
    }
  }
}
</script>

<style scoped>
.markdown-viewer {
  min-height: 100px;
}

.markdown-loading,
.markdown-error,
.markdown-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  color: var(--text-secondary);
  font-size: var(--font-size-base);
}

.markdown-error {
  color: var(--color-danger);
}

.markdown-error .el-button {
  margin-left: 12px;
}

.markdown-body {
  padding: var(--spacing-md);
  line-height: 1.8;
  color: var(--text-primary);
}

/* Markdown 内容样式 */
.markdown-body :deep(h1) {
  font-size: 24px;
  font-weight: 600;
  margin: var(--spacing-md) 0 12px;
  padding-bottom: var(--spacing-sm);
  border-bottom: 1px solid var(--border-light);
}

.markdown-body :deep(h2) {
  font-size: var(--font-size-xl);
  font-weight: 600;
  margin: 14px 0 10px;
}

.markdown-body :deep(h3) {
  font-size: var(--font-size-lg);
  font-weight: 600;
  margin: 12px 0 var(--spacing-sm);
}

.markdown-body :deep(p) {
  margin: var(--spacing-sm) 0;
}

.markdown-body :deep(ul),
.markdown-body :deep(ol) {
  padding-left: var(--spacing-lg);
  margin: var(--spacing-sm) 0;
}

.markdown-body :deep(li) {
  margin: var(--spacing-xs) 0;
}

.markdown-body :deep(code) {
  background-color: #f5f5f5;
  padding: 2px 6px;
  border-radius: 3px;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: var(--font-size-sm);
}

.markdown-body :deep(pre) {
  background-color: #f6f8fa;
  padding: var(--spacing-md);
  border-radius: 6px;
  overflow-x: auto;
  margin: 12px 0;
}

.markdown-body :deep(pre code) {
  background: none;
  padding: 0;
}

.markdown-body :deep(blockquote) {
  border-left: 4px solid var(--color-primary);
  padding: var(--spacing-sm) var(--spacing-md);
  margin: 12px 0;
  background-color: #f0f7ff;
  color: var(--text-regular);
}

.markdown-body :deep(table) {
  border-collapse: collapse;
  width: 100%;
  margin: 12px 0;
}

.markdown-body :deep(th),
.markdown-body :deep(td) {
  border: 1px solid var(--border-light);
  padding: var(--spacing-sm) 12px;
  text-align: left;
}

.markdown-body :deep(th) {
  background-color: #f5f7fa;
  font-weight: 600;
}

.markdown-body :deep(tr:hover) {
  background-color: #f5f7fa;
}

.markdown-body :deep(img) {
  max-width: 100%;
  border-radius: var(--radius-small);
  margin: var(--spacing-sm) 0;
}

.markdown-body :deep(a) {
  color: var(--color-primary);
  text-decoration: none;
}

.markdown-body :deep(a:hover) {
  text-decoration: underline;
}

.markdown-body :deep(hr) {
  border: none;
  border-top: 1px solid var(--border-light);
  margin: var(--spacing-md) 0;
}
</style>
