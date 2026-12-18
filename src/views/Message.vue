<template>
  <div class="inbox">
    <div class="shell">
      <header class="page-head">
        <div>
          <p class="eyebrow">Inbox — 收件箱</p>
          <h1 class="page-title">消息中心</h1>
        </div>
        <div class="page-head__aside">
          <span class="meta-line">{{ showAll ? "全部信件" : "未读信件" }} · {{ msgList.length }} 封</span>
        </div>
      </header>

      <div class="inbox__bar">
        <div class="inbox__tabs">
          <button
            type="button"
            class="inbox__tab"
            :class="{ 'is-active': !showAll }"
            @click="switchTab(false)"
          >
            未读
            <span v-if="unreadTotal > 0" class="inbox__tab-num">{{ unreadTotal }}</span>
          </button>
          <button
            type="button"
            class="inbox__tab"
            :class="{ 'is-active': showAll }"
            @click="switchTab(true)"
          >
            全部
          </button>
        </div>
        <button
          v-if="unreadTotal > 0 && !showAll"
          class="btn btn--quiet inbox__readall"
          type="button"
          @click="handleReadAll"
        >
          全部标为已读 →
        </button>
      </div>

      <p v-if="loading" class="inbox__state">正在取信…</p>

      <ol v-else-if="msgList.length" class="letters">
        <li
          v-for="(item, i) in msgList"
          :key="item.id"
          class="letter"
          :class="{ 'is-unread': item.isRead === 0 }"
          @click="openModal(item)"
        >
          <span class="letter__no">{{ pad(i + 1) }}</span>
          <span class="letter__mark" aria-hidden="true"></span>
          <div class="letter__body">
            <p class="letter__preview">{{ getPreview(item.content) }}</p>
            <p class="letter__meta">
              <span class="tag tag--accent" v-if="item.isRead === 0">未读</span>
              <span class="letter__time">{{ formatTime(item.createAt) }}</span>
            </p>
          </div>
          <span class="letter__arrow">→</span>
        </li>
      </ol>

      <p v-else class="empty-note">
        收件箱是空的。
        <span>审核结果与回复会出现在这里</span>
      </p>
    </div>

    <!-- 信件 -->
    <div v-if="modalVisible" class="mask" @click.self="closeModal">
      <div class="sheet letter-sheet">
        <div class="sheet__head">
          <span class="eyebrow">信件 / Letter</span>
          <button class="letter-sheet__close" type="button" @click="closeModal" aria-label="关闭">
            ×
          </button>
        </div>
        <p class="letter-sheet__body">{{ currentMsg.content }}</p>
        <div class="letter-sheet__foot">
          <span class="eyebrow">{{ formatTime(currentMsg.createAt) }}</span>
          <span class="eyebrow">RESBOX / NOTICE</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import InteractionApi from '@/api/InteractionApi'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const loading = ref(false)
const showAll = ref(false)
const msgList = ref([])
const unreadTotal = ref(0)
const token = localStorage.getItem('token')

const modalVisible = ref(false)
const currentMsg = ref(null)

const pad = (n) => String(n).padStart(2, '0')

// 内容预览，最多展示40字
const getPreview = (text) => {
  if (!text) return ''
  if (text.length <= 40) return text
  return text.slice(0, 40) + '...'
}

const switchTab = (isAll) => {
  showAll.value = isAll
  fetchMessage()
}

const fetchMessage = async () => {
  if (!token) return
  loading.value = true
  try {
    let res
    if (showAll.value) {
      res = await InteractionApi.getMessageList(token)
    } else {
      res = await InteractionApi.getUnreadMessageList(token)
    }
    if (res.code === 1) {
      msgList.value = res.data || []
      if (!showAll.value) {
        unreadTotal.value = msgList.value.length
        userStore.unreadMsg = unreadTotal.value
      }
    }
  } catch (e) {
    // console.error('获取消息失败', e)
  } finally {
    loading.value = false
  }
}

// 打开弹窗 + 标记单条已读
const openModal = async (item) => {
  currentMsg.value = item
  modalVisible.value = true
  // 未读才调用接口标记已读
  if (item.isRead === 0) {
    await InteractionApi.readMessage(token, item.id)
  }
}

