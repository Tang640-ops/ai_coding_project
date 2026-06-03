<template>
  <div class="project-list-page">
    <!-- 操作栏 -->
    <div class="toolbar">
      <div class="toolbar-left">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索项目名称"
          prefix-icon="el-icon-search"
          clearable
          size="small"
          style="width: 260px"
        />
        <el-select
          v-model="statusFilter"
          placeholder="状态筛选"
          clearable
          size="small"
          style="width: 140px; margin-left: 12px"
        >
          <el-option label="全部" value="" />
          <el-option label="策划中" value="策划中" />
          <el-option label="制作中" value="制作中" />
          <el-option label="后期" value="后期" />
          <el-option label="完成" value="完成" />
        </el-select>
      </div>
      <div class="toolbar-right">
        <el-button type="primary" size="small" icon="el-icon-plus" @click="showCreateDialog = true">
          新建项目
        </el-button>
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-wrap">
      <i class="el-icon-loading"></i>
      <span>加载项目列表...</span>
    </div>

    <!-- 项目卡片列表 -->
    <div v-else class="project-grid">
      <el-card
        v-for="project in filteredProjects"
        :key="project.id"
        class="project-card"
        shadow="hover"
        @click.native="goToDetail(project.id)"
      >
        <div class="card-cover">
          <img
            :src="getCoverUrl(project)"
            :alt="project.name"
            @error="onCoverError($event)"
          />
          <div class="card-status-tag">
            <el-tag :type="getStatusType(project.status)" size="mini" effect="dark">
              {{ project.status }}
            </el-tag>
          </div>
        </div>
        <div class="card-body">
          <h3 class="card-title">{{ project.name }}</h3>
          <p class="card-desc">{{ project.description }}</p>
          <div class="card-meta">
            <span class="meta-item">
              <i class="el-icon-time"></i> {{ project.targetDuration }}s
            </span>
            <span class="meta-item">
              <i class="el-icon-film"></i> {{ project.completedShots }}/{{ project.shotCount }} 分镜
            </span>
          </div>
          <div class="card-progress">
            <el-progress
              :percentage="getProgress(project)"
              :color="getProgressColor(project.status)"
              :stroke-width="6"
            />
          </div>
          <div class="card-footer">
            <span class="footer-date">{{ project.updatedAt }}</span>
            <el-button
              type="danger"
              icon="el-icon-delete"
              size="mini"
              @click.stop="confirmDelete(project)"
            >删除</el-button>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 空状态 -->
    <div v-if="!loading && filteredProjects.length === 0" class="empty-state">
      <i class="el-icon-folder-opened"></i>
      <p>暂无项目</p>
      <el-button type="primary" size="small" @click="showCreateDialog = true">创建第一个项目</el-button>
    </div>

    <!-- 新建项目弹窗 -->
    <el-dialog title="新建项目" :visible.sync="showCreateDialog" width="500px" :close-on-click-modal="false">
      <el-form ref="createForm" :model="newProject" :rules="formRules" label-width="100px" size="small">
        <el-form-item label="项目名称" prop="name">
          <el-input v-model="newProject.name" placeholder="请输入项目名称" />
        </el-form-item>
        <el-form-item label="项目ID" prop="id">
          <el-input v-model="newProject.id" placeholder="英文标识，如 xingchen-bian" />
        </el-form-item>
        <el-form-item label="简介" prop="description">
          <el-input v-model="newProject.description" type="textarea" :rows="2" placeholder="项目简介" />
        </el-form-item>
        <el-form-item label="目标时长" prop="targetDuration">
          <el-input-number v-model="newProject.targetDuration" :min="5" :max="300" :step="5" />
          <span style="margin-left: 8px; color: #909399;">秒</span>
        </el-form-item>
        <el-form-item label="分镜数量" prop="shotCount">
          <el-input-number v-model="newProject.shotCount" :min="1" :max="60" />
        </el-form-item>
      </el-form>
      <span slot="footer">
        <el-button @click="showCreateDialog = false" size="small">取消</el-button>
        <el-button type="primary" @click="createProject" size="small" :loading="creating">创建</el-button>
      </span>
    </el-dialog>

    <!-- 删除确认弹窗 -->
    <el-dialog title="确认删除" :visible.sync="showDeleteDialog" width="420px">
      <div class="delete-confirm">
        <i class="el-icon-warning" style="font-size: 28px; color: #f56c6c;"></i>
        <p>确定要删除项目 "<strong>{{ deleteTarget?.name }}</strong>" 吗？</p>
        <p class="delete-warning">此操作不可恢复，所有项目数据将被删除。</p>
      </div>
      <span slot="footer">
        <el-button @click="showDeleteDialog = false" size="small">取消</el-button>
        <el-button type="danger" @click="deleteProject" size="small" :loading="deleting">确认删除</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { getProjectList } from '@/api/project'

