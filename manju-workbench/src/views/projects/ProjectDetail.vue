<template>
  <div class="project-detail-page" v-loading="loading">
    <!-- 头部信息栏 -->
    <div class="detail-header" v-if="project">
      <div class="header-top">
        <el-button icon="el-icon-arrow-left" size="small" @click="$router.push('/projects')">返回</el-button>
        <h2 class="header-title">{{ project.name }}</h2>
        <el-tag :type="getStatusType(project.status)" size="small" effect="dark">{{ project.status }}</el-tag>
        <el-button type="primary" size="small" icon="el-icon-edit" @click="showEdit" style="margin-left: auto;">
          编辑基本信息
        </el-button>
      </div>
    </div>

    <!-- 加载中 -->
    <div v-if="loading && !project" class="loading-wrap">
      <i class="el-icon-loading"></i> 加载项目数据...
    </div>

    <!-- 项目不存在 -->
    <div v-else-if="!loading && !project" class="empty-wrap">
      <i class="el-icon-warning"></i>
      <p>项目不存在或加载失败</p>
      <el-button @click="$router.push('/projects')">返回项目列表</el-button>
    </div>

    <!-- Tab 内容区 -->
    <div v-else class="detail-content">
      <el-tabs v-model="activeTab" @tab-click="onTabClick">
        <!-- Tab 1: 基本信息 -->
        <el-tab-pane label="基本信息" name="basic">
          <div class="basic-info">
            <div class="info-grid">
              <div class="info-item">
                <label>项目名称</label>
                <span>{{ project.name }}</span>
              </div>
              <div class="info-item">
                <label>项目状态</label>
                <el-tag :type="getStatusType(project.status)" size="small">{{ project.status }}</el-tag>
              </div>
              <div class="info-item">
                <label>目标时长</label>
                <span>{{ project.targetDuration }} 秒</span>
              </div>
              <div class="info-item">
                <label>分镜进度</label>
                <span>{{ project.completedShots || completedShotCount }} / {{ project.shotCount || project.shots?.length || 0 }} 分镜</span>
                <el-progress
                  :percentage="getProgress()"
                  :color="getProgressColor(project.status)"
                  :stroke-width="8"
                  style="margin-top: 8px;"
                />
              </div>
              <div class="info-item">
                <label>创建时间</label>
                <span>{{ project.createdAt }}</span>
              </div>
              <div class="info-item">
                <label>更新时间</label>
                <span>{{ project.updatedAt }}</span>
              </div>
            </div>
            <div class="info-desc" v-if="project.description">
              <label>项目简介</label>
              <p>{{ project.description }}</p>
            </div>
          </div>
        </el-tab-pane>

        <!-- Tab 2: 分镜脚本 -->
        <el-tab-pane label="分镜脚本" name="storyboard">
          <div class="storyboard-layout">
            <!-- 左侧分镜列表 -->
            <div class="storyboard-left">
              <div class="panel-header">
                <span>分镜列表 ({{ shots.length }})</span>
                <el-button type="primary" size="mini" icon="el-icon-plus" @click="addShot">新增</el-button>
              </div>
              <div class="shot-list">
                <div
                  v-for="(shot, index) in shots"
                  :key="shot.id"
                  class="shot-item"
                  :class="{ active: currentShotIndex === index }"
                  @click="selectShot(index)"
                >
                  <div class="shot-index">{{ String(index + 1).padStart(2, '0') }}</div>
                  <div class="shot-info">
                    <div class="shot-name">{{ shot.name }}</div>
                    <div class="shot-meta">
                      <el-tag :type="getShotStatusType(shot.status)" size="mini">{{ shot.status }}</el-tag>
                      <span class="shot-duration">{{ shot.duration || 5 }}s</span>
                    </div>
                  </div>
                  <el-dropdown trigger="click" @command="(cmd) => handleShotAction(cmd, index)" class="shot-actions">
                    <el-button type="text" size="mini" icon="el-icon-more" @click.stop></el-button>
                    <el-dropdown-menu slot="dropdown">
                      <el-dropdown-item command="up" :disabled="index === 0">上移</el-dropdown-item>
                      <el-dropdown-item command="down" :disabled="index === shots.length - 1">下移</el-dropdown-item>
                      <el-dropdown-item command="delete" divided>删除</el-dropdown-item>
                    </el-dropdown-menu>
                  </el-dropdown>
                </div>
              </div>
            </div>

            <!-- 右侧分镜详情 -->
            <div class="storyboard-right">
              <div v-if="currentShot">
                <div class="shot-detail-header">
                  <h3>{{ currentShot.name }}</h3>
                  <div class="shot-detail-meta">
                    <span><i class="el-icon-time"></i> {{ currentShot.duration || 5 }}s</span>
                    <span v-if="currentShot.characters && currentShot.characters.length">
                      <i class="el-icon-user"></i> {{ currentShot.characters.join(', ') }}
                    </span>
                    <span v-if="currentShot.scenes && currentShot.scenes.length">
                      <i class="el-icon-location"></i> {{ currentShot.scenes.join(', ') }}
                    </span>
                  </div>
                </div>
                <div class="shot-detail-body">
                  <div class="shot-field" v-if="currentShot.description">
                    <label>画面描述</label>
                    <p>{{ currentShot.description }}</p>
                  </div>
                  <div class="shot-field" v-if="currentShot.dialogue">
                    <label>对白 / 旁白</label>
                    <p class="dialogue-text">{{ currentShot.dialogue }}</p>
                  </div>
                  <div class="shot-field" v-if="currentShot.mdFile">
                    <label>详细分镜文档</label>
                    <MarkdownViewer :fileUrl="getShotMdUrl(currentShot.mdFile)" />
                  </div>
                  <div v-if="!currentShot.mdFile && !currentShot.description && !currentShot.dialogue" class="shot-empty">
                    <p>该分镜暂无详细内容</p>
                  </div>
                </div>
              </div>
              <div v-else class="shot-empty">
                <i class="el-icon-film"></i>
                <p>请从左侧选择一个分镜查看详情</p>
              </div>
            </div>
          </div>
        </el-tab-pane>

        <!-- Tab 3: 角色库 -->
        <el-tab-pane label="角色库" name="characters">
          <div class="characters-tab">
            <div v-if="selectedCharacter">
              <div class="character-detail-header">
                <el-button type="text" icon="el-icon-arrow-left" @click="selectedCharacter = null">返回角色列表</el-button>
                <h3>{{ selectedCharacter.name }}</h3>
              </div>
              <div class="character-detail-body">
                <div class="character-images" v-if="characterImages.length">
                  <img v-for="img in characterImages" :key="img" :src="img" class="character-img" @error="onImgError($event)" />
                </div>
                <MarkdownViewer :fileUrl="getProjectFileUrl(selectedCharacter.mdFile)" />
              </div>
            </div>
            <div v-else>
              <div class="panel-header">
                <span>角色列表 ({{ characters.length }})</span>
              </div>
              <div class="card-grid" v-if="characters.length">
                <el-card
                  v-for="char in characters"
                  :key="char.id"
                  class="char-card"
                  shadow="hover"
                  @click.native="selectCharacter(char)"
                >
                  <div class="char-card-cover">
                    <img v-if="char.cover" :src="getProjectFileUrl(char.cover)" @error="onImgError($event)" />
                    <i v-else class="el-icon-user-solid char-placeholder"></i>
                  </div>
                  <div class="char-card-name">{{ char.name }}</div>
                </el-card>
              </div>
              <div v-else class="empty-state">
                <i class="el-icon-user"></i>
                <p>该项目暂无角色数据</p>
              </div>
            </div>
          </div>
        </el-tab-pane>

        <!-- Tab 4: 场景库 -->
        <el-tab-pane label="场景库" name="scenes">
          <div class="scenes-tab">
            <div v-if="selectedScene">
              <div class="scene-detail-header">
                <el-button type="text" icon="el-icon-arrow-left" @click="selectedScene = null">返回场景列表</el-button>
                <h3>{{ selectedScene.name }}</h3>
              </div>
              <div class="scene-detail-body">
                <MarkdownViewer :fileUrl="getProjectFileUrl(selectedScene.mdFile)" />
              </div>
            </div>
            <div v-else>
              <div class="panel-header">
                <span>场景列表 ({{ scenes.length }})</span>
              </div>
              <div class="card-grid" v-if="scenes.length">
                <el-card
                  v-for="scene in scenes"
                  :key="scene.id"
                  class="scene-card"
                  shadow="hover"
                  @click.native="selectScene(scene)"
                >
                  <div class="scene-card-cover">
                    <img v-if="scene.cover" :src="getProjectFileUrl(scene.cover)" @error="onImgError($event)" />
                    <i v-else class="el-icon-location scene-placeholder"></i>
                  </div>
                  <div class="scene-card-name">{{ scene.name }}</div>
                </el-card>
              </div>
              <div v-else class="empty-state">
                <i class="el-icon-location"></i>
                <p>该项目暂无场景数据</p>
              </div>
            </div>
          </div>
        </el-tab-pane>

        <!-- Tab 5: 提示词记录 -->
        <el-tab-pane label="提示词记录" name="prompts">
          <div class="prompts-tab">
            <div class="panel-header">
              <span>提示词记录 ({{ prompts.length }})</span>
            </div>
            <el-table v-if="prompts.length" :data="prompts" stripe size="small" style="width: 100%">
              <el-table-column prop="tool" label="工具" width="80">
                <template slot-scope="scope">
                  <el-tag size="mini" type="primary">{{ scope.row.tool }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="category" label="分类" width="120" />
              <el-table-column prop="content" label="提示词内容" min-width="300">
                <template slot-scope="scope">
                  <div class="prompt-content-cell">
                    <span class="prompt-text">{{ scope.row.content }}</span>
                    <el-button
                      type="text"
                      size="mini"
                      icon="el-icon-document-copy"
                      @click="copyText(scope.row.content)"
                      title="复制"
                    />
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="relatedShot" label="关联分镜" width="100">
                <template slot-scope="scope">
                  <span v-if="scope.row.relatedShot">{{ getShotNameById(scope.row.relatedShot) }}</span>
                  <span v-else style="color: #c0c4cc;">-</span>
                </template>
              </el-table-column>
              <el-table-column prop="rating" label="评分" width="80">
                <template slot-scope="scope">
                  <el-rate
                    :value="scope.row.rating"
                    disabled
                    disabled-void-color="#c0c4cc"
                    text-color="#e6a23c"
                    :max="5"
                    style="display: inline-block;"
                  />
                </template>
              </el-table-column>
            </el-table>
            <div v-else class="empty-state">
              <i class="el-icon-document"></i>
              <p>该项目暂无提示词记录</p>
            </div>
          </div>
        </el-tab-pane>

        <!-- Tab 6: 特效参考 -->
        <el-tab-pane label="特效参考" name="effects">
          <div class="effects-tab">
            <div class="panel-header">
              <span>特效参考 ({{ effects.length }})</span>
            </div>
            <div class="card-grid" v-if="effects.length">
              <el-card v-for="effect in effects" :key="effect.id" class="effect-card" shadow="hover">
                <div class="effect-card-header">
                  <h4>{{ effect.name }}</h4>
                  <el-tag size="mini" type="success">{{ effect.category }}</el-tag>
                </div>
                <div class="effect-card-body">
                  <p class="effect-desc">{{ effect.description }}</p>
                  <div class="effect-prompt" v-if="effect.prompt">
                    <label>Prompt:</label>
                    <div class="prompt-box">
                      <span>{{ effect.prompt }}</span>
                      <el-button
                        type="text"
                        size="mini"
                        icon="el-icon-document-copy"
                        @click="copyText(effect.prompt)"
                      />
                    </div>
                  </div>
                  <div class="effect-ref" v-if="effect.referenceFile">
                    <label>参考图:</label>
                    <img :src="getProjectFileUrl(effect.referenceFile)" class="effect-ref-img" @error="onImgError($event)" />
                  </div>
                </div>
              </el-card>
            </div>
            <div v-else class="empty-state">
              <i class="el-icon-magic-stick"></i>
              <p>该项目暂无特效参考</p>
            </div>
          </div>
        </el-tab-pane>

        <!-- Tab 7: 素材产出 -->
        <el-tab-pane label="素材产出" name="assets">
          <div class="assets-tab">
            <div class="panel-header">
              <span>素材产出记录</span>
            </div>
            <div v-if="allAssets.length">
              <div v-for="group in groupedAssets" :key="group.shotId" class="asset-group">
                <h4 class="asset-group-title">
                  <i class="el-icon-film"></i>
                  {{ group.shotName }}
                </h4>
                <el-table :data="group.assets" stripe size="small" style="width: 100%">
                  <el-table-column prop="tool" label="工具" width="80">
                    <template slot-scope="scope">
                      <el-tag size="mini" type="primary">{{ scope.row.tool }}</el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column prop="prompt" label="Prompt" min-width="200">
                    <template slot-scope="scope">
                      <div class="prompt-content-cell">
                        <span class="prompt-text">{{ scope.row.prompt }}</span>
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column prop="resultFile" label="结果" width="120">
                    <template slot-scope="scope">
                      <span v-if="scope.row.resultFile" class="result-link">{{ scope.row.resultFile }}</span>
                      <span v-else style="color: #c0c4cc;">-</span>
                    </template>
                  </el-table-column>
                  <el-table-column prop="rating" label="评分" width="100">
                    <template slot-scope="scope">
                      <el-rate
                        :value="scope.row.rating"
                        disabled
                        disabled-void-color="#c0c4cc"
                        :max="5"
                        style="display: inline-block;"
                      />
                    </template>
                  </el-table-column>
                  <el-table-column prop="adopted" label="采用" width="70">
                    <template slot-scope="scope">
                      <el-tag :type="scope.row.adopted ? 'success' : 'info'" size="mini" effect="plain">
                        {{ scope.row.adopted ? '是' : '否' }}
                      </el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column prop="note" label="备注" width="150" />
                </el-table>
              </div>
            </div>
            <div v-else class="empty-state">
              <i class="el-icon-picture-outline"></i>
              <p>暂无素材产出记录</p>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 编辑基本信息弹窗 -->
    <el-dialog title="编辑基本信息" :visible.sync="showEditDialog" width="500px" :close-on-click-modal="false">
      <el-form v-if="project" :model="editForm" label-width="100px" size="small">
        <el-form-item label="项目名称">
          <el-input v-model="editForm.name" />
        </el-form-item>
        <el-form-item label="项目状态">
          <el-select v-model="editForm.status" style="width: 100%">
            <el-option label="策划中" value="策划中" />
            <el-option label="制作中" value="制作中" />
            <el-option label="后期" value="后期" />
            <el-option label="完成" value="完成" />
          </el-select>
        </el-form-item>
        <el-form-item label="目标时长">
          <el-input-number v-model="editForm.targetDuration" :min="5" :max="300" :step="5" />
          <span style="margin-left: 8px; color: #909399;">秒</span>
        </el-form-item>
        <el-form-item label="简介">
          <el-input v-model="editForm.description" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <span slot="footer">
        <el-button @click="showEditDialog = false" size="small">取消</el-button>
        <el-button type="primary" @click="saveEdit" size="small">保存</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { getProjectDetail, getProjectFileUrl } from '@/api/project'
import MarkdownViewer from '@/components/MarkdownViewer.vue'

export default {
  name: 'ProjectDetail',
  components: { MarkdownViewer },
  data() {
    return {
      loading: true,
      project: null,
      activeTab: 'basic',
      showEditDialog: false,
      editForm: { name: '', status: '', targetDuration: 30, description: '' },
      // 分镜相关
      currentShotIndex: 0,
      // 角色/场景详情
      selectedCharacter: null,
      selectedScene: null,
      characterImages: []
    }
  },
  computed: {
    projectId() {
      return this.$route.params.id
    },
    shots() {
      return this.project?.shots || []
    },
    currentShot() {
      if (this.shots.length === 0) return null
      return this.shots[this.currentShotIndex] || null
    },
    characters() {
      return this.project?.characters || []
    },
    scenes() {
      return this.project?.scenes || []
    },
    prompts() {
      return this.project?.prompts || []
    },
    effects() {
      return this.project?.effects || []
    },
    completedShotCount() {
      return this.shots.filter(s => s.status === '素材确认' || s.status === '完成').length
    },
    allAssets() {
      const assets = []
      this.shots.forEach(shot => {
        if (shot.assets && shot.assets.length) {
          shot.assets.forEach(a => {
            assets.push({ ...a, shotId: shot.id, shotName: shot.name })
          })
        }
      })
      return assets
    },
    groupedAssets() {
      const map = {}
      this.allAssets.forEach(a => {
        if (!map[a.shotId]) {
          map[a.shotId] = { shotId: a.shotId, shotName: a.shotName, assets: [] }
        }
        map[a.shotId].assets.push(a)
      })
      return Object.values(map)
    }
  },
  watch: {
    '$route.params.id': {
      handler() {
        this.loadProject()
      }
    }
  },
  created() {
    this.loadProject()
    // 读取 URL 中的 tab 参数
    const tab = this.$route.query.tab
    if (tab) {
      this.activeTab = tab
    }
  },
  methods: {
    getProjectFileUrl,
    async loadProject() {
      this.loading = true
      this.project = null
      this.currentShotIndex = 0
      this.selectedCharacter = null
      this.selectedScene = null
      const result = await getProjectDetail(this.projectId)
      if (result.success && result.data) {
        this.project = result.data
        document.title = `${this.project.name} - 漫剧工作台`
      }
      this.loading = false
    },
    getStatusType(status) {
      const map = { '策划中': 'info', '制作中': 'warning', '后期': 'primary', '完成': 'success' }
      return map[status] || 'info'
    },
    getProgress() {
      if (!this.project) return 0
      const total = this.project.shotCount || this.shots.length || 1
      const done = this.project.completedShots || this.completedShotCount
      return Math.round((done / total) * 100)
    },
    getProgressColor(status) {
      const map = { '策划中': '#909399', '制作中': '#e6a23c', '后期': '#409EFF', '完成': '#67c23a' }
      return map[status] || '#409EFF'
    },
    getShotStatusType(status) {
      const map = { '未开始': 'info', '脚本完成': 'warning', '素材确认': 'primary', '完成': 'success' }
      return map[status] || 'info'
    },
    getShotNameById(id) {
      const shot = this.shots.find(s => s.id === id)
      return shot ? shot.name : id
    },
    getShotMdUrl(mdFile) {
      return getProjectFileUrl(this.projectId, mdFile)
    },
    onTabClick(tab) {
      // 更新 URL query 参数
      this.$router.replace({
        name: 'ProjectDetail',
        params: { id: this.projectId },
        query: { tab: tab.name }
      }).catch(() => {})
    },
    // 基本信息编辑
    showEdit() {
      this.editForm = {
        name: this.project.name,
        status: this.project.status,
        targetDuration: this.project.targetDuration,
        description: this.project.description || ''
      }
      this.showEditDialog = true
    },
    saveEdit() {
      Object.assign(this.project, this.editForm)
      this.project.updatedAt = new Date().toISOString().slice(0, 10)
      this.$message.success('基本信息已更新')
      this.showEditDialog = false
    },
    // 分镜操作
    selectShot(index) {
      this.currentShotIndex = index
    },
    addShot() {
      const newShot = {
        id: `shot_${String(this.shots.length + 1).padStart(2, '0')}`,
        name: `新分镜 ${this.shots.length + 1}`,
        description: '',
        dialogue: '',
        duration: 5,
        status: '未开始',
        characters: [],
        scenes: [],
        mdFile: '',
        assets: []
      }
      this.shots.push(newShot)
      this.currentShotIndex = this.shots.length - 1
      this.$message.success('已添加新分镜')
    },
    handleShotAction(cmd, index) {
      switch (cmd) {
        case 'up':
          if (index > 0) {
            const temp = this.shots[index]
            this.$set(this.shots, index, this.shots[index - 1])
            this.$set(this.shots, index - 1, temp)
            if (this.currentShotIndex === index) this.currentShotIndex = index - 1
            else if (this.currentShotIndex === index - 1) this.currentShotIndex = index
          }
          break
        case 'down':
          if (index < this.shots.length - 1) {
            const temp = this.shots[index]
            this.$set(this.shots, index, this.shots[index + 1])
            this.$set(this.shots, index + 1, temp)
            if (this.currentShotIndex === index) this.currentShotIndex = index + 1
            else if (this.currentShotIndex === index + 1) this.currentShotIndex = index
          }
          break
        case 'delete':
          this.$confirm('确定删除该分镜吗？', '确认删除', { type: 'warning' }).then(() => {
            this.shots.splice(index, 1)
            if (this.currentShotIndex >= this.shots.length) {
              this.currentShotIndex = Math.max(0, this.shots.length - 1)
            }
            this.$message.success('分镜已删除')
          }).catch(() => {})
          break
      }
    },
    // 角色/场景选择
    selectCharacter(char) {
      this.selectedCharacter = char
      // 尝试加载角色图片
      this.characterImages = []
    },
    selectScene(scene) {
      this.selectedScene = scene
    },
    // 复制文本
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
.project-detail-page {
  max-width: 1200px;
}

.detail-header {
  margin-bottom: var(--spacing-md);
}

.header-top {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-title {
  font-size: var(--font-size-xl);
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.loading-wrap,
.empty-wrap {
  text-align: center;
  padding: 80px 0;
  color: var(--text-secondary);
}

.empty-wrap i {
  font-size: 48px;
  display: block;
  margin-bottom: 12px;
}

/* 基本信息 */
.basic-info {
  background: var(--bg-card);
  border-radius: var(--radius-base);
  padding: var(--spacing-lg);
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: var(--spacing-lg);
}

.info-item label {
  display: block;
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  margin-bottom: 6px;
}

.info-item span {
  font-size: var(--font-size-base);
  color: var(--text-primary);
  font-weight: 500;
}

.info-desc {
  margin-top: var(--spacing-lg);
  padding-top: var(--spacing-lg);
  border-top: 1px solid var(--border-color);
}

.info-desc label {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  display: block;
  margin-bottom: var(--spacing-sm);
}

.info-desc p {
  font-size: var(--font-size-base);
  color: var(--text-regular);
  line-height: 1.8;
  margin: 0;
}

/* 分镜脚本 - 左右分栏 */
.storyboard-layout {
  display: flex;
  gap: var(--spacing-md);
  min-height: 500px;
}

.storyboard-left {
  width: 240px;
  flex-shrink: 0;
  background: var(--bg-card);
  border-radius: var(--radius-base);
  overflow: hidden;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-color);
  font-size: var(--font-size-base);
  font-weight: 500;
  color: var(--text-primary);
}

.shot-list {
  max-height: 600px;
  overflow-y: auto;
}

.shot-item {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  cursor: pointer;
  border-bottom: 1px solid var(--border-color);
  transition: background var(--transition-base);
}

.shot-item:hover {
  background: #f5f7fa;
}

.shot-item.active {
  background: #ecf5ff;
  border-left: 3px solid var(--color-primary);
}

.shot-index {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--bg-page);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--font-size-sm);
  font-weight: 600;
  color: var(--text-regular);
  flex-shrink: 0;
  margin-right: 10px;
}

.shot-item.active .shot-index {
  background: var(--color-primary);
  color: #fff;
}

.shot-info {
  flex: 1;
  min-width: 0;
}

.shot-name {
  font-size: var(--font-size-sm);
  font-weight: 500;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.shot-meta {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  margin-top: var(--spacing-xs);
}

.shot-duration {
  font-size: 11px;
  color: var(--text-secondary);
}

.shot-actions {
  flex-shrink: 0;
}

.storyboard-right {
  flex: 1;
  background: var(--bg-card);
  border-radius: var(--radius-base);
  padding: var(--spacing-lg);
  min-width: 0;
}

.shot-detail-header h3 {
  font-size: var(--font-size-lg);
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 10px 0;
}

.shot-detail-meta {
  display: flex;
  gap: var(--spacing-lg);
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  margin-bottom: var(--spacing-lg);
  padding-bottom: var(--spacing-md);
  border-bottom: 1px solid var(--border-color);
}

.shot-detail-meta i {
  margin-right: 4px;
}

.shot-field {
  margin-bottom: var(--spacing-md);
}

.shot-field label {
  display: block;
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  margin-bottom: 6px;
}

.shot-field p {
  font-size: var(--font-size-base);
  color: var(--text-regular);
  line-height: 1.8;
  margin: 0;
}

.dialogue-text {
  font-style: italic;
  background: #f5f7fa;
  padding: 10px 14px;
  border-radius: 6px;
  border-left: 3px solid var(--color-primary);
}

.shot-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  color: var(--text-placeholder);
}

.shot-empty i {
  font-size: 48px;
  margin-bottom: 12px;
}

/* 角色库 & 场景库 */
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: var(--spacing-md);
  padding: var(--spacing-md);
}

.char-card,
.scene-card {
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  border-radius: var(--radius-base);
  overflow: hidden;
}

.char-card:hover,
.scene-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-card);
}