const closeModal = () => {
  modalVisible.value = false
  currentMsg.value = null
  // 关闭弹窗刷新列表，同步状态和红点
  fetchMessage()
}

const handleReadAll = async () => {
  if (!token) return
  const res = await InteractionApi.readAllMessage(token)
  if (res.code === 1) {
    fetchMessage()
  }
}

const formatTime = (str) => {
  if (!str) return ''
  return str.replace('T', ' ')
}

onMounted(() => {
  fetchMessage()
})
</script>

<style scoped>
.inbox {
  padding-bottom: 20px;
}

.inbox__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 0;
  border-top: 1px solid var(--ink);
  border-bottom: 1px solid var(--rule);
  flex-wrap: wrap;
}
.inbox__tabs {
  display: flex;
  gap: 20px;
}
.inbox__tab {
  border: 0;
  background: none;
  padding: 6px 0;
  cursor: pointer;
  font-family: var(--serif);
  font-size: 1.02rem;
  color: var(--ink-ghost);
  border-bottom: 1px solid transparent;
  transition: color 0.2s, border-color 0.2s;
}
.inbox__tab:hover {
  color: var(--ink);
}
.inbox__tab.is-active {
  color: var(--ink);
  border-bottom-color: var(--accent);
}
.inbox__tab-num {
  font-family: var(--mono);
  font-size: 10px;
  color: var(--accent);
  margin-left: 4px;
}

.inbox__readall {
  font-size: 10.5px;
}

.inbox__state {
  padding: 50px 0;
  font-family: var(--serif);
  color: var(--ink-faint);
}

.letters {
  border-bottom: 1px solid var(--rule);
}
.letter {
  display: grid;
  grid-template-columns: 34px 10px minmax(0, 1fr) 24px;
  align-items: center;
  gap: 14px;
  padding: 17px 4px;
  border-bottom: 1px solid var(--rule);
  cursor: pointer;
  transition: background 0.2s;
}
.letter:last-child {
  border-bottom: 0;
}
.letter:hover {
  background: var(--paper-raised);
}
.letter__no {
  font-family: var(--mono);
  font-size: 10px;
  color: var(--ink-ghost);
  letter-spacing: 0.06em;
}
.letter__mark {
  width: 6px;
  height: 6px;
  background: transparent;
  border: 1px solid var(--rule-strong);
}
.letter.is-unread .letter__mark {
  background: var(--accent);
  border-color: var(--accent);
}
.letter__body {
  min-width: 0;
}
.letter__preview {
  font-family: var(--serif);
  font-size: 1.02rem;
  line-height: 1.6;
  color: var(--ink-soft);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.letter.is-unread .letter__preview {
  color: var(--ink);
}
.letter__meta {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 6px;
}
.letter__time {
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: 0.05em;
  color: var(--ink-ghost);
}
.letter__arrow {
  font-family: var(--mono);
  font-size: 14px;
  color: var(--ink-ghost);
  text-align: right;
  transition: color 0.2s, transform 0.2s;
}
.letter:hover .letter__arrow {
  color: var(--accent);
  transform: translateX(3px);
}

/* 信件弹层 */
.letter-sheet {
  width: min(620px, 100%);
}
.letter-sheet__close {
  border: 0;
  background: none;
  cursor: pointer;
  font-family: var(--mono);
  font-size: 18px;
  color: var(--ink-faint);
  line-height: 1;
  padding: 0 2px;
}
.letter-sheet__close:hover {
  color: var(--accent);
}
.letter-sheet__body {
  padding: clamp(24px, 3.4vw, 38px) 0;
  font-family: var(--serif);
  font-size: clamp(1.05rem, 1.6vw, 1.2rem);
  line-height: 1.95;
  color: var(--ink-soft);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.letter-sheet__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 14px;
  border-top: 1px solid var(--rule);
  color: var(--ink-ghost);
}

@media (max-width: 640px) {
  .letter {
    grid-template-columns: 26px 8px minmax(0, 1fr) 18px;
    gap: 10px;
    padding: 14px 2px;
  }
  .letter__preview {
    white-space: normal;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
  }
}
</style>
