<template>
  <div class="catalog">
    <div class="shell">
      <div class="page-head">
        <div>
          <p class="eyebrow">Catalogue — 资源目录</p>
          <h1 class="page-title">资源目录</h1>
        </div>
        <div class="page-head__aside">
          <span class="meta-line">{{ currentCategoryName }}</span>
          <span class="meta-line catalog__count">共 {{ total }} 条</span>
        </div>
      </div>

      <p class="catalog__intro">
        ResBox 资源目录按分类收录开源项目、开发工具、学习资料与设计素材。条目由编辑人工整理，
        可按时间、浏览量、收藏数排序，也可以在标题中检索关键词。
      </p>

      <div class="catalog__grid">
        <!-- 左：分类索引 -->
        <aside class="index">
          <p class="eyebrow index__head">分类索引 / Index</p>
          <button
            v-for="(item, i) in categoryList"
            :key="item.id || 'all'"
            type="button"
            class="index__item"
            :class="{ 'is-active': currentCategory === item.id }"
            @click="changeCategory(item.id)"
          >
            <span class="index__no">{{ pad(i + 1) }}</span>
            <span class="index__name">{{ item.categoryName }}</span>
            <span class="index__mark">→</span>
          </button>
          <p class="index__foot">分类由编辑维护；<br />新增分类会出现在这里。</p>
        </aside>

        <!-- 右：工具条 + 列表 -->
        <div class="catalog__main">
          <div class="toolbar">
            <div class="searchline toolbar__search">
              <span class="searchline__mark" aria-hidden="true">⌕</span>
              <input
                v-model="searchKey"
                class="searchline__input"
                type="text"
                placeholder="在标题中检索"
                aria-label="在标题中检索"
                @keyup.enter="handleSearch(false)"
              />
              <button class="toolbar__go" type="button" @click="handleSearch(false)">搜索</button>
            </div>

            <div class="sorts">
              <span class="eyebrow sorts__label">排序</span>
              <button
                v-for="item in sortOptions"
                :key="item.key"
                type="button"
                class="sort"
                :class="{ 'is-active': currentSortKey === item.key }"
                @click="toggleSort(item.key)"
              >
                {{ item.label }}
                <span class="sort__dir" v-if="currentSortKey === item.key && item.key !== 'default'">
                  {{ isAsc ? '↑' : '↓' }}
                </span>
              </button>
            </div>
          </div>

          <div ref="gridRef">
            <EntryList
              :entries="resourceList"
              :loading="loading"
              :start-index="(pageNum - 1) * pageSize"
              show-status
              @open="savePageState"
            >
              <template #empty>
                <p class="empty-note">
                  {{ emptyText }}
                  <span>换个分类，或者清空关键词再试</span>
                </p>
              </template>
            </EntryList>
          </div>

          <div class="pager" v-if="isPC && total > 0">
            <button
              class="pager__btn"
              type="button"
              :disabled="pageNum === 1"
              @click="prevPage"
            >
              ← 上一页
            </button>
            <span class="pager__info">
              <span class="pager__now">{{ pad(pageNum) }}</span>
              <span class="pager__sep">/</span>
              {{ pad(pages || 1) }}
            </span>
            <button
              class="pager__btn"
              type="button"
              :disabled="pageNum >= pages"
              @click="nextPage"
            >
              下一页 →
            </button>
          </div>

          <p class="load-tip" v-if="!isPC">
            <span v-if="loading">正在载入…</span>
            <span v-else-if="noMore">已经到底了</span>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { usePageStateStore } from "@/stores/page";
import resource from "@/api/ResourceApi";
import EntryList from "@/components/EntryList.vue";
import { applySeo } from "@/utils/seo";
const router = useRouter();
const route = useRoute();
const pageStore = usePageStateStore();

const categoryList = ref([]);
const currentCategory = ref("");
const sortOptions = ref([
  { label: "默认", key: "default" },
  { label: "时间", key: "time" },
  { label: "浏览", key: "view" },
  { label: "收藏", key: "star" },
]);
const currentSortKey = ref("default");
const isAsc = ref(false);
const sortType = ref(6);
const searchKey = ref("");
const resourceList = ref([]);
const gridRef = ref(null);
const pageNum = ref(1);
const pageSize = ref(10);
const total = ref(0);
const pages = ref(0);
const loading = ref(false);
const noMore = ref(false);
const isPC = ref(true);

const pad = (n) => String(n).padStart(2, "0");

const currentCategoryName = computed(() => {
  const hit = categoryList.value.find((item) => item.id === currentCategory.value);
  return hit ? hit.categoryName : "全部条目";
});
const emptyText = computed(() =>
  searchKey.value.trim()
    ? `标题里没有 “${searchKey.value.trim()}”。`
    : "这个分类下还没有条目。"
);

