import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {path:'/', component: ()=>import('@/views/Home.vue')},
  {path:'/category', component: ()=>import('@/views/Category.vue')},
  {path:'/collection', component: ()=>import('@/views/Collection.vue')},
  {path:'/history', component: ()=>import('@/views/History.vue')},
  {path:'/message', component: ()=>import('@/views/Message.vue')},
  {path:'/login', component: ()=>import('@/views/Login.vue')},
  {path:'/profile', component: ()=>import('@/views/Profile.vue')},
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
