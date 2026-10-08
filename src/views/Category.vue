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
        {{ item.name }}
      </div>
    </div>

    <!-- 排序栏 -->
    <div class="sort-bar">
      <span class="sort-label">排序：</span>
      <div
        class="sort-item"
        :class="{ active: currentSort === item.value }"
        @click="changeSort(item.value)"
        v-for="item in sortOptions"
        :key="item.value"
      >
        {{ item.label }}
      </div>
    </div>

    <!-- 搜索框 -->
    <div class="search-bar">
      <input
        v-model="searchKey"
        type="text"
        placeholder="请输入资源标题搜索"
        class="search-input"
        @keyup.enter="handleSearch"
      />
      <button class="search-btn" @click="handleSearch">搜索</button>
    </div>

    <!-- 资源卡片网格 -->
    <div class="resource-grid">
      <div class="resource-card" v-for="res in resourceList" :key="res.id">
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
  </div>
</template>

<script setup>
import { ref } from 'vue'

// 分类
const categoryList = ref([
  { id: '', name: '全部' },
  { id: 'c1', name: '前端资源' },
  { id: 'c2', name: '后端资源' },
  { id: 'c3', name: '工具资源' },
])
const currentCategory = ref('')

// 排序选项
const sortOptions = ref([
  { label: '最新', value: 'new' },
  { label: '热度', value: 'star' },
  { label: '浏览量', value: 'view' },
])
const currentSort = ref('new')

// 搜索
const searchKey = ref('')

// 资源列表（对应后端Resource实体）
const resourceList = ref([
  {
    id: '1',
    title: 'SpringBoot入门教程',
    categoryId: 'c2',
    avatar: '',
    createAt: '2026-09-20T10:00:00',
    updateAt: '2026-09-20T10:00:00',
    status: 1,
    star: 128,
    pageView: 3420
  },
  {
    id: '2',
    title: 'Vue3组合式API实战',
    categoryId: 'c1',
    avatar: '',
    createAt: '2026-09-22T14:30:00',
    updateAt: '2026-09-22T14:30:00',
    status: 1,
    star: 256,
    pageView: 5610
  }
])

// 切换分类
const changeCategory = (id) => {
  currentCategory.value = id
  handleSearch()
}
// 切换排序
const changeSort = (val) => {
  currentSort.value = val
  handleSearch()
}
// 搜索
const handleSearch = () => {
  console.log('查询参数：', {
    categoryId: currentCategory.value,
    sort: currentSort.value,
    keyword: searchKey.value
  })
  // 此处调用后端接口获取resourceList
}

// 时间格式化
const formatTime = (str) => {
  if (!str) return ''
  return new Date(str).toLocaleString()
}
</script>

<style scoped>
.resource-page {
  padding: 16px;
  max-width: 1400px;
  margin: 0 auto;
}

/* 分类栏 独占一行 */
.category-bar {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  padding: 12px 0;
  border-bottom: 1px solid #eee;
  margin-bottom: 12px;
}
.category-item {
  padding: 6px 14px;
  border-radius: 16px;
  background: #f5f5f5;
  cursor: pointer;
  user-select: none;
}
.category-item.active {
  background: #409eff;
  color: #fff;
}

/* 排序栏 独占一行 */
.sort-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding:12px 0;
  border-bottom:1px solid #eee;
  margin-bottom:12px;
}
.sort-label {
  color:#666;
}
.sort-item {
  cursor: pointer;
  color:#666;
}
.sort-item.active {
  color:#409eff;
  font-weight:bold;
}

/* 搜索栏 独占一行 */
.search-bar {
  display: flex;
  gap:8px;
  padding:12px 0;
  margin-bottom:20px;
}
.search-input {
  flex:1;
  padding:8px 12px;
  border:1px solid #ddd;
  border-radius:4px;
}
.search-btn {
  padding:8px 20px;
  background:#409eff;
  color:white;
  border:none;
  border-radius:4px;
  cursor:pointer;
}

/* 网格布局：桌面端多列 */
.resource-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.resource-card {
  border:1px solid #eee;
  border-radius:8px;
  overflow:hidden;
  box-shadow:0 2px 6px rgba(0,0,0,0.05);
}
.card-avatar {
  height:160px;
  background:#fafafa;
  display:flex;
  align-items:center;
  justify-content:center;
}
.card-avatar img {
  width:100%;
  height:100%;
  object-fit:cover;
}
.avatar-default {
  font-size:48px;
  color:#999;
}
.card-body {
  padding:14px;
}
.card-title {
  margin:0 0 10px;
  font-size:16px;
  font-weight:500;
}
.card-meta {
  display:flex;
  gap:16px;
  color:#666;
  font-size:14px;
  margin-bottom:8px;
}
.card-time {
  font-size:13px;
  color:#999;
  margin-bottom:8px;
}
.status-normal {
  color:#67c23a;
}
.status-disable {
  color:#f56c6c;
}

/* 移动端：768px以下卡片独占一行 */
@media (max-width:768px) {
  .resource-grid {
    grid-template-columns: 1fr;
  }
  .resource-page {
    padding:10px;
  }
}
</style>
