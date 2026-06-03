<template>
  <div class="prompt-templates-page" v-loading="loading">
    <!-- 操作栏 -->
    <div class="toolbar">
      <div class="toolbar-left">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索提示词内容"
          prefix-icon="el-icon-search"
          clearable
          size="small"
          style="width: 260px"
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
        <el-select v-model="toolFilter" placeholder="工具筛选" clearable size="small" style="width: 120px; margin-left: 12px;">
          <el-option label="全部" value="" />
          <el-option
            v-for="tool in allTools"
            :key="tool"
            :label="tool"
            :value="tool"
          />
        </el-select>
      </div>
      <div class="toolbar-right">
        <el-button type="primary" size="small" icon="el-icon-plus" @click="openCreateDialog">新增模板</el-button>
      </div>
    </div>

    <!-- 表格 -->
    <div class="table-wrap">
      <el-table :data="filteredTemplates" stripe size="small" style="width: 100%">
        <el-table-column prop="name" label="模板名称" min-width="180" />
        <el-table-column prop="tool" label="工具" width="90">
          <template slot-scope="scope">
            <el-tag size="mini" type="primary">{{ scope.row.tool }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="category" label="分类" width="110">
          <template slot-scope="scope">
            <el-tag size="mini" type="success" effect="plain">{{ scope.row.category }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="content" label="提示词内容" min-width="300">
          <template slot-scope="scope">
            <div class="prompt-cell">
              <span class="prompt-text">{{ scope.row.content }}</span>
              <el-button type="text" size="mini" icon="el-icon-document-copy" @click="copyText(scope.row.content)" title="复制" />
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="tags" label="标签" width="160">
          <template slot-scope="scope">
            <el-tag
              v-for="tag in scope.row.tags"
              :key="tag"
              size="mini"
              style="margin-right: 4px;"
            >{{ tag }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="110" />
        <el-table-column label="操作" width="130" fixed="right">
          <template slot-scope="scope">
            <el-button type="text" size="mini" icon="el-icon-edit" @click="openEditDialog(scope.row, scope.$index)">编辑</el-button>
            <el-button type="text" size="mini" icon="el-icon-delete" style="color: #f56c6c;" @click="confirmDelete(scope.$index)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 空状态 -->
    <div v-if="!loading && filteredTemplates.length === 0" class="empty-state">
      <i class="el-icon-document"></i>
      <p>暂无提示词模板</p>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      :title="editingIndex >= 0 ? '编辑模板' : '新增模板'"
      :visible.sync="showFormDialog"
      width="580px"
      :close-on-click-modal="false"
    >
      <el-form ref="templateForm" :model="form" :rules="formRules" label-width="100px" size="small">
        <el-form-item label="模板名称" prop="name">
          <el-input v-model="form.name" placeholder="如：国漫画风通用画质增强" />
        </el-form-item>
        <el-form-item label="工具" prop="tool">
          <el-select v-model="form.tool" placeholder="选择工具" style="width: 100%">
            <el-option label="即梦" value="即梦" />
            <el-option label="可灵" value="可灵" />
            <el-option label="DeepSeek" value="DeepSeek" />
            <el-option label="通用" value="通用" />
          </el-select>
        </el-form-item>
        <el-form-item label="分类" prop="category">
          <el-select v-model="form.category" placeholder="选择分类" style="width: 100%" allow-create filterable>
            <el-option label="画质增强" value="画质增强" />
            <el-option label="人物" value="人物" />
            <el-option label="场景" value="场景" />
            <el-option label="特效" value="特效" />
            <el-option label="视频" value="视频" />
          </el-select>
        </el-form-item>
        <el-form-item label="提示词内容" prop="content">
          <el-input v-model="form.content" type="textarea" :rows="4" placeholder="输入提示词内容" />
        </el-form-item>
        <el-form-item label="标签">
          <el-select v-model="form.tags" multiple filterable allow-create placeholder="输入标签后回车" style="width: 100%">
            <el-option label="通用" value="通用" />
            <el-option label="画质" value="画质" />
            <el-option label="国漫" value="国漫" />
            <el-option label="仙侠" value="仙侠" />
            <el-option label="人物" value="人物" />
          </el-select>
        </el-form-item>
      </el-form>
      <span slot="footer">
        <el-button @click="showFormDialog = false" size="small">取消</el-button>
        <el-button type="primary" @click="saveTemplate" size="small" :loading="saving">保存</el-button>
      </span>
    </el-dialog>

    <!-- 删除确认 -->
    <el-dialog title="确认删除" :visible.sync="showDeleteDialog" width="400px">
      <div class="delete-confirm">
        <i class="el-icon-warning" style="font-size: 28px; color: #f56c6c;"></i>
        <p>确定要删除模板 "<strong>{{ deleteTarget?.name }}</strong>" 吗？</p>
      </div>
      <span slot="footer">
        <el-button @click="showDeleteDialog = false" size="small">取消</el-button>
        <el-button type="danger" @click="deleteTemplate" size="small">确认删除</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { getPromptTemplates } from '@/api/knowledge'

export default {
  name: 'PromptTemplates',
  data() {
    return {
      loading: true,
      templates: [],
      searchKeyword: '',
      categoryFilter: '',
      toolFilter: '',
      showFormDialog: false,
      showDeleteDialog: false,
      editingIndex: -1,
      deleteIndex: -1,
      saving: false,
      form: {
        name: '',
        tool: '',
        category: '',
        content: '',
        tags: []
      },
      formRules: {
        name: [{ required: true, message: '请输入模板名称', trigger: 'blur' }],
        tool: [{ required: true, message: '请选择工具', trigger: 'change' }],
        category: [{ required: true, message: '请选择分类', trigger: 'change' }],
        content: [{ required: true, message: '请输入提示词内容', trigger: 'blur' }]
      }
    }
  },
  computed: {
    allCategories() {
      const cats = new Set(this.templates.map(t => t.category))
      return [...cats].sort()
    },
    allTools() {
      const tools = new Set(this.templates.map(t => t.tool))
      return [...tools].sort()
    },
    filteredTemplates() {
      let list = this.templates
      if (this.categoryFilter) {
        list = list.filter(t => t.category === this.categoryFilter)
      }
      if (this.toolFilter) {
        list = list.filter(t => t.tool === this.toolFilter)
      }
      if (this.searchKeyword) {
        const kw = this.searchKeyword.toLowerCase()
        list = list.filter(t =>
          t.name.toLowerCase().includes(kw) ||
          t.content.toLowerCase().includes(kw)
        )
      }
      return list
    },
    deleteTarget() {
      if (this.deleteIndex >= 0) return this.templates[this.deleteIndex]
      return null
    }
  },
  created() {
    this.loadData()
  },
  methods: {
    async loadData() {
      this.loading = true
      const result = await getPromptTemplates()
      if (result.success && result.data) {
        this.templates = result.data.templates || []
      } else {
        this.$message.error('加载提示词模板失败')
      }
      this.loading = false
    },
    openCreateDialog() {
      this.editingIndex = -1
      this.form = { name: '', tool: '', category: '', content: '', tags: [] }
      this.showFormDialog = true
    },
    openEditDialog(row, index) {
      this.editingIndex = index
      this.form = {
        name: row.name,
        tool: row.tool,
        category: row.category,
        content: row.content,
        tags: [...(row.tags || [])]
      }
      this.showFormDialog = true
    },
    saveTemplate() {
      this.$refs.templateForm.validate(valid => {
        if (!valid) return
        this.saving = true
        setTimeout(() => {
          const data = {
            ...this.form,
            id: this.editingIndex >= 0 ? this.templates[this.editingIndex].id : `tpl_${String(this.templates.length + 1).padStart(2, '0')}`,
            createdAt: this.editingIndex >= 0 ? this.templates[this.editingIndex].createdAt : new Date().toISOString().slice(0, 10)
          }
          if (this.editingIndex >= 0) {
            this.$set(this.templates, this.editingIndex, data)
            this.$message.success('模板已更新')
          } else {
            this.templates.push(data)
            this.$message.success('模板已创建')
          }
          this.showFormDialog = false
          this.saving = false
        }, 300)
      })
    },
    confirmDelete(index) {
      this.deleteIndex = index
      this.showDeleteDialog = true
    },
    deleteTemplate() {
      this.templates.splice(this.deleteIndex, 1)
      this.$message.success('模板已删除')
      this.showDeleteDialog = false
      this.deleteIndex = -1
    },
    copyText(text) {
      navigator.clipboard.writeText(text).then(() => {
        this.$message.success('已复制到剪贴板')
      }).catch(() => {
        this.$message.error('复制失败')
      })
    }
  }
}
</script>

<style scoped>
.prompt-templates-page {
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

.table-wrap {
  background: var(--bg-card);
  border-radius: var(--radius-base);
  overflow: hidden;
}

.prompt-cell {
  display: flex;
  align-items: flex-start;
  gap: 6px;
}

.prompt-text {
  flex: 1;
  word-break: break-all;
  line-height: 1.6;
  font-size: var(--font-size-sm);
}

.empty-state {
  text-align: center;
  padding: 80px 0;
  color: var(--text-placeholder);
}

.empty-state i {
  font-size: 48px;
  display: block;
  margin-bottom: 12px;
}

.empty-state p {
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