const checkDevice = () => {
  isPC.value = window.innerWidth > 768;
};
function calcSortType(key, asc) {
  if (key === "default") return 6;
  if (key === "time") return asc ? 0 : 1;
  if (key === "view") return asc ? 2 : 3;
  if (key === "star") return asc ? 4 : 5;
  return 6;
}
async function loadCategory() {
  const res = await resource.fetchCategoryList();
  if (res.code === 1) {
    categoryList.value = [{ id: "", categoryName: "全部" }, ...res.data];
  }
}
/**
 * @param isLoadMore true=下拉追加；false=刷新、清空重新加载（排序/切换分类/搜索走这个）
 */
async function handleSearch(isLoadMore = false) {
  if (loading.value) return;
  loading.value = true;
  try {
    const res = await resource.fetchResourceList({
      pageSize: pageSize.value,
      pageNum: pageNum.value,
      input: searchKey.value,
      categoryId: currentCategory.value,
      sortType: sortType.value,
    });
    if (res.code === 1) {
      const pageData = res.data;
      pages.value = pageData.pages;
      total.value = pageData.total;
      noMore.value = pageNum.value >= pageData.pages;
      if (isLoadMore) {
        resourceList.value.push(...pageData.records);
      } else {
        resourceList.value = pageData.records;
      }
    }
  } catch (err) {
    // console.error("请求失败", err);
  } finally {
    loading.value = false;
  }
}
const toggleSort = (key) => {
  if (key === "default") {
    currentSortKey.value = key;
    sortType.value = 6;
  } else {
    if (currentSortKey.value === key) {
      isAsc.value = !isAsc.value;
    } else {
      currentSortKey.value = key;
      isAsc.value = false;
    }
    sortType.value = calcSortType(currentSortKey.value, isAsc.value);
  }
  resetAndSearch();
};
const changeCategory = (id) => {
  currentCategory.value = id;
  resetAndSearch();
};
const resetAndSearch = () => {
  pageNum.value = 1;
  noMore.value = false;
  handleSearch(false);
};
const prevPage = () => {
  if (pageNum.value > 1) {
    pageNum.value--;
    pageStore.setPage(route.path, pageNum.value, pageSize.value);
    handleSearch(false);
  }
};
const nextPage = () => {
  if (pageNum.value < pages.value) {
    pageNum.value++;
    pageStore.setPage(route.path, pageNum.value, pageSize.value);
    handleSearch(false);
  }
};
const goDetail = (id) => {
  pageStore.setPage(route.path, pageNum.value, pageSize.value);
  router.push(`/detail/${id}`);
};
// EntryList 点击条目时记下当前页码，返回目录时可以停在同一页
const savePageState = () => {
  pageStore.setPage(route.path, pageNum.value, pageSize.value);
};
const scrollHandler = () => {
  if (isPC.value || loading.value || noMore.value) return;
  const dom = gridRef.value;
  if (!dom) return;
  const rect = dom.getBoundingClientRect();
  if (rect.bottom <= window.innerHeight + 100) {
    pageNum.value++;
    pageStore.setPage(route.path, pageNum.value, pageSize.value);
    handleSearch(true);
  }
};
// 目录页可收录；搜索结果页内容随查询变化，标记为 noindex,follow
const syncSeo = () => {
  if (route.path === "/search") {
    const q = searchKey.value.trim();
    applySeo({
      title: q ? `搜索：${q} — ResBox` : "资源检索 — ResBox",
      description: q
        ? `ResBox 中与“${q}”相关的开源项目、开发工具与学习资料检索结果。`
        : "在 ResBox 的标题索引中检索开源项目、开发工具与学习资料。",
      path: "/search",
      robots: "noindex,follow",
    });
    return;
  }
  applySeo({
    title: "资源目录 — 按分类浏览开源项目、开发工具与学习资料",
    description:
      "ResBox 资源目录：按分类收录开源项目、开发工具、学习资料与设计素材，支持按时间、浏览量、收藏数排序和标题检索。",
    path: "/category",
    keywords: ["开源资源目录", "开源项目", "开发工具", "学习资料", "ResBox"],
  });
};

onMounted(async () => {
  checkDevice();
  window.addEventListener("resize", checkDevice);
  window.addEventListener("scroll", scrollHandler);
  loadCategory();
  // 顶部搜索会跳到 /search?q=，这里把它作为关键词
  const keyword = route.query.q;
  if (typeof keyword === "string" && keyword.trim()) {
    searchKey.value = keyword.trim();
  }
  syncSeo();
  // 读取缓存页码
  const cache = pageStore.getPage(route.path);
  pageNum.value = cache.page;
  pageSize.value = cache.size;
  handleSearch(false);
});
onUnmounted(() => {
  window.removeEventListener("resize", checkDevice);
  window.removeEventListener("scroll", scrollHandler);
});

