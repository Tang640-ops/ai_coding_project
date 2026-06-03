<template>
  <div class="not-found">
    <div class="not-found-card">
      <h1 class="error-code">404</h1>
      <p class="error-desc">页面不存在</p>
      <p class="error-hint">您访问的页面可能已被移除或暂时不可用</p>
      <el-button type="primary" @click="goHome">返回首页</el-button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'NotFound',
  methods: {
    goHome() {
      this.$router.push('/')
    }
  }
}
</script>

<style scoped>
.not-found {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.not-found-card {
  text-align: center;
  padding: 60px;
}

.error-code {
  font-size: 96px;
  font-weight: 700;
  color: #409EFF;
  margin: 0 0 16px;
  line-height: 1;
}

.error-desc {
  font-size: 20px;
  color: #303133;
  margin: 0 0 8px;
}

.error-hint {
  font-size: 14px;
  color: #909399;
  margin: 0 0 32px;
}
</style>
