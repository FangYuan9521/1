<template>
  <div class="detail-page">
    <div v-if="loading" class="loading">加载中...</div>
    <div v-else-if="resource" class="container">
      <!-- 封面 -->
      <div v-if="resource.avatar" class="cover-card">
        <img :src="resource.avatar" alt="封面" class="cover-img" @click="openPreview(resource.avatar)" />
      </div>
      <!-- 头部信息 -->
      <div class="header-card">
        <div class="title-wrap">
          <h1 class="title">{{ resource.title }}</h1>
          <div class="meta-row">
            <span class="meta-item">📅 {{ formatTime(resource.createAt) }}</span>
            <span class="meta-item">👁 浏览 {{ resource.pageView }}</span>
            <span class="meta-item">⭐ {{ resource.star }}</span>
            <span class="meta-item">📂 {{ resource.categoryName || '未分类' }}</span>
            <button
              v-if="hasToken"
              class="collect-btn"
              :class="{ collected }"
              @click="toggleCollect"
              :disabled="collectLoading"
            >
              {{ collectLoading ? '操作中...' : (collected ? '已收藏' : '收藏') }}
            </button>
            <button v-if="hasToken" class="report-res-btn" @click="reportResource">举报资源</button>
          </div>
        </div>
      </div>
      <!-- 内容区域 -->
      <div class="content-card">
        <div class="content-title">内容</div>
        <div class="content-list">
          <div
            v-for="(item, idx) in sortedInfoList"
            :key="idx"
            class="content-item"
          >
            <div v-if="item.type === 0" class="text-content">{{ item.content }}</div>
            <div v-else-if="item.type === 1" class="img-item">
              <img :src="item.content" alt="内容图片" @click="openPreview(item.content)" />
            </div>
            <div v-else-if="item.type === 2" class="link-item">
              <a :href="item.content" target="_blank">🔗 {{ item.content }}</a>
            </div>
          </div>
          <div v-if="sortedInfoList.length === 0" class="empty">暂无内容</div>
        </div>
      </div>
      <!-- 评论区 -->
      <div class="comment-card">
        <div class="comment-head">
          <span class="content-title">评论区</span>
          <span class="tip">共 {{ commentList.length }} 条评论</span>
        </div>
        <div class="comment-input">
          <textarea v-model="commentText" placeholder="写下你的评论..." rows="3"></textarea>
          <button class="submit-btn" @click="submitComment">提交评论</button>
        </div>
        <div class="comment-list">
          <div v-for="c in commentList" :key="c.id" class="comment-item">
            <div class="c-top">
              <span class="nickname">{{ c.userNickname }}</span>
              <span class="ctime">{{ formatTime(c.createAt) }}</span>
            </div>
            <div class="c-content">{{ c.content }}</div>
            <div class="c-bottom">
              <button
                v-if="loginUserId === c.userId"
                class="del-c-btn"
                @click="handleDelComment(c.id)"
                :disabled="delCommentLoadingId === c.id"
              >
                {{ delCommentLoadingId === c.id ? '删除中' : '删除' }}
              </button>
              <div v-else-if="hasToken" class="more-wrap">
                <button class="more-btn" @click="toggleMore(c.id)">⋯</button>
                <div v-if="activeMoreId === c.id" class="more-menu">
                  <div class="menu-item" @click="handleReportComment(c.id)">举报评论</div>
                  <div class="menu-item" @click="handleReportUser(c.userId)">举报用户昵称</div>
                </div>
              </div>
            </div>
          </div>
          <div v-if="commentList.length === 0" class="empty">暂无评论，快来抢沙发</div>
        </div>
      </div>
    </div>
    <div v-else class="empty">加载失败或资源不存在</div>
    <!-- 图片预览遮罩层 -->
    <div v-if="previewUrl" class="preview-mask" @click.self="closePreview">
      <img class="preview-img" :src="previewUrl" alt="预览图" />
      <span class="preview-close" @click="closePreview">×</span>
    </div>
  </div>
</template>
<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
import ResourceApi from '@/api/ResourceApi'
import InteractionApi from '@/api/InteractionApi'
const route = useRoute()
const userStore = useUserStore()
const resId = route.params.id
const loading = ref(true)
const resource = ref(null)
const commentList = ref([])
const commentText = ref('')
const collected = ref(false)
const collectLoading = ref(false)
const token = localStorage.getItem('token')
const hasToken = !!token
const loginUserId = computed(() => userStore.userInfo.id)
const delCommentLoadingId = ref(null)
const activeMoreId = ref(null)

