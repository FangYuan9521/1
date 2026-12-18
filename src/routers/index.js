import { createRouter, createWebHistory } from 'vue-router'
import { installRouteSeo } from './seo'

const routes = [
  {path:'/', component: ()=>import('@/views/Home.vue')},
  {path:'/category', component: ()=>import('@/views/Category.vue')},
  // 顶部搜索复用分类页：Category 会读取 ?q= 作为关键词
  {path:'/search', component: ()=>import('@/views/Category.vue')},
  {path:'/collection', component: ()=>import('@/views/Collection.vue')},
  {path:'/history', component: ()=>import('@/views/History.vue')},
  {path:'/message', component: ()=>import('@/views/Message.vue')},
  {path:'/login', component: ()=>import('@/views/Login.vue')},
  {path:'/profile', component: ()=>import('@/views/Profile.vue')},
  {path:'/detail/:id', component: ()=>import('@/views/Detail.vue')}
]
const router = createRouter({
  history: createWebHistory(),
  routes
})

// 每次换页恢复路由级 title / description / canonical / robots
installRouteSeo(router)

// 黑名单：仅 /profile 需要校验登录状态
const blackList = ['/profile','/message','/history','/collection']

import { request, clearTokens } from "@/api/http"
// 校验登录接口：request 内部会自动用长 token 无感换新
async function checkLogin() {
  if (!localStorage.getItem('token') && !localStorage.getItem('refreshToken')) {
    return { ok: false }
  }
  try {
    const data = await request('/user/isLogin')
    if (data.code === 1) {
      return { ok: true }
    }
    // 限流是 429，不代表登录失效：保留 token，只让接口层提示“请求过于频繁”
    if (data.code === 429) {
      return { ok: true, throttled: true }
    }
    // 刷新也失败，登录态不可恢复
    clearTokens()
    return { ok: false }
  } catch (err) {
    // 接口请求失败，视作未登录
    // console.error('校验登录接口异常', err)
    return { ok: false }
  }
}

router.beforeEach(async (to, from, next) => {
  // 登录页反向守卫：已登录的人不该再看到登录表单，直接送去个人页
  if (to.path === '/login') {
    const logged = await checkLogin()
    return logged.ok ? next({ path: '/profile' }) : next()
  }

  if (!blackList.includes(to.path)) {
    // 非黑名单页面直接放行
    return next()
  }
  const result = await checkLogin()
  if (result.ok) {
    next()
  } else {
    // 未登录 / token失效，跳登录并带上回跳地址
    next({ path: '/login', query: { redirect: to.fullPath } })
  }
})

export default router
