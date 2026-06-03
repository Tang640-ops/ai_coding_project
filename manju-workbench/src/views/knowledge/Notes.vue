<template>
  <div class="notes-page" v-loading="loading">
    <!-- 操作栏 -->
    <div class="toolbar">
      <div class="toolbar-left">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索笔记标题"
          prefix-icon="el-icon-search"
          clearable
          size="small"
          style="width: 240px"
        />
        <el-select v-model="categoryFilter" placeholder="分类筛选" clearable size="small" style="width: 140px; margin-left: 12px;">
          <el-option label="全部" value="" />
          <el-option
            v-for="cat in allCategories"
            :key="cat"
            :label="cat"
            :value="cat"
          />
        </el-select>
      </div>
      <div class="toolbar-right">
        <el-button type="primary" size="small" icon="el-icon-plus" @click="openCreateDialog">新增笔记</el-button>
      </div>
    </div>

    <!-- 左右分栏布局 -->
    <div class="notes-layout">
      <!-- 左侧笔记列表 -->
      <div class="notes-sidebar">
        <div class="panel-title">笔记列表 ({{ filteredNotes.length }})</div>
        <div class="note-list" v-if="filteredNotes.length">
          <div
            v-for="(note, index) in filteredNotes"
            :key="note.id"
            class="note-item"
            :class="{ active: selectedNoteIndex === index }"
            @click="selectNote(index)"
          >
            <div class="note-item-title">{{ note.title }}</div>
            <div class="note-item-meta">
              <el-tag size="mini" type="info" effect="plain" v-if="note.category">{{ note.category }}</el-tag>
              <span class="note-date">{{ note.createdAt }}</span>
            </div>
          </div>
        </div>
        <div v-else class="note-list-empty">
          <i class="el-icon-notebook-2"></i>
          <p>暂无笔记</p>
        </div>
      </div>

      <!-- 右侧笔记内容 -->
      <div class="note-detail-panel">
        <div v-if="selectedNote">
          <div class="note-detail-header">
            <h3>{{ selectedNote.title }}</h3>
            <div class="note-detail-actions">
              <el-button type="text" size="small" icon="el-icon-edit" @click="openEditDialog">编辑</el-button>
              <el-button type="text" size="small" icon="el-icon-delete" style="color: #f56c6c;" @click="confirmDelete">删除</el-button>
            </div>
          </div>
          <div class="note-detail-meta" v-if="selectedNote.category">
            <el-tag size="mini" type="info" effect="plain">{{ selectedNote.category }}</el-tag>
            <span>{{ selectedNote.createdAt }}</span>
          </div>
          <MarkdownViewer :fileUrl="getNoteFileUrl(selectedNote.file)" />
        </div>
        <div v-else class="note-detail-empty">
          <i class="el-icon-notebook-2"></i>
          <p>请从左侧选择一篇笔记查看</p>
        </div>
      </div>
    </div>

    <!-- 新增/编辑笔记弹窗 -->
    <el-dialog
      :title="editingIndex >= 0 ? '编辑笔记' : '新增笔记'"
      :visible.sync="showFormDialog"
      width="650px"
      :close-on-click-modal="false"
    >
      <el-form ref="noteForm" :model="form" :rules="formRules" label-width="100px" size="small">
        <el-form-item label="笔记标题" prop="title">
          <el-input v-model="form.title" placeholder="笔记标题" />
        </el-form-item>
        <el-form-item label="分类" prop="category">
          <el-select v-model="form.category" placeholder="选择分类" style="width: 100%" allow-create filterable>
            <el-option label="工具对比" value="工具对比" />
            <el-option label="提示词技巧" value="提示词技巧" />
            <el-option label="制作流程" value="制作流程" />
            <el-option label="经验总结" value="经验总结" />
            <el-option label="问题记录" value="问题记录" />
          </el-select>
        </el-form-item>
        <el-form-item label="内容 (Markdown)" prop="content">
          <el-input
            v-model="form.content"
            type="textarea"
            :rows="10"
            placeholder="支持 Markdown 格式编写笔记内容..."
          />
        </el-form-item>
      </el-form>
      <span slot="footer">
        <el-button @click="showFormDialog = false" size="small">取消</el-button>
        <el-button type="primary" @click="saveNote" size="small" :loading="saving">保存</el-button>
      </span>
    </el-dialog>

    <!-- 删除确认 -->
    <el-dialog title="确认删除" :visible.sync="showDeleteDialog" width="400px">
      <div class="delete-confirm">
        <i class="el-icon-warning" style="font-size: 28px; color: #f56c6c;"></i>
        <p>确定要删除笔记 "<strong>{{ selectedNote?.title }}</strong>" 吗？</p>
      </div>
      <span slot="footer">
        <el-button @click="showDeleteDialog = false" size="small">取消</el-button>
        <el-button type="danger" @click="deleteNote" size="small">确认删除</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { getNotesList, getNoteContent } from '@/api/knowledge'