.char-card ::v-deep .el-card__body,
.scene-card ::v-deep .el-card__body {
  padding: 0;
}

.char-card-cover,
.scene-card-cover {
  height: 140px;
  background: #f5f7fa;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.char-card-cover img,
.scene-card-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.char-placeholder,
.scene-placeholder {
  font-size: 48px;
  color: var(--text-placeholder);
}

.char-card-name,
.scene-card-name {
  padding: 12px;
  text-align: center;
  font-size: var(--font-size-base);
  font-weight: 500;
  color: var(--text-primary);
}

.character-detail-header,
.scene-detail-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: var(--spacing-md);
}

.character-detail-header h3,
.scene-detail-header h3 {
  font-size: var(--font-size-lg);
  font-weight: 600;
  margin: 0;
}

.character-images {
  display: flex;
  gap: 12px;
  margin-bottom: var(--spacing-md);
  flex-wrap: wrap;
}

.character-img {
  width: 200px;
  height: 200px;
  object-fit: cover;
  border-radius: var(--radius-base);
  border: 1px solid var(--border-light);
}

/* 提示词 & 素材 */
.prompts-tab,
.assets-tab,
.effects-tab {
  background: var(--bg-card);
  border-radius: var(--radius-base);
  overflow: hidden;
}

.prompt-content-cell {
  display: flex;
  align-items: flex-start;
  gap: var(--spacing-sm);
}

.prompt-text {
  flex: 1;
  word-break: break-all;
  line-height: 1.6;
  font-size: var(--font-size-sm);
}

/* 特效卡片 */
.effect-card {
  margin: 0;
}

.effect-card ::v-deep .el-card__body {
  padding: var(--spacing-md);
}

.effect-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.effect-card-header h4 {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
}

.effect-desc {
  font-size: var(--font-size-sm);
  color: var(--text-regular);
  margin: 0 0 10px 0;
  line-height: 1.6;
}

.effect-prompt {
  margin-top: 10px;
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

.effect-ref-img {
  max-width: 100%;
  max-height: 200px;
  border-radius: 6px;
  margin-top: 6px;
}

/* 素材产出分组 */
.asset-group {
  padding: 0 16px 16px;
}

.asset-group-title {
  font-size: var(--font-size-base);
  font-weight: 600;
  color: var(--text-primary);
  margin: 16px 0 10px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.result-link {
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
  word-break: break-all;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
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
</style>