export default {
  name: 'ProjectList',
  data() {
    return {
      loading: true,
      projects: [],
      searchKeyword: '',
      statusFilter: '',
      showCreateDialog: false,
      showDeleteDialog: false,
      deleteTarget: null,
      creating: false,
      deleting: false,
      newProject: {
        name: '',
        id: '',
        description: '',
        targetDuration: 30,
        shotCount: 4
      },
      formRules: {
        name: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
        id: [
          { required: true, message: '请输入项目ID', trigger: 'blur' },
          { pattern: /^[a-zA-Z0-9_-]+$/, message: '仅支持英文、数字、下划线和连字符', trigger: 'blur' }
        ]
      }
    }
  },
  computed: {
    filteredProjects() {
      let list = this.projects
      if (this.statusFilter) {
        list = list.filter(p => p.status === this.statusFilter)
      }
      if (this.searchKeyword) {
        const keyword = this.searchKeyword.toLowerCase()
        list = list.filter(p =>
          p.name.toLowerCase().includes(keyword) ||
          (p.description && p.description.toLowerCase().includes(keyword))
        )
      }
      return list
    }
  },
  created() {
    this.loadProjects()
  },
  methods: {
    async loadProjects() {
      this.loading = true
      const result = await getProjectList()
      if (result.success) {
        this.projects = result.data || []
      } else {
        this.$message.error('加载项目列表失败')
      }
      this.loading = false
    },
    getCoverUrl(project) {
      if (!project.cover) return ''
      return `/projects/${project.id}/${project.cover}`
    },
    onCoverError(e) {
      e.target.style.display = 'none'
    },
    getStatusType(status) {
      const map = { '策划中': 'info', '制作中': 'warning', '后期': 'primary', '完成': 'success' }
      return map[status] || 'info'
    },
    getProgress(project) {
      if (!project.shotCount) return 0
      return Math.round((project.completedShots / project.shotCount) * 100)
    },
    getProgressColor(status) {
      const map = { '策划中': '#909399', '制作中': '#e6a23c', '后期': '#409EFF', '完成': '#67c23a' }
      return map[status] || '#409EFF'
    },
    goToDetail(id) {
      this.$router.push({ name: 'ProjectDetail', params: { id } })
    },
    confirmDelete(project) {
      this.deleteTarget = project
      this.showDeleteDialog = true
    },
    async deleteProject() {
      this.deleting = true
      // 模拟删除（实际项目中需删除本地文件夹）
      await new Promise(resolve => setTimeout(resolve, 500))
      this.projects = this.projects.filter(p => p.id !== this.deleteTarget.id)
      this.$message.success(`已删除项目 "${this.deleteTarget.name}"`)
      this.showDeleteDialog = false
      this.deleteTarget = null
      this.deleting = false
    },
    createProject() {
      this.$refs.createForm.validate(valid => {
        if (!valid) return
        this.creating = true
        // 模拟创建
        setTimeout(() => {
          const project = {
            id: this.newProject.id,
            name: this.newProject.name,
            cover: '封面.png',
            description: this.newProject.description,
            status: '策划中',
            targetDuration: this.newProject.targetDuration,
            shotCount: this.newProject.shotCount,
            completedShots: 0,
            createdAt: new Date().toISOString().slice(0, 10),
            updatedAt: new Date().toISOString().slice(0, 10)
          }
          this.projects.push(project)
          this.$message.success('项目创建成功')
          this.showCreateDialog = false
          this.creating = false
          // 重置表单
          this.newProject = { name: '', id: '', description: '', targetDuration: 30, shotCount: 4 }
          this.$refs.createForm.resetFields()
        }, 500)
      })
    }
  }
}
</script>

<style scoped>
.project-list-page {
  max-width: 1200px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-lg);
  flex-wrap: wrap;
  gap: 12px;
}

.toolbar-left {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.loading-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 80px 0;
  color: var(--text-secondary);
  font-size: var(--font-size-base);
}

.loading-wrap i {
  font-size: 24px;
  margin-right: 10px;
}

.project-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: var(--spacing-lg);
}

.project-card {
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  border-radius: var(--radius-base);
  overflow: hidden;
}

.project-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-card);
}

.project-card ::v-deep .el-card__body {
  padding: 0;
}

.card-cover {
  position: relative;
  height: 160px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.card-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.card-cover::before {
  content: '📽️';
  font-size: 48px;
  opacity: 0.3;
  position: absolute;
}

.card-status-tag {
  position: absolute;
  top: 10px;
  right: 10px;
}

.card-body {
  padding: var(--spacing-md);
}

.card-title {
  font-size: var(--font-size-md);
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 var(--spacing-sm) 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-desc {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  margin: 0 0 12px 0;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-meta {
  display: flex;
  gap: var(--spacing-md);
  margin-bottom: 10px;
  font-size: var(--font-size-xs);
  color: var(--text-regular);
}

.meta-item i {
  margin-right: 4px;
  font-size: var(--font-size-base);
}

.card-progress {
  margin-bottom: 12px;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 10px;
  border-top: 1px solid var(--border-color);
}

.footer-date {
  font-size: var(--font-size-xs);
  color: var(--text-placeholder);
}

.empty-state {
  text-align: center;
  padding: 80px 0;
  color: var(--text-placeholder);
}

.empty-state i {
  font-size: 64px;
  display: block;
  margin-bottom: var(--spacing-md);
}

.empty-state p {
  font-size: var(--font-size-base);
  margin: 0 0 var(--spacing-md) 0;
}

.delete-confirm {
  text-align: center;
  padding: var(--spacing-lg) 0;
}

.delete-confirm p {
  margin: var(--spacing-md) 0 var(--spacing-sm);
  font-size: var(--font-size-base);
  color: var(--text-primary);
}

.delete-warning {
  color: var(--color-danger) !important;
  font-size: var(--font-size-xs) !important;
}
</style>
