<template>
  <div class="profile-page">
    <div v-if="loading" class="loading-wrap">
      <div class="loader"></div>
      <p>加载中...</p>
    </div>
    <div v-else-if="userInfo" class="card">
      <div class="card-header">
        <h1>个人中心</h1>
        <div class="line"></div>
      </div>
      <div class="card-body">
        <div class="info-item">
          <span class="label">用户ID</span>
          <span class="value">{{ userInfo.id }}</span>
        </div>
        <div class="info-item">
          <span class="label">账号</span>
          <span class="value">{{ userInfo.username }}</span>
        </div>
        <div class="info-item">
          <span class="label">昵称</span>
          <span class="value nickname-row">
            {{ userInfo.nickname }}
            <button class="edit-nick-btn" @click="openEditNickModal">修改</button>
          </span>
        </div>
        <div class="info-item">
          <span class="label">角色</span>
          <span class="value">{{ userInfo.roleName }}</span>
        </div>
        <div class="info-item">
          <span class="label">创建时间</span>
          <span class="value">{{ formatDate(userInfo.createAt) }}</span>
        </div>

        <div class="nav-btn-group">
          <button class="nav-btn" @click="router.push('/message')">消息中心</button>
          <button class="nav-btn" @click="router.push('/history')">浏览历史</button>
          <button class="nav-btn" @click="router.push('/collection')">我的收藏</button>
        </div>

        <div class="logout-row">
          <button class="logout-btn" @click="handleLogout" :disabled="logoutLoading">
            {{ logoutLoading ? '登出中...' : '退出登录' }}
          </button>
        </div>
      </div>
    </div>
    <div v-else class="tips">
      获取用户信息失败，请重新登录
    </div>

    <!-- 修改昵称弹窗 -->
    <div class="modal-mask" v-if="showNickModal" @click.self="closeEditNickModal">
      <div class="modal-box">
        <h3>修改昵称</h3>
        <input
          v-model="tempNickname"
          class="nick-input"
          placeholder="请输入新昵称"
          @keyup.enter="submitNickname"
        />
        <div class="modal-action">
          <button class="cancel-btn" @click="closeEditNickModal">取消</button>
          <button class="save-btn" @click="submitNickname" :disabled="nickSubmitLoading">
            {{ nickSubmitLoading ? '保存中...' : '保存' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import UserApi from '@/api/UserApi'

const userStore = useUserStore()
const router = useRouter()
const loading = ref(true)
const logoutLoading = ref(false)
const nickSubmitLoading = ref(false)
const userInfo = ref(null)

// 弹窗相关
const showNickModal = ref(false)
const tempNickname = ref('')

const getUserInfo = async () => {
  const token = localStorage.getItem('token')
  if (!token) {
    loading.value = false
    return
  }
  const res = await UserApi.getUserInfo(token)
  if (res.code === 1) {
    userInfo.value = res.data
    userStore.login({
      id: res.data.id,
      username: res.data.username,
      nickname: res.data.nickname,
      role_id: res.data.roleId
    })
  }
  loading.value = false
}

const handleLogout = async () => {
  const token = localStorage.getItem('token')
  if (!token) return
  logoutLoading.value = true
  try {
    const res = await UserApi.logout(token)
    if (res.code === 1) {
      localStorage.removeItem('token')
      userStore.logout()
      router.push('/login')
    }
  } catch (err) {
    console.error('登出失败', err)
  } finally {
    logoutLoading.value = false
  }
}

const formatDate = (datetime) => {
  if (!datetime) return ''
  return new Date(datetime).toLocaleString()
}

// 修改昵称弹窗打开关闭
const openEditNickModal = () => {
  tempNickname.value = userInfo.value.nickname
  showNickModal.value = true
}
const closeEditNickModal = () => {
  showNickModal.value = false
  tempNickname.value = ''
}

// 提交昵称
const submitNickname = async () => {
  const token = localStorage.getItem('token')
  if (!token || !tempNickname.value.trim()) return
  nickSubmitLoading.value = true
  try {
    const res = await UserApi.updateNickname(token, tempNickname.value.trim())
    if (res.code === 1) {
      userInfo.value.nickname = tempNickname.value.trim()
      userStore.nickname = tempNickname.value.trim()
      alert('昵称修改成功')
      closeEditNickModal()
    } else {
      alert(res.msg || '修改失败')
    }
  } catch (err) {
    console.error('修改昵称异常', err)
    alert('网络异常，修改失败')
  } finally {
    nickSubmitLoading.value = false
  }
}

onMounted(() => {
  getUserInfo()
})
</script>

<style scoped>
.profile-page {
  min-height: 100vh;
  padding: 40px 20px;
  box-sizing: border-box;
  background-color: rgb(34, 40, 49);
  display: flex;
  justify-content: center;
  align-items: flex-start;
}
.loading-wrap {
  color: #fff;
  text-align: center;
  margin-top: 120px;
}
.loader {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(0, 173, 181, 0.25);
  border-top-color: rgb(0, 173, 181);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin: 0 auto 12px;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
.card {
  width: 100%;
  max-width: 520px;
  background: linear-gradient(145deg, rgba(42, 49, 59, 0.9), rgba(36, 42, 50, 0.8));
  border-radius: 16px;
  padding: 32px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
  border: 1px solid rgba(0, 173, 181, 0.2);
  backdrop-filter: blur(6px);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}
.card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 32px rgba(0, 173, 181, 0.12);
}
.card-header h1 {
  margin: 0;
  color: rgb(0, 173, 181);
  font-size: 24px;
  font-weight: 600;
}
.line {
  width: 60px;
  height: 3px;
  background: linear-gradient(90deg, rgb(0, 173, 181), rgba(0,173,181,0.3));
  border-radius: 2px;
  margin-top: 8px;
}
.card-body {
  margin-top: 28px;
}
.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 0;
  border-bottom: 1px solid rgba(0, 173, 181, 0.12);
}
.info-item:last-child {
  border-bottom: none;
}
.label {
  color: #b9c2cc;
}
.value {
  color: #ffffff;
}
.nickname-row {
  display: flex;
  gap: 10px;
  align-items: center;
}
.edit-nick-btn {
  padding: 4px 10px;
  border: 1px solid rgb(0, 173, 181);
  background: transparent;
  color: rgb(0, 173, 181);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.25s ease;
  font-size: 12px;
}
.edit-nick-btn:hover {
  background: rgb(0, 173, 181);
  color: #222831;
}

/* 导航按钮组 */
.nav-btn-group {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 12px;
  margin-top: 24px;
}
.nav-btn {
  padding: 10px 6px;
  border-radius: 8px;
  border: none;
  background: linear-gradient(135deg, rgba(0,173,181,0.22), rgba(0,173,181,0.08));
  color: #fff;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid rgba(0,173,181,0.25);
}
.nav-btn:hover {
  background: linear-gradient(135deg, rgba(0,173,181,0.35), rgba(0,173,181,0.15));
  transform: translateY(-2px);
}

.logout-row {
  margin-top: 28px;
}
.logout-btn {
  width: 100%;
  padding: 12px;
  border-radius: 8px;
  border: 1px solid rgb(0, 173, 181);
  background: transparent;
  color: rgb(0, 173, 181);
  font-size: 16px;
  cursor: pointer;
  transition: all 0.25s ease;
}
.logout-btn:hover:not(:disabled) {
  background-color: rgb(0, 173, 181);
  color: rgb(34, 40, 49);
}
.logout-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.tips {
  color: #ff7875;
  margin-top: 120px;
}

/* 弹窗样式 */
.modal-mask {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.65);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
  animation: fadeIn 0.25s ease;
}
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
.modal-box {
  width: 90%;
  max-width: 400px;
  background: linear-gradient(145deg, #2a313b, #242a32);
  border: 1px solid rgba(0,173,181,0.25);
  border-radius: 14px;
  padding: 24px;
  animation: pop 0.25s ease;
}
@keyframes pop {
  from { transform: scale(0.92); opacity: 0; }
  to { transform: scale(1); opacity:1; }
}
.modal-box h3 {
  color: rgb(0,173,181);
  margin-top:0;
}
.nick-input {
  width: 100%;
  box-sizing: border-box;
  padding: 10px 12px;
  margin: 12px 0 20px;
  background: #222831;
  border: 1px solid rgba(0,173,181,0.25);
  border-radius: 8px;
  color: #fff;
  outline: none;
  transition: border 0.25s;
}
.nick-input:focus {
  border-color: rgb(0,173,181);
}
.modal-action {
  display: flex;
  gap:12px;
  justify-content: flex-end;
}
.cancel-btn {
  padding: 8px 16px;
  background: transparent;
  border:1px solid #666;
  color:#ccc;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}
.cancel-btn:hover {
  border-color:#888;
  color:#fff;
}
.save-btn {
  padding: 8px 16px;
  background: rgb(0,173,181);
  border:none;
  color:#222831;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}
.save-btn:disabled {
  opacity:0.5;
  cursor:not-allowed;
}
</style>
