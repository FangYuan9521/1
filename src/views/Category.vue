<template>
  <div class="resource-page">
    <!-- 顶部：分类栏 -->
    <div class="category-bar">
      <div
        class="category-item"
        :class="{ active: currentCategory === item.id }"
        @click="changeCategory(item.id)"
        v-for="item in categoryList"
        :key="item.id"
      >
        {{ item.categoryName }}
      </div>
    </div>
    <!-- 排序栏 -->
    <div class="sort-bar">
      <span class="sort-label">排序：</span>
      <div
        class="sort-item"
        :class="{ active: currentSortKey === item.key }"
        @click="toggleSort(item.key)"
        v-for="item in sortOptions"
        :key="item.key"
      >
        {{ item.label }}
        <span class="arrow">{{ currentSortKey === item.key ? (isAsc ? '↑' : '↓') : '' }}</span>
      </div>
    </div>
    <!-- 搜索框 -->
    <div class="search-bar">
      <input
        v-model="searchKey"
        type="text"
        placeholder="请输入资源标题搜索"
        class="search-input"
        @keyup.enter="handleSearch(false)"
      />
      <button class="search-btn" @click="handleSearch(false)">搜索</button>
    </div>
    <!-- 资源卡片网格 -->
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
    <!-- PC分页条 -->
    <div class="pagination-bar" v-if="isPC && total > 0">
      <button :disabled="pageNum === 1" @click="prevPage">上一页</button>
      <span class="page-info">第 {{ pageNum }} / {{ pages }} 页</span>
      <button :disabled="pageNum >= pages" @click="nextPage">下一页</button>
    </div>
    <!-- 移动端加载提示 -->
    <div class="load-tip" v-if="!isPC">
      <span v-if="loading">加载中...</span>
      <span v-else-if="noMore">没有更多数据了</span>
    </div>
  </div>
</template>
<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import resource from '@/api/ResourceApi'
const router = useRouter()

const categoryList = ref([])
const currentCategory = ref('')
const sortOptions = ref([
  { label: '默认', key: 'default' },
  { label: '时间', key: 'time' },
  { label: '浏览量', key: 'view' },
  { label: '收藏', key: 'star' }
])
const currentSortKey = ref('default')
const isAsc = ref(false)
const sortType = ref(6)
const searchKey = ref('')
const resourceList = ref([])
const gridRef = ref(null)
const pageNum = ref(1)
const pageSize = ref(10)
const total = ref(0)
const pages = ref(0)
const loading = ref(false)
const noMore = ref(false)
const isPC = ref(true)
const checkDevice = () => {
  isPC.value = window.innerWidth > 768
}
function calcSortType(key, asc) {
  if (key === 'default') return 6
  if (key === 'time') return asc ? 0 : 1
  if (key === 'view') return asc ? 2 : 3
  if (key === 'star') return asc ? 4 : 5
  return 6
}
async function loadCategory() {
  const res = await resource.fetchCategoryList()
  if (res.code === 1) {
    categoryList.value = [{ id: '', categoryName: '全部' }, ...res.data]
  }
}
/**
 * @param isLoadMore true=下拉追加；false=刷新、清空重新加载（排序/切换分类/搜索走这个）
 */
async function handleSearch(isLoadMore = false) {
  if (loading.value) return
  loading.value = true
  console.log('请求参数 sortType:', sortType.value, 'isLoadMore', isLoadMore)
  try {
    const res = await resource.fetchResourceList({
      pageSize: pageSize.value,
      pageNum: pageNum.value,
      input: searchKey.value,
      categoryId: currentCategory.value,
      sortType: sortType.value
    })
    if (res.code === 1) {
      const pageData = res.data
      pages.value = pageData.pages
      total.value = pageData.total
      noMore.value = pageNum.value >= pageData.pages
      if (isLoadMore) {
        resourceList.value.push(...pageData.records)
      } else {
        resourceList.value = pageData.records
      }
      console.log('拿到的数据', pageData.records)
    }
  } catch (err) {
    console.error('请求失败', err)
  } finally {
    loading.value = false
  }
}
const toggleSort = (key) => {
  if(key === 'default'){
    currentSortKey.value = key
    sortType.value = 6
  }else{
    if (currentSortKey.value === key) {
      isAsc.value = !isAsc.value
    } else {
      currentSortKey.value = key
      isAsc.value = false
    }
    sortType.value = calcSortType(currentSortKey.value, isAsc.value)
  }
  resetAndSearch()
}
const changeCategory = (id) => {
  currentCategory.value = id
  resetAndSearch()
}
const resetAndSearch = () => {
  pageNum.value = 1
  noMore.value = false
  handleSearch(false)
}
const prevPage = () => {
  if (pageNum.value > 1) {
    pageNum.value--
    handleSearch(false)
  }
}
const nextPage = () => {
  if (pageNum.value < pages.value) {
    pageNum.value++
    handleSearch(false)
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
    handleSearch(true)
  }
}
onMounted(() => {
  checkDevice()
  window.addEventListener('resize', checkDevice)
  window.addEventListener('scroll', scrollHandler)
  loadCategory()
  handleSearch(false)
})
onUnmounted(() => {
  window.removeEventListener('resize', checkDevice)
  window.removeEventListener('scroll', scrollHandler)
})
</script>
<style scoped>
.resource-page {
  min-height: 100vh;
  padding: 24px  16px;
  width: 100%;
  box-sizing: border-box;
  background-color: rgb(34, 40, 49);
}
.category-bar {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  padding: 14px 0;
  border-bottom: 1px solid rgba(0, 173, 181, 0.15);
  margin-bottom: 14px;
}
.category-item {
  padding: 7px 16px;
  border-radius:  20px;
  background-color: rgba(0, 173, 181, 0.12);
  color: #b9c2cc;
  cursor: pointer;
  user-select: none;
  transition: all 0.25s ease;
}
.category-item.active {
  background-color: rgb(0, 173, 181);
  color: rgb(34, 40, 49);
  font-weight: 600;
}
.category-item:hover:not(.active) {
  background-color: rgba(0, 173, 181, 0.22);
}
.sort-bar {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 0;
  border-bottom: 1px solid rgba(0, 173, 181, 0.15);
  margin-bottom: 14px;
}
.sort-label {
  color: #b9c2cc;
}
.sort-item {
  cursor: pointer;
  color: #89949f;
  transition: color 0.2s;
}
.sort-item.active {
  color: rgb(0, 173, 181);
  font-weight: bold;
}
.arrow {
  margin-left: 4px;
}
.search-bar {
  display: flex;
  gap: 10px;
  padding: 14px 0;
  margin-bottom: 24px;
}
.search-input {
  flex: 1;
  padding: 11px 14px;
  background-color: rgb(42, 49, 59);
  border: 1px solid rgba(0, 173, 181, 0.25);
  border-radius: 8px;
  color: #fff;
  outline: none;
  transition: border-color 0.25s;
}
.search-input:focus {
  border-color: rgb(0, 173, 181);
}
.search-input::placeholder {
  color: #788490;
}
.search-btn {
  padding: 0 22px;
  background-color: rgb(0, 173, 181);
  color: rgb(34, 40, 49);
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: background-color 0.25s;
}
.search-btn:hover {
  background-color: rgb(0, 190, 198);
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
  box-shadow: 0  6px  18px rgba(0, 0, 0, 0.25);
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
  padding:  8px  16px;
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
  .resource-page {
    padding: 12px;
  }
  .pagination-bar {
    display: none;
  }
}
</style>
