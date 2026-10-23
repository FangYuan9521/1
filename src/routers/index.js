import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {path:'/', component: ()=>import('@/views/Home.vue')},
  {path:'/category', component: ()=>import('@/views/Category.vue')},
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

// 黑名单：仅 /profile 需要校验登录状态
const blackList = ['/profile','/message','/history','/collection']

import { base } from "@/api/const"
// 校验登录接口
async function checkLogin() {
  const token = localStorage.getItem('token')
  if (!token) return { ok: false }
  try {
    const res = await fetch(`${base}/user/isLogin`, {
      method: 'GET',
      headers: {
        'Authorization': token
      }
    })
    const data = await res.json()
    if (data.code === 1) {
      return { ok: true }
    } else if (data.code === 401) {
      // 登录失效，清除token
      localStorage.removeItem('token')
      return { ok: false }
    } else {
      return { ok: false }
    }
  } catch (err) {
    // 接口请求失败，视作未登录
    console.error('校验登录接口异常', err)
    return { ok: false }
  }
}

router.beforeEach(async (to, from, next) => {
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
