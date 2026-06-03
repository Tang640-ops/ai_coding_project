<template>
  <div class="effect-reference-page" v-loading="loading">
    <!-- 操作栏 -->
    <div class="toolbar">
      <div class="toolbar-left">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索特效名称"
          prefix-icon="el-icon-search"
          clearable
          size="small"
          style="width: 220px"
        />
        <el-select v-model="categoryFilter" placeholder="分类筛选" clearable size="small" style="width: 160px; margin-left: 12px;">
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
        <el-button type="primary" size="small" icon="el-icon-plus" @click="openCreateDialog">新增特效</el-button>
      </div>
    </div>

    <!-- 卡片网格 -->
    <div class="card-grid" v-if="filteredEffects.length">
      <el-card
        v-for="(effect, index) in filteredEffects"
        :key="effect.id"
        class="effect-card"
        shadow="hover"
      >
        <div class="card-header">
          <h4>{{ effect.name }}</h4>
          <el-tag size="mini" type="success">{{ effect.category }}</el-tag>
        </div>
        <div class="card-body">
          <p class="effect-desc" v-if="effect.description">{{ effect.description }}</p>
          <div class="effect-prompt" v-if="effect.prompt">
            <label>Prompt:</label>
            <div class="prompt-box">
              <span>{{ effect.prompt }}</span>
              <el-button type="text" size="mini" icon="el-icon-document-copy" @click="copyText(effect.prompt)" />
            </div>
          </div>
          <div class="effect-ref" v-if="effect.referenceFile">
            <label>参考图:</label>
            <img :src="effect.referenceFile" class="ref-img" @error="onImgError($event)" />
          </div>
        </div>
        <div class="card-footer">
          <el-button type="text" size="mini" icon="el-icon-edit" @click="openEditDialog(effect, index)">编辑</el-button>
          <el-button type="text" size="mini" icon="el-icon-delete" style="color: #f56c6c;" @click="confirmDelete(index)">删除</el-button>
        </div>
      </el-card>
    </div>

    <!-- 空状态 -->
    <div v-if="!loading && filteredEffects.length === 0" class="empty-state">
      <i class="el-icon-magic-stick"></i>
      <p>暂无特效参考</p>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      :title="editingIndex >= 0 ? '编辑特效' : '新增特效'"
      :visible.sync="showFormDialog"
      width="560px"
      :close-on-click-modal="false"
    >
      <el-form ref="effectForm" :model="form" :rules="formRules" label-width="100px" size="small">
        <el-form-item label="特效名称" prop="name">
          <el-input v-model="form.name" placeholder="如：剑气爆发" />
        </el-form-item>
        <el-form-item label="分类" prop="category">
          <el-select v-model="form.category" placeholder="选择分类" style="width: 100%" allow-create filterable>
            <el-option label="能量爆发" value="能量爆发" />
            <el-option label="速度线" value="速度线" />
            <el-option label="冲击波" value="冲击波" />
            <el-option label="粒子效果" value="粒子效果" />
            <el-option label="氛围" value="氛围" />
            <el-option label="转场" value="转场" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="2" placeholder="特效效果描述" />
        </el-form-item>
        <el-form-item label="Prompt" prop="prompt">
          <el-input v-model="form.prompt" type="textarea" :rows="3" placeholder="生成该特效的 prompt" />
        </el-form-item>
        <el-form-item label="参考图链接">
          <el-input v-model="form.referenceFile" placeholder="参考图文件路径（可选）" />
        </el-form-item>
      </el-form>
      <span slot="footer">
        <el-button @click="showFormDialog = false" size="small">取消</el-button>
        <el-button type="primary" @click="saveEffect" size="small" :loading="saving">保存</el-button>
      </span>
    </el-dialog>

    <!-- 删除确认 -->
    <el-dialog title="确认删除" :visible.sync="showDeleteDialog" width="400px">
      <div class="delete-confirm">
        <i class="el-icon-warning" style="font-size: 28px; color: #f56c6c;"></i>
        <p>确定要删除特效 "<strong>{{ deleteTarget?.name }}</strong>" 吗？</p>
      </div>
      <span slot="footer">
        <el-button @click="showDeleteDialog = false" size="small">取消</el-button>
        <el-button type="danger" @click="deleteEffect" size="small">确认删除</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { getEffectReferences } from '@/api/knowledge'

