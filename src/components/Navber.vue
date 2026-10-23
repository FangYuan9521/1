<template>
  <header class="navbar">
    <!-- 左侧 Logo -->
    <div class="navbar-left">
      <router-link to="/" class="logo">ResBox</router-link>
      <!-- PC端才显示的导航菜单 -->
      <nav class="nav-menu">
        <router-link to="/" class="nav-item">首页</router-link>
        <router-link to="/category" class="nav-item">资源分类</router-link>
      </nav>
      <!-- PC端完整搜索框 -->
      <div class="search-box pc-search">
        <input
          v-model="searchKey"
          type="text"
          placeholder="搜索开源资源..."
          @keyup.enter="handleSearch"
        />
        <button @click="handleSearch">搜索</button>
      </div>
    </div>
    <!-- 右侧 用户功能区 -->
    <div class="navbar-right">
      <template v-if="userStore.isLogin">
        <router-link to="/message" class="nav-icon">
          <span>消息</span>
          <span v-if="userStore.unreadMsg > 0" class="badge">{{ userStore.unreadMsg }}</span>
        </router-link>
        <router-link to="/collection" class="nav-icon">收藏</router-link>
        <router-link to="/history" class="nav-icon">历史足迹</router-link>
        <!-- 点击昵称直接跳个人中心 -->
        <router-link to="/profile" class="nickname-link">
          {{ userStore.userInfo.nickname }}
        </router-link>
      </template>
      <router-link v-else to="/login" class="nav-item">登录</router-link>
    </div>
  </header>
  <!-- ========== 移动端底部导航 ========== -->
  <div class="mobile-tabbar">
    <router-link to="/" class="tab-item" :class="{active: $route.path === '/'}">
      <span class="tab-icon">🏠</span>
      <span class="tab-text">首页</span>
    </router-link>
    <router-link to="/category" class="tab-item" :class="{active: $route.path === '/category'}">
      <span class="tab-icon">📂</span>
      <span class="tab-text">分类</span>
    </router-link>
    <router-link to="/profile" class="tab-item" :class="{active: $route.path === '/profile'}">
      <span class="tab-icon">👤</span>
      <span class="tab-text">我的</span>
    </router-link>
  </div>
</template>
<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import InteractionApi from '@/api/InteractionApi'
import UserApi from '@/api/UserApi'

const router = useRouter()
const userStore = useUserStore()
const searchKey = ref('')

// 获取未读消息
const fetchUnread = async (token) => {
  const res = await InteractionApi.getUnreadMessageList(token)
  if (res.code === 1 && Array.isArray(res.data)) {
    userStore.unreadMsg = res.data.length
  } else {
    userStore.unreadMsg = 0
  }
}

// 校验登录 + 拉取用户信息存入pinia
const verifyAndLoadUser = async () => {
  const token = localStorage.getItem('token')
  if (!token) {
    userStore.logout()
    return
  }
  const valid = await UserApi.checkLogin()
  if (!valid) {
    localStorage.removeItem('token')
    userStore.logout()
    return
  }
  // 获取UserVO
  const infoRes = await UserApi.getUserInfo(token)
  if (infoRes.code === 1) {
    const vo = infoRes.data
    userStore.login({
      id: vo.id,
      username: vo.username,
      nickname: vo.nickname,
      roleId: vo.roleId,
      roleName: vo.roleName,
      createAt: vo.createAt
    })
    await fetchUnread(token)
  } else {
    localStorage.removeItem('token')
    userStore.logout()
  }
}

const handleSearch = () => {
  if (!searchKey.value.trim()) return
  router.push({ path: '/search', query: { q: searchKey.value.trim() } })
}

onMounted(() => {
  verifyAndLoadUser()
})
</script>
<style scoped>
.navbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 64px;
  padding: 0 24px;
  background: #222831;
  color: #fff;
  gap: 20px;
}
.navbar-left {
  display: flex;
  align-items: center;
  gap: 24px;
}
.logo {
  font-size: 22px;
  font-weight: bold;
  color: #00adb5;
  text-decoration: none;
}
.nav-menu {
  display: flex;
  gap: 18px;
}
.nav-item {
  color: #eeeeee;
  text-decoration: none;
  font-size: 15px;
}
.nav-item:hover {
  color: #00adb5;
}
.search-box {
  display: flex;
}
.search-box input {
  width: 260px;
  padding: 6px 10px;
  border-radius: 4px 0 0 4px;
  border: none;
  outline: none;
}
.search-box button {
  padding: 6px 14px;
  border: none;
  background: #00adb5;
  color: white;
  border-radius: 0 4px 4px 0;
  cursor: pointer;
}
.navbar-right {
  display: flex;
  align-items: center;
  gap: 20px;
}
.nav-icon {
  position: relative;
  color: #eeeeee;
  text-decoration: none;
  font-size:15px;
}
.nav-icon:hover {
  color: #00adb5;
}
.badge {
  position: absolute;
  top: -8px;
  right: -10px;
  background-color: #f04;
  color: white;
  font-size:10px;
  padding:1px 5px;
  border-radius: 10px;
}
.nickname-link {
  color:#fff;
  text-decoration: none;
  font-size:15px;
}
.nickname-link:hover{
  color:#00adb5;
}
/* ===== 底部导航，PC端默认隐藏 ===== */
.mobile-tabbar {
  display: none;
}
/* ========== 移动端媒体查询 <=768px ========== */
@media(max-width:768px){
  .navbar{
    padding:0 12px;
  }
  /* PC导航菜单、PC搜索框 移动端隐藏 */
  .nav-menu, .pc-search{
    display: none;
  }
  /* 右侧消息/收藏/历史链接移动端隐藏 */
  .navbar-right .nav-icon{
    display:none;
  }
  /* 启用底部导航 */
  .mobile-tabbar {
    display: flex;
    position: fixed;
    bottom: 0;
    left:0;
    width:100%;
    height: 56px;
    background: #222831;
    z-index: 999;
  }
  .tab-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: #eeeeee;
    text-decoration: none;
    font-size:12px;
    gap: 4px;
  }
  .tab-item.active {
    color: #00adb5;
  }
  .tab-icon {
    font-size: 18px;
  }
}
</style>
