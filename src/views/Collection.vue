<template>
  <div class="collection-page">
    <h1>收藏</h1>

    <div v-if="loading" class="tip-text">加载中...</div>
    <div v-else-if="resourceList.length === 0" class="tip-text">暂无收藏</div>

    <div class="resource-grid" ref="gridRef">
      <div
        class="resource-card"
        v-for="res in resourceList"
        :key="res.id"
        @click="goDetail(res.id)"
      >
        <div class="card-avatar">
          <img v-if="res.avatar" :src="res.avatar" alt="封面" />
          <div v-else class="avatar-default">{{ res.title.slice(0,1) }}</div>
        </div>
        <div class="card-body">
          <h3 class="card-title">{{ res.title }}</h3>
          <div class="card-meta">
            <span>⭐ {{ res.star }}</span>
            <span>👁 {{ res.pageView }}</span>
          </div>
          <div class="card-time">
            创建：{{ formatTime(res.createAt) }}
          </div>
          <div class="card-status" :class="res.status === 1 ? 'status-normal' : 'status-disable'">
            {{ res.status === 1 ? '正常' : '禁用' }}
          </div>
        </div>
      </div>
    </div>

    <div class="pagination-bar" v-if="isPC && total > 0">
      <button :disabled="pageNum === 1" @click="prevPage">上一页</button>
      <span class="page-info">第 {{ pageNum }} / {{ pages }} 页</span>
      <button :disabled="pageNum >= pages" @click="nextPage">下一页</button>
    </div>

    <div class="load-tip" v-if="!isPC">
      <span v-if="loading">加载中...</span>
      <span v-else-if="noMore">没有更多数据了</span>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import InteractionApi from '@/api/InteractionApi'
import ResourceApi from '@/api/ResourceApi'

const router = useRouter()
const pageNum = ref(1)
const pageSize = ref(10)
const total = ref(0)
const pages = ref(0)
const loading = ref(false)
const noMore = ref(false)
const isPC = ref(true)
const gridRef = ref(null)
const resourceList = ref([])

const checkDevice = () => {
  isPC.value = window.innerWidth > 768
}

async function loadCollect(isLoadMore = false) {
  if (loading.value) return
  loading.value = true
  try {
    const token = localStorage.getItem('token')
    if (!token) return
    const collectRes = await InteractionApi.getCollectList(token, pageNum.value, pageSize.value)
    if (collectRes.code !== 1) return
    const pageData = collectRes.data
    total.value = pageData.total
    pages.value = pageData.pages
    noMore.value = pageNum.value >= pageData.pages

    const resIds = pageData.records.map(item => item.resId)
    if (resIds.length === 0) {
      if (!isLoadMore) resourceList.value = []
      return
    }
    const resourceRes = await ResourceApi.fetchListByIds(resIds)
    if (resourceRes.code === 1 && Array.isArray(resourceRes.data)) {
      if (isLoadMore) {
        resourceList.value.push(...resourceRes.data)
      } else {
        resourceList.value = resourceRes.data
      }
    }
  } catch (err) {
    console.error('加载收藏列表失败', err)
  } finally {
    loading.value = false
  }
}

const prevPage = () => {
  if (pageNum.value > 1) {
    pageNum.value--
    loadCollect(false)
  }
}
const nextPage = () => {
  if (pageNum.value < pages.value) {
    pageNum.value++
    loadCollect(false)
  }
}
const formatTime = (str) => {
  if (!str) return ''
  return new Date(str).toLocaleString()
}
const goDetail = (id) => {
  router.push(`/detail/${id}`)
}
const scrollHandler = () => {
  if (isPC.value || loading.value || noMore.value) return
  const dom = gridRef.value
  if (!dom) return
  const rect = dom.getBoundingClientRect()
  if (rect.bottom <= window.innerHeight + 100) {
    pageNum.value++
    loadCollect(true)
  }
}

onMounted(() => {
  checkDevice()
  window.addEventListener('resize', checkDevice)
  window.addEventListener('scroll', scrollHandler)
  loadCollect(false)
})
onUnmounted(() => {
  window.removeEventListener('resize', checkDevice)
  window.removeEventListener('scroll', scrollHandler)
})
</script>

<style scoped>
.collection-page {
  min-height: 100vh;
  padding: 24px 16px;
  width: 100%;
  box-sizing: border-box;
  background-color: rgb(34, 40, 49);
}
h1 {
  color: rgb(0, 173, 181);
  margin-top: 0;
  margin-bottom: 24px;
}
.tip-text {
  text-align: center;
  padding: 40px 0;
  color: #89949f;
}
.resource-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 20px;
  width: 100%;
}
.resource-card {
  background-color: rgba(42, 49, 59, 0.85);
  border: 1px solid rgba(0, 173, 181, 0.18);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.25);
  transition: transform 0.25s ease, border-color 0.25s;
  cursor: pointer;
}
.resource-card:hover {
  transform: translateY(-4px);
  border-color: rgba(0, 173, 181, 0.45);
}
.card-avatar {
  height: 160px;
  background-color: rgb(34, 40, 49);
  display: flex;
  align-items: center;
  justify-content: center;
}
.card-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.avatar-default {
  font-size: 48px;
  color: rgba(0, 173, 181, 0.35);
}
.card-body {
  padding: 16px;
}
.card-title {
  margin: 0 0 10px;
  font-size: 16px;
  font-weight: 500;
  color: #ffffff;
}
.card-meta {
  display: flex;
  gap: 16px;
  color: #b9c2cc;
  font-size: 14px;
  margin-bottom: 8px;
}
.card-time {
  font-size: 13px;
  color: #788490;
  margin-bottom: 10px;
}
.status-normal {
  color: rgb(0, 173, 181);
}
.status-disable {
  color: #ff7875;
}
.pagination-bar {
  margin-top: 32px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 18px;
}
.pagination-bar button {
  padding: 8px 16px;
  border: 1px solid rgb(0, 173, 181);
  color: rgb(0, 173, 181);
  background: transparent;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.25s;
}
.pagination-bar button:hover:not(:disabled) {
  background-color: rgb(0, 173, 181);
  color: rgb(34, 40, 49);
}
.pagination-bar button:disabled {
  border-color: rgba(0, 173, 181, 0.22);
  color: rgba(0, 173, 181, 0.35);
  cursor: not-allowed;
}
.page-info {
  color: #b9c2cc;
}
.load-tip {
  text-align: center;
  padding: 20px 0;
  color: #89949f;
  font-size: 14px;
}
@media (max-width:768px) {
  .resource-grid {
    grid-template-columns: 1fr;
  }
  .collection-page {
    padding: 12px;
  }
  .pagination-bar {
    display: none;
  }
}
</style>