export default {
  name: 'EffectReference',
  data() {
    return {
      loading: true,
      effects: [],
      searchKeyword: '',
      categoryFilter: '',
      showFormDialog: false,
      showDeleteDialog: false,
      editingIndex: -1,
      deleteIndex: -1,
      saving: false,
      form: {
        name: '',
        category: '',
        description: '',
        prompt: '',
        referenceFile: ''
      },
      formRules: {
        name: [{ required: true, message: '请输入特效名称', trigger: 'blur' }],
        category: [{ required: true, message: '请选择分类', trigger: 'change' }],
        description: [{ required: true, message: '请输入描述', trigger: 'blur' }],
        prompt: [{ required: true, message: '请输入 Prompt', trigger: 'blur' }]
      }
    }
  },
  computed: {
    allCategories() {
      const cats = new Set(this.effects.map(e => e.category))
      return [...cats].sort()
    },
    filteredEffects() {
      let list = this.effects
      if (this.categoryFilter) {
        list = list.filter(e => e.category === this.categoryFilter)
      }
      if (this.searchKeyword) {
        const kw = this.searchKeyword.toLowerCase()
        list = list.filter(e =>
          e.name.toLowerCase().includes(kw) ||
          (e.description && e.description.toLowerCase().includes(kw))
        )
      }
      return list
    },
    deleteTarget() {
      if (this.deleteIndex >= 0) return this.effects[this.deleteIndex]
      return null
    }
  },
  created() {
    this.loadData()
  },
  methods: {
    async loadData() {
      this.loading = true
      const result = await getEffectReferences()
      if (result.success && result.data) {
        this.effects = result.data.effects || []
      } else {
        this.$message.error('加载特效参考失败')
      }
      this.loading = false
    },
    openCreateDialog() {
      this.editingIndex = -1
      this.form = { name: '', category: '', description: '', prompt: '', referenceFile: '' }
      this.showFormDialog = true
    },
    openEditDialog(effect, index) {
      this.editingIndex = index
      this.form = {
        name: effect.name,
        category: effect.category,
        description: effect.description || '',
        prompt: effect.prompt || '',
        referenceFile: effect.referenceFile || ''
      }
      this.showFormDialog = true
    },
    saveEffect() {
      this.$refs.effectForm.validate(valid => {
        if (!valid) return
        this.saving = true
        setTimeout(() => {
          const data = {
            ...this.form,
            id: this.editingIndex >= 0 ? this.effects[this.editingIndex].id : `eff_${String(this.effects.length + 1).padStart(2, '0')}`
          }
          if (this.editingIndex >= 0) {
            this.$set(this.effects, this.editingIndex, data)
            this.$message.success('特效已更新')
          } else {
            this.effects.push(data)
            this.$message.success('特效已创建')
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
    deleteEffect() {
      this.effects.splice(this.deleteIndex, 1)
      this.$message.success('特效已删除')
      this.showDeleteDialog = false
      this.deleteIndex = -1
    },
    copyText(text) {
      navigator.clipboard.writeText(text).then(() => {
        this.$message.success('已复制到剪贴板')
      }).catch(() => {
        this.$message.error('复制失败')
      })
    },
    onImgError(e) {
      e.target.style.display = 'none'
    }
  }
}
</script>

<style scoped>
.effect-reference-page {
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

.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: var(--spacing-md);
}

.effect-card ::v-deep .el-card__body {
  padding: var(--spacing-md);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.card-header h4 {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
}

.effect-desc {
  font-size: var(--font-size-sm);
  color: var(--text-regular);
  margin: 0 0 10px 0;
  line-height: 1.6;
}

.effect-prompt {
  margin-top: var(--spacing-sm);
}

.effect-prompt label,
.effect-ref label {
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
  display: block;
  margin-bottom: 4px;
}

.prompt-box {
  background: #f5f7fa;
  padding: 8px 12px;
  border-radius: 6px;
  font-size: var(--font-size-sm);
  display: flex;
  align-items: flex-start;
  gap: var(--spacing-sm);
  word-break: break-all;
}

.prompt-box span {
  flex: 1;
  line-height: 1.5;
}

.effect-ref {
  margin-top: 10px;
}

.ref-img {
  max-width: 100%;
  max-height: 160px;
  border-radius: 6px;
  margin-top: 6px;
  border: 1px solid var(--border-light);
}

.card-footer {
  display: flex;
  justify-content: flex-end;
  gap: var(--spacing-sm);
  padding-top: 10px;
  margin-top: 10px;
  border-top: 1px solid var(--border-color);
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
