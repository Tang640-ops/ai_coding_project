import Vue from 'vue'
import VueRouter from 'vue-router'
import Layout from '@/components/Layout.vue'

Vue.use(VueRouter)

const routes = [
  {
    path: '/',
    redirect: '/projects'
  },
  {
    path: '/',
    component: Layout,
    children: [
      {
        path: '/projects',
        name: 'ProjectList',
        component: () => import('@/views/projects/ProjectList.vue'),
        meta: { title: '项目列表' }
      },
      {
        path: '/projects/:id',
        name: 'ProjectDetail',
        component: () => import('@/views/projects/ProjectDetail.vue'),
        meta: { title: '项目详情' }
      },
      {
        path: '/knowledge',
        redirect: '/knowledge/prompts'
      },
      {
        path: '/knowledge/prompts',
        name: 'PromptTemplates',
        component: () => import('@/views/knowledge/PromptTemplates.vue'),
        meta: { title: '提示词模板库' }
      },
      {
        path: '/knowledge/effects',
        name: 'EffectReference',
        component: () => import('@/views/knowledge/EffectReference.vue'),
        meta: { title: '特效参考库' }
      },
      {
        path: '/knowledge/notes',
        name: 'Notes',
        component: () => import('@/views/knowledge/Notes.vue'),
        meta: { title: '制作笔记' }
      },
      {
        path: '/404',
        name: 'NotFound',
        component: () => import('@/views/NotFound.vue'),
        meta: { title: '页面不存在' }
      }
    ]
  },
  {
    path: '*',
    redirect: '/404'
  }
]

const router = new VueRouter({
  mode: 'hash',
  routes
})

// 全局前置守卫：设置页面标题
router.beforeEach((to, from, next) => {
  document.title = to.meta?.title ? `${to.meta.title} - 漫剧工作台` : '漫剧制作人工作台'
  next()
})

export default router
