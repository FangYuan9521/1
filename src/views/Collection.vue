<template>
  <div class="shelf">
    <div class="shell">
      <header class="page-head">
        <div>
          <p class="eyebrow">Collection — 我的收藏</p>
          <h1 class="page-title">收藏</h1>
        </div>
        <div class="page-head__aside">
          <span class="meta-line">共 {{ total }} 条</span>
          <router-link to="/category" class="text-link">继续浏览 <span class="arrow">→</span></router-link>
        </div>
      </header>

      <div ref="gridRef">
        <EntryList :entries="resourceList" :loading="loading">
          <template #empty>
            <p class="empty-note">
              档案盒还是空的。
              <span>在条目页点「收入档案」就会出现在这里</span>
            </p>
          </template>
        </EntryList>
      </div>

      <div class="pager" v-if="isPC && total > 0">
        <button class="pager__btn" type="button" :disabled="pageNum === 1" @click="prevPage">
          ← 上一页
        </button>
        <span class="pager__info">
          <span class="pager__now">{{ pad(pageNum) }}</span>
          <span class="pager__sep">/</span>
          {{ pad(pages || 1) }}
        </span>
        <button class="pager__btn" type="button" :disabled="pageNum >= pages" @click="nextPage">
          下一页 →
        </button>
      </div>

      <p class="load-tip" v-if="!isPC">
        <span v-if="loading">正在载入…</span>
        <span v-else-if="noMore">已经到底了</span>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import InteractionApi from '@/api/InteractionApi'
import ResourceApi from '@/api/ResourceApi'
import EntryList from '@/components/EntryList.vue'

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

const pad = (n) => String(n).padStart(2, '0')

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
    // console.error('加载收藏列表失败', err)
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
.shelf {
  padding-bottom: 20px;
}

.pager {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  margin-top: 26px;
  padding-top: 14px;
}
.pager__btn {
  border: 0;
  background: none;
  padding: 4px 0;
  cursor: pointer;
  font-family: var(--mono);
  font-size: 10.5px;
  letter-spacing: 0.1em;
  color: var(--ink-soft);
  border-bottom: 1px solid var(--rule-strong);
  transition: color 0.2s, border-color 0.2s;
}
.pager__btn:hover:not(:disabled) {
  color: var(--accent);
  border-color: var(--accent);
}
.pager__btn:disabled {
  color: var(--ink-ghost);
  border-color: transparent;
  cursor: not-allowed;
}
.pager__info {
  font-family: var(--mono);
  font-size: 11px;
  letter-spacing: 0.06em;
  color: var(--ink-faint);
}
.pager__now {
  font-size: 16px;
  color: var(--ink);
}
.pager__sep {
  color: var(--ink-ghost);
  padding-inline: 4px;
}
.load-tip {
  margin-top: 20px;
  text-align: center;
  font-family: var(--mono);
  font-size: 10.5px;
  letter-spacing: 0.1em;
  color: var(--ink-ghost);
}
@media (max-width: 600px) {
  .pager {
    display: none;
  }
}
</style>
