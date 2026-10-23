<template>
  <div class="message-page">
    <div class="header-bar">
      <h1>消息中心</h1>
      <div class="action-group">
        <button class="tab-btn" :class="{active: !showAll}" @click="switchTab(false)">未读消息</button>
        <button class="tab-btn" :class="{active: showAll}" @click="switchTab(true)">全部消息</button>
        <button v-if="unreadTotal > 0 && !showAll" class="read-all-btn" @click="handleReadAll">一键标为已读</button>
      </div>
    </div>

    <div v-if="loading" class="tip-text">加载中...</div>
    <div v-else-if="msgList.length === 0" class="tip-text">暂无消息</div>

    <div class="msg-list">
      <div
        class="msg-item"
        v-for="item in msgList"
        :key="item.id"
        :class="{unread: item.isRead === 0}"
        @click="openModal(item)"
      >
        <div class="msg-content-preview">{{ getPreview(item.content) }}</div>
        <div class="msg-time">{{ formatTime(item.createAt) }}</div>
      </div>
    </div>

    <!-- 弹窗 -->
    <div v-if="modalVisible" class="modal-mask" @click.self="closeModal">
      <div class="modal-box">
        <div class="modal-header">
          <span>消息详情</span>
          <span class="close-btn" @click="closeModal">✕</span>
        </div>
        <div class="modal-body">
          {{ currentMsg.content }}
        </div>
        <div class="modal-footer">
          <span class="modal-time">{{ formatTime(currentMsg.createAt) }}</span>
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
    console.error('获取消息失败', e)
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
.message-page {
  min-height: calc(100vh - 64px);
  background-color: rgb(34, 40, 49);
  padding: 24px;
  color: #eee;
}
.header-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap:16px;
}
h1 {
  margin: 0;
  color: rgb(0, 173, 181);
  font-size: 24px;
}
.action-group {
  display: flex;
  gap:12px;
  align-items: center;
}
.tab-btn {
  padding: 6px 14px;
  border: 1px solid rgb(0, 173, 181);
  background: transparent;
  color: #eee;
  border-radius: 6px;
  cursor: pointer;
}
.tab-btn.active {
  background-color: rgb(0, 173, 181);
  color: #fff;
}
.read-all-btn {
  padding: 6px 14px;
  background-color: rgb(0, 173, 181);
  border: none;
  color: #fff;
  border-radius: 6px;
  cursor: pointer;
}
.tip-text {
  text-align: center;
  padding: 40px 0;
  color: #aaa;
}
.msg-list {
  display: flex;
  flex-direction: column;
  gap:12px;
}
.msg-item {
  padding:16px 20px;
  background-color: rgba(255,255,255,0.06);
  border-radius: 8px;
  border-left: 3px solid transparent;
  cursor: pointer;
  transition: 0.2s;
}
.msg-item:hover {
  background-color: rgba(255,255,255,0.1);
}
.msg-item.unread {
  border-left-color: rgb(0, 173, 181);
  background-color: rgba(0, 173, 181, 0.08);
}
.msg-content-preview {
  font-size:15px;
  margin-bottom: 8px;
}
.msg-time {
  font-size:12px;
  color:#aaa;
}

/* 弹窗遮罩 */
.modal-mask {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}
.modal-box {
  width: 520px;
  max-width: 90%;
  background: rgb(34, 40, 49);
  border-radius: 10px;
  overflow: hidden;
}
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding:14px 20px;
  background: rgb(0, 173, 181);
  color: #fff;
  font-weight: bold;
}
.close-btn {
  cursor: pointer;
  font-size: 18px;
}
.modal-body {
  padding: 24px 20px;
  line-height: 1.6;
  white-space: pre-wrap;
}
.modal-footer {
  padding:12px 20px;
  border-top: 1px solid rgba(255,255,255,0.1);
  color:#aaa;
  font-size:12px;
}
</style>