// 已经停在 /search 时再次从导航栏搜索，组件不会重新挂载，需要监听 q
watch(
  () => route.query.q,
  (keyword) => {
    if (typeof keyword !== "string" || !keyword.trim()) return;
    searchKey.value = keyword.trim();
    syncSeo();
    resetAndSearch();
  }
);
</script>

<style scoped>
.catalog {
  padding-bottom: 20px;
}

.catalog__count {
  color: var(--ink-soft);
}

.catalog__intro {
  max-width: 68ch;
  margin-top: 14px;
  padding-bottom: 18px;
  font-size: 14px;
  line-height: 1.8;
  color: var(--ink-faint);
}

.catalog__grid {
  display: grid;
  grid-template-columns: 196px minmax(0, 1fr);
  gap: clamp(28px, 4vw, 60px);
  border-top: 1px solid var(--ink);
  padding-top: 26px;
}

/* 左栏索引 */
.index {
  position: sticky;
  top: calc(var(--nav-h) + 120px);
  align-self: start;
  border-right: 1px solid var(--rule);
  padding-right: 18px;
  min-height: 200px;
}
.index__head {
  margin-bottom: 14px;
  color: var(--ink-ghost);
  white-space: normal;
}
.index__item {
  display: flex;
  align-items: baseline;
  gap: 9px;
  width: 100%;
  padding: 8px 0;
  border: 0;
  border-bottom: 1px solid transparent;
  background: none;
  text-align: left;
  cursor: pointer;
  color: var(--ink-soft);
  transition: color 0.2s, border-color 0.2s;
}
.index__no {
  font-family: var(--mono);
  font-size: 9.5px;
  letter-spacing: 0.06em;
  color: var(--ink-ghost);
  transition: color 0.2s;
}
.index__name {
  flex: 1;
  font-size: 13.5px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.index__mark {
  font-family: var(--mono);
  font-size: 12px;
  opacity: 0;
  transition: opacity 0.2s, transform 0.2s;
}
.index__item:hover {
  color: var(--accent);
}
.index__item:hover .index__mark {
  opacity: 1;
  transform: translateX(2px);
}
.index__item.is-active {
  color: var(--ink);
  border-bottom-color: var(--ink);
}
.index__item.is-active .index__no {
  color: var(--accent);
}
.index__item.is-active .index__mark {
  opacity: 1;
  color: var(--accent);
}
.index__foot {
  margin-top: 22px;
  font-family: var(--mono);
  font-size: 10px;
  line-height: 1.8;
  letter-spacing: 0.04em;
  color: var(--ink-ghost);
}

/* 右栏工具条 */
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 22px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--ink);
  flex-wrap: wrap;
}
.toolbar__search {
  flex: 1;
  min-width: 220px;
  max-width: 360px;
}
.toolbar__go {
  border: 0;
  background: none;
  padding: 0 0 0 12px;
  cursor: pointer;
  font-family: var(--mono);
  font-size: 10.5px;
  letter-spacing: 0.12em;
  color: var(--ink-faint);
  transition: color 0.2s;
}
.toolbar__go:hover {
  color: var(--accent);
}
.sorts {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}
.sorts__label {
  color: var(--ink-ghost);
}
.sort {
  border: 0;
  background: none;
  padding: 2px 0;
  cursor: pointer;
  font-family: var(--mono);
  font-size: 10.5px;
  letter-spacing: 0.1em;
  color: var(--ink-faint);
  border-bottom: 1px solid transparent;
  transition: color 0.2s, border-color 0.2s;
}
.sort:hover {
  color: var(--ink);
}
.sort.is-active {
  color: var(--ink);
  border-bottom-color: var(--accent);
}
.sort__dir {
  color: var(--accent);
  margin-left: 2px;
}

/* 分页 */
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

@media (max-width: 900px) {
  .catalog__grid {
    grid-template-columns: 1fr;
    gap: 26px;
  }
  .index {
    position: static;
    border-right: 0;
    border-bottom: 1px solid var(--rule);
    padding-right: 0;
    padding-bottom: 12px;
    min-height: 0;
  }
  .index__head {
    margin-bottom: 8px;
  }
  .index__item {
    display: inline-flex;
    width: auto;
    margin-right: 18px;
    border-bottom: 1px solid transparent;
  }
  .index__mark,
  .index__foot {
    display: none;
  }
  .toolbar {
    gap: 14px;
  }
  .toolbar__search {
    max-width: none;
  }
}

@media (max-width: 600px) {
  .index {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 14px;
  }
  .index__item {
    margin-right: 0;
    padding: 6px 0;
  }
  .pager {
    display: none;
  }
}
</style>