import MarkdownViewer from '@/components/MarkdownViewer.vue'

export default {
  name: 'Notes',
  components: { MarkdownViewer },
  data() {
    return {
      loading: true,
      notes: [],
      searchKeyword: '',
      categoryFilter: '',
      selectedNoteIndex: 0,
      noteContents: {},  // 缓存已加载的笔记内容
      showFormDialog: false,
      showDeleteDialog: false,
      editingIndex: -1,
      saving: false,
      form: {
        title: '',
        category: '',
        content: ''
      },
      formRules: {
        title: [{ required: true, message: '请输入笔记标题', trigger: 'blur' }],
        category: [{ required: true, message: '请选择分类', trigger: 'change' }],
        content: [{ required: true, message: '请输入笔记内容', trigger: 'blur' }]
      }
    }
  },
  computed: {
    allCategories() {
      const cats = new Set(this.notes.map(n => n.category))
      return [...cats].sort()
    },
    filteredNotes() {
      let list = this.notes
      if (this.categoryFilter) {
        list = list.filter(n => n.category === this.categoryFilter)
      }
      if (this.searchKeyword) {
        const kw = this.searchKeyword.toLowerCase()
        list = list.filter(n => n.title.toLowerCase().includes(kw))
      }
      return list
    },
    selectedNote() {
      if (this.selectedNoteIndex >= 0 && this.filteredNotes.length) {
        return this.filteredNotes[this.selectedNoteIndex] || null
      }
      return null
    }
  },
  created() {
    this.loadData()
  },
  methods: {
    async loadData() {
      this.loading = true
      const result = await getNotesList()
      if (result.success && result.data) {
        this.notes = result.data.notes || []
      } else {
        this.$message.error('加载笔记列表失败')
      }
      this.loading = false
    },
    getNoteFileUrl(file) {
      return `/knowledge/notes/${file}`
    },
    selectNote(index) {
      this.selectedNoteIndex = index
    },
    openCreateDialog() {
      this.editingIndex = -1
      this.form = { title: '', category: '', content: '' }
      this.showFormDialog = true
    },
    openEditDialog() {
      if (!this.selectedNote) return
      // 找到原始列表中的 index
      const origIndex = this.notes.findIndex(n => n.id === this.selectedNote.id)
      this.editingIndex = origIndex
      this.form = {
        title: this.selectedNote.title,
        category: this.selectedNote.category || '',
        content: ''
      }
      // 尝试加载内容用于编辑
      this.showFormDialog = true
      this.loadNoteContentForEdit(this.selectedNote)
    },
    async loadNoteContentForEdit(note) {
      const result = await getNoteContent(note.file)
      if (result.success) {
        this.form.content = result.data
      }
    },
    saveNote() {
      this.$refs.noteForm.validate(valid => {
        if (!valid) return
        this.saving = true
        setTimeout(() => {
          if (this.editingIndex >= 0) {
            const note = this.notes[this.editingIndex]
            note.title = this.form.title
            note.category = this.form.category
            // 在实际项目中这里需要写入 .md 文件
            this.$message.success('笔记已更新')
          } else {
            const newNote = {
              id: `note_${String(this.notes.length + 1).padStart(2, '0')}`,
              title: this.form.title,
              file: `note_${String(this.notes.length + 1).padStart(2, '0')}.md`,
              category: this.form.category,
              createdAt: new Date().toISOString().slice(0, 10)
            }
            this.notes.push(newNote)
            this.selectedNoteIndex = this.filteredNotes.findIndex(n => n.id === newNote.id)
            this.$message.success('笔记已创建')
          }
          this.showFormDialog = false
          this.saving = false
        }, 300)
      })
    },
    confirmDelete() {
      this.showDeleteDialog = true
    },
    deleteNote() {
      const note = this.selectedNote
      const origIndex = this.notes.findIndex(n => n.id === note.id)
      if (origIndex >= 0) {
        this.notes.splice(origIndex, 1)
      }
      this.selectedNoteIndex = Math.min(this.selectedNoteIndex, this.filteredNotes.length - 1)
      this.$message.success('笔记已删除')
      this.showDeleteDialog = false
    }
  }
}
</script>