// 点击页面空白关闭下拉菜单
const closeMoreMenu = (e) => {
  if (!e.target.closest('.more-wrap')) {
    activeMoreId.value = null
  }
}
onMounted(() => {
  document.addEventListener('click', closeMoreMenu)
})
onUnmounted(() => {
  document.removeEventListener('click', closeMoreMenu)
})
const toggleMore = (cid) => {
  activeMoreId.value = activeMoreId.value === cid ? null : cid
}

// 图片预览
const previewUrl = ref('')
const openPreview = (url) => {
  previewUrl.value = url
  document.body.style.overflow = 'hidden'
}
const closePreview = () => {
  previewUrl.value = ''
  document.body.style.overflow = ''
}
const sortedInfoList = computed(() => {
  const arr = resource.value?.infoList ?? []
  return [...arr].sort((a, b) => a.level - b.level)
})
const loadData = async () => {
  loading.value = true
  try {
    const res = await ResourceApi.fetchResourceDetail(resId)
    if (res.code === 1) {
      resource.value = res.data
    }
    const commentRes = await InteractionApi.commentList(resId)
    if (commentRes.code === 1) {
      commentList.value = commentRes.data ?? []
    }
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}
const reportHistory = async () => {
  if (!token) return
  await InteractionApi.addHistory(token, resId)
}
const fetchCollectStatus = async () => {
  if (!token) return
  const res = await InteractionApi.isCollect(token, resId)
  if (res.code === 1) {
    collected.value = res.data
  }
}
const toggleCollect = async () => {
  if (!token) {
    alert('请先登录')
    return
  }
  collectLoading.value = true
  try {
    const ret = await InteractionApi.addCollect(token, resId)
    if (ret.code === 1) {
      await fetchCollectStatus()
    }
  } catch (e) {
    console.error(e)
  } finally {
    collectLoading.value = false
  }
}
const submitComment = async () => {
  if (!commentText.value.trim()) return
  if (!token) {
    alert('请登录后评论')
    return
  }
  const ret = await InteractionApi.addComment(token, resId, commentText.value.trim())
  if (ret.code === 1) {
    commentText.value = ''
    await loadData()
  }else {
    alert(ret.msg)
    commentText.value = ''
   }
}
const formatTime = (str) => {
  if (!str) return ''
  return new Date(str).toLocaleString()
}

// 举报资源 type=2
const reportResource = async () => {
  if (!confirm('确定举报该资源？')) return
  const res = await InteractionApi.addComplaint(token, resId, 2)
  if(res.code === 1) alert('举报成功')
  else alert(res.msg || '举报失败')
}
// 举报用户昵称 type=1
const handleReportUser = async (targetUserId) => {
  activeMoreId.value = null
  if (!confirm('确定举报该用户昵称？')) return
  const res = await InteractionApi.addComplaint(token, targetUserId, 1)
  if(res.code === 1) alert('举报成功')
  else alert(res.msg || '举报失败')
}
// 举报评论 type=3
const handleReportComment = async (commentId) => {
  activeMoreId.value = null
  if (!confirm('确定举报这条评论？')) return
  const res = await InteractionApi.addComplaint(token, commentId, 3)
  if(res.code === 1) alert('举报成功')
  else alert(res.msg || '举报失败')
}
// 删除评论
const handleDelComment = async (commentId) => {
  if (!confirm('确定删除这条评论？')) return
  delCommentLoadingId.value = commentId
  try {
    const res = await InteractionApi.deleteComment(token, commentId)
    if(res.code === 1) {
      alert('删除成功')
      await loadData()
    } else {
      alert(res.msg || '删除失败')
    }
  } catch (e) {
    console.error(e)
  } finally {
    delCommentLoadingId.value = null
  }
}

onMounted(async () => {
  await loadData()
  await reportHistory()
  if (hasToken) await fetchCollectStatus()
})
</script>
<style scoped>
.detail-page {
  padding: 24px;
  width: 100%;
  box-sizing: border-box;
  background-color: #1f2430;
  min-height: 100vh;
  color: #e6e9ef;
}
.loading, .empty {
  text-align: center;
  padding: 40px;
  font-size: 16px;
  color: #aaa;
}
.container {
  max-width: 1200px;
  margin: 0 auto;
}
.cover-card {
  border-radius: 14px;
  overflow: hidden;
  margin-bottom: 16px;
}
.cover-img {
  width: 100%;
  height: 420px;
  object-fit: contain;
  display: block;
  background: #181c26;
  cursor: zoom-in;
}
.header-card {
  background-color: #272c3a;
  border-radius: 14px;
  padding: 24px;
  margin-bottom: 16px;
}
.title {
  margin: 0 0 12px;
  font-size: 28px;
  font-weight: 600;
  color: #fff;
}
.meta-row {
  display: flex;
  gap: 18px;
  flex-wrap: wrap;
  align-items: center;
}
.meta-item {
  color: #b0b8c4;
  font-size: 14px;
}
.collect-btn {
  border: 1px solid #3684ff;
  padding: 6px 14px;
  border-radius: 8px;
  background: transparent;
  color: #3684ff;
  cursor: pointer;
  transition: all 0.2s;
}
.collect-btn.collected {
  background-color: #3684ff;
  color: #fff;
}
.collect-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.report-res-btn {
  border: 1px solid #ff5555;
  padding: 6px 14px;
  border-radius: 8px;
  background: transparent;
  color: #ff5555;
  cursor: pointer;
  transition: all 0.2s;
}
.report-res-btn:hover {
  background-color: #ff5555;
  color: #fff;
}
.content-card, .comment-card {
  background-color: #272c3a;
  border-radius: 14px;
  padding: 24px;
  margin-bottom: 16px;
}
.content-title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #fff;
}
.content-item {
  padding: 12px 16px;
  background: #2f3545;
  border-radius: 10px;
  margin-bottom: 12px;
}
.text-content {
  line-height: 1.7;
  white-space: pre-wrap;
}
.img-item img {
  width: 100%;
  height: 320px;
  object-fit: contain;
  border-radius: 8px;
  display: block;
  background: #181c26;
  cursor: zoom-in;
}
.link-item a {
  color: #3684ff;
  word-break: break-all;
}
.comment-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.tip {
  color: #999;
  font-size: 14px;
}
.comment-input textarea {
  width: 100%;
  box-sizing: border-box;
  background-color: #2f3545;
  border: 1px solid #3a4154;
  border-radius: 10px;
  padding: 12px;
  color: #fff;
  resize: none;
  margin-bottom: 12px;
}
.submit-btn {
  border: none;
  padding: 8px 18px;
  margin-bottom: 20px;
  border-radius: 8px;
  background-color: #3684ff;
  color: white;
  cursor: pointer;
}
.comment-item {
  padding: 14px;
  background: #2f3545;
  border-radius: 10px;
  margin-bottom: 10px;
  position: relative;
}
.c-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
  font-size: 13px;
  color: #a0a8b8;
}
.nickname {
  color: #e6e9ef;
  font-weight: 500;
}
.c-content {
  line-height: 1.6;
  margin-bottom: 8px;
}
.c-bottom {
  display: flex;
  justify-content: flex-end;
}
.del-c-btn {
  border: 1px solid #ff9500;
  background: transparent;
  color: #ff9500;
  border-radius: 6px;
  padding: 3px 8px;
  cursor: pointer;
  font-size: 12px;
}
.del-c-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.more-wrap {
  position: relative;
}
.more-btn {
  background: transparent;
  border: none;
  color: #999;
  font-size: 18px;
  padding: 2px 6px;
  cursor: pointer;
}
.more-menu {
  position: absolute;
  bottom: 100%;
  right: 0;
  margin-bottom: 6px;
  background: #1f2430;
  border: 1px solid #444b5c;
  border-radius: 8px;
  overflow: hidden;
  z-index: 10;
  min-width: 100px;
}
.menu-item {
  padding: 8px 12px;
  font-size: 13px;
  color: #ff5555;
  cursor: pointer;
  white-space: nowrap;
}
.menu-item:hover {
  background: #272c3a;
}
/* 图片预览样式 */
.preview-mask {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.88);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  box-sizing: border-box;
}
.preview-img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}
.preview-close {
  position: absolute;
  top: 24px;
  right: 32px;
  font-size: 40px;
  color: #fff;
  cursor: pointer;
  user-select: none;
}
@media (max-width:768px) {
  .detail-page {
    padding: 12px;
  }
  .header-card, .content-card, .comment-card {
    padding: 16px;
    border-radius: 10px;
  }
  .title {
    font-size: 20px;
  }
  .meta-row {
    gap: 10px;
  }
  .meta-item {
    font-size: 12px;
  }
  .collect-btn, .report-res-btn {
    padding: 5px 10px;
    font-size: 13px;
  }
  .content-title {
    font-size: 16px;
  }
  .content-item {
    padding: 10px 12px;
  }
  .cover-img {
    height: 220px;
  }
  .img-item img {
    height: 200px;
  }
  .comment-item {
    padding: 10px 12px;
  }
  .submit-btn {
    width: 100%;
    margin-bottom: 20px;
  }
  .preview-close {
    top:12px;
    right:16px;
  }
  .more-menu {
    right: -4px;
  }
  .menu-item {
    padding: 10px 14px;
  }
}
</style>
