<template>
  <el-container class="layout-container">
    <!-- 左侧侧边栏 -->
    <el-aside width="220px" class="layout-aside">
      <div class="logo">
        <h2>漫剧工作台</h2>
      </div>
      <el-menu
        :default-active="activeMenu"
        :default-openeds="defaultOpeneds"
        router
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#409EFF"
        class="sidebar-menu"
      >
        <el-submenu index="projects-group">
          <template slot="title">
            <i class="el-icon-film"></i>
            <span>项目管理</span>
          </template>
          <el-menu-item index="/projects">
            <i class="el-icon-menu"></i>
            <span>项目列表</span>
          </el-menu-item>
        </el-submenu>

        <el-submenu index="knowledge-group">
          <template slot="title">
            <i class="el-icon-collection"></i>
            <span>知识库</span>
          </template>
          <el-menu-item index="/knowledge/prompts">
            <i class="el-icon-document"></i>
            <span>提示词模板库</span>
          </el-menu-item>
          <el-menu-item index="/knowledge/effects">
            <i class="el-icon-magic-stick"></i>
            <span>特效参考库</span>
          </el-menu-item>
          <el-menu-item index="/knowledge/notes">
            <i class="el-icon-edit-outline"></i>
            <span>制作笔记</span>
          </el-menu-item>
        </el-submenu>
      </el-menu>
    </el-aside>

    <!-- 右侧主内容 -->
    <el-container class="layout-main">
      <el-header class="layout-header" height="50px">
        <div class="header-left">
          <span class="page-title">{{ pageTitle }}</span>
        </div>
        <div class="header-right">
          <el-tag size="small" type="info">v0.1.0</el-tag>
        </div>
      </el-header>
      <el-main class="layout-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script>
export default {
  name: 'Layout',
  computed: {
    activeMenu() {
      const path = this.$route.path
      if (path.startsWith('/projects')) return '/projects'
      if (path.startsWith('/knowledge/prompts')) return '/knowledge/prompts'
      if (path.startsWith('/knowledge/effects')) return '/knowledge/effects'
      if (path.startsWith('/knowledge/notes')) return '/knowledge/notes'
      return '/projects'
    },
    defaultOpeneds() {
      return ['projects-group', 'knowledge-group']
    },
    pageTitle() {
      return this.$route.meta?.title || '漫剧制作人工作台'
    }
  }
}
</script>

<style scoped>
.layout-container {
  height: 100vh;
}

.layout-aside {
  background-color: var(--bg-sidebar);
  overflow-y: auto;
  transition: width var(--transition-base);
}

.logo {
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--bg-sidebar-hover);
}

.logo h2 {
  color: #fff;
  font-size: var(--font-size-lg);
  font-weight: 600;
  white-space: nowrap;
}

.sidebar-menu {
  border-right: none;
}

.layout-main {
  background-color: var(--bg-page);
  transition: width var(--transition-base);
}

.layout-header {
  background-color: var(--bg-card);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--spacing-lg);
  box-shadow: var(--shadow-light);
}

.header-left .page-title {
  font-size: var(--font-size-md);
  font-weight: 500;
  color: var(--text-primary);
}

.layout-content {
  padding: var(--spacing-lg);
  overflow-y: auto;
}
</style>