<style scoped>
.notes-page {
  max-width: 1200px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-md);
  flex-wrap: wrap;
  gap: 12px;
}

.toolbar-left {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

/* 左右分栏 */
.notes-layout {
  display: flex;
  gap: var(--spacing-md);
  min-height: 500px;
}

.notes-sidebar {
  width: 280px;
  flex-shrink: 0;
  background: var(--bg-card);
  border-radius: var(--radius-base);
  overflow: hidden;
}

.panel-title {
  padding: 14px 16px;
  font-size: var(--font-size-base);
  font-weight: 500;
  color: var(--text-primary);
  border-bottom: 1px solid var(--border-color);
}

.note-list {
  max-height: 600px;
  overflow-y: auto;
}

.note-item {
  padding: 14px 16px;
  cursor: pointer;
  border-bottom: 1px solid var(--border-color);
  transition: background var(--transition-base);
}

.note-item:hover {
  background: #f5f7fa;
}

.note-item.active {
  background: #ecf5ff;
  border-left: 3px solid var(--color-primary);
}

.note-item-title {
  font-size: var(--font-size-base);
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 6px;
  line-height: 1.4;
}

.note-item-meta {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.note-date {
  font-size: 11px;
  color: var(--text-placeholder);
}

.note-list-empty {
  text-align: center;
  padding: 60px 20px;
  color: var(--text-placeholder);
}

.note-list-empty i {
  font-size: 36px;
  display: block;
  margin-bottom: var(--spacing-sm);
}

.note-list-empty p {
  font-size: var(--font-size-sm);
  margin: 0;
}

/* 笔记详情 */
.note-detail-panel {
  flex: 1;
  background: var(--bg-card);
  border-radius: var(--radius-base);
  padding: var(--spacing-lg);
  min-width: 0;
}

.note-detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.note-detail-header h3 {
  font-size: var(--font-size-lg);
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.note-detail-actions {
  display: flex;
  gap: var(--spacing-xs);
}

.note-detail-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: var(--spacing-md);
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border-color);
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
}

.note-detail-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100px 20px;
  color: var(--text-placeholder);
}

.note-detail-empty i {
  font-size: 56px;
  margin-bottom: var(--spacing-md);
}

.note-detail-empty p {
  font-size: var(--font-size-base);
  margin: 0;
}

.delete-confirm {
  text-align: center;
  padding: var(--spacing-lg) 0;
}

.delete-confirm p {
  margin: var(--spacing-md) 0;
  font-size: var(--font-size-base);
  color: var(--text-primary);
}
</style>
