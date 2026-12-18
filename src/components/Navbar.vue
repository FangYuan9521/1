<template>
  <header class="masthead">
    <div class="masthead__strip">
      <div class="shell masthead__strip-inner">
        <span class="eyebrow">ResBox — 开源资源档案 / Open Source Archive</span>
        <span class="eyebrow masthead__vol">VOL. 01 · EST. 2026</span>
      </div>
    </div>

    <div class="shell masthead__bar">
      <router-link to="/" class="wordmark" aria-label="ResBox 首页">
        <span class="wordmark__text">Res<i class="wordmark__dot">·</i>Box</span>
        <span class="wordmark__label">开放 · 分类 · 共享</span>
      </router-link>

      <nav class="nav" aria-label="主导航">
        <router-link
          to="/"
          class="nav__item"
          exact-active-class="is-active"
        >
          <span class="nav__no">01</span>首页
        </router-link>
        <router-link to="/category" class="nav__item" active-class="is-active">
          <span class="nav__no">02</span>目录
        </router-link>
      </nav>

      <div class="masthead__search">
        <div class="searchline">
          <span class="searchline__mark" aria-hidden="true">⌕</span>
          <input
            v-model="searchKey"
            class="searchline__input"
            type="text"
            placeholder="检索资源标题"
            aria-label="搜索资源"
            @keyup.enter="handleSearch"
          />
          <button class="searchline__go" type="button" aria-label="搜索" @click="handleSearch">
            →
          </button>
        </div>
      </div>

      <div class="account">
        <template v-if="userStore.isLogin">
          <router-link to="/message" class="account__item">
            消息
            <sup v-if="userStore.unreadMsg > 0" class="account__badge">{{ userStore.unreadMsg }}</sup>
          </router-link>
          <router-link to="/collection" class="account__item account__item--wide">收藏</router-link>
          <router-link to="/profile" class="account__name" :title="userStore.userInfo.nickname">
            {{ userStore.userInfo.nickname }}
          </router-link>
        </template>
        <router-link v-else to="/login" class="account__login">
          登录 <span class="account__slash">/</span> 注册
        </router-link>
      </div>
    </div>

    <hr class="rule" />
  </header>

  <!-- 移动端底部导航 -->
  <div class="tabbar" role="navigation" aria-label="移动端导航">
    <router-link to="/" class="tabbar__item" exact-active-class="is-active">
      <span class="tabbar__no">01</span>
      <span class="tabbar__label">首页</span>
    </router-link>
    <router-link to="/category" class="tabbar__item" active-class="is-active">
      <span class="tabbar__no">02</span>
      <span class="tabbar__label">目录</span>
    </router-link>
    <router-link to="/message" class="tabbar__item" active-class="is-active">
      <span class="tabbar__no">03</span>
      <span class="tabbar__label">消息</span>
    </router-link>
    <router-link to="/profile" class="tabbar__item" active-class="is-active">
      <span class="tabbar__no">04</span>
      <span class="tabbar__label">我的</span>
    </router-link>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import InteractionApi from '@/api/InteractionApi'
import UserApi from '@/api/UserApi'
import { clearTokens } from '@/api/http'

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
    clearTokens()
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
    clearTokens()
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
.masthead {
  position: sticky;
  top: 0;
  z-index: 30;
  background: var(--paper);
}

.masthead__strip {
  border-bottom: 1px solid var(--hairline);
  background: var(--paper-deep);
}
.masthead__strip-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  height: 30px;
}
.masthead__vol {
  color: var(--accent);
}

.masthead__bar {
  display: grid;
  grid-template-columns: auto auto 1fr auto;
  align-items: center;
  gap: clamp(20px, 3vw, 44px);
  padding-block: 14px;
}

/* 字标 */
.wordmark {
  display: flex;
  flex-direction: column;
  line-height: 1;
}
.wordmark__text {
  font-family: var(--serif);
  font-size: 27px;
  letter-spacing: -0.02em;
  color: var(--ink);
}
.wordmark__dot {
  font-style: normal;
  color: var(--accent);
  padding-inline: 1px;
}
.wordmark__label {
  margin-top: 5px;
  font-family: var(--mono);
  font-size: 9px;
  letter-spacing: 0.2em;
  color: var(--ink-ghost);
  white-space: nowrap;
}

/* 主导航 */
.nav {
  display: flex;
  align-items: center;
  gap: clamp(14px, 1.8vw, 26px);
}
.nav__item {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  padding-bottom: 3px;
  border-bottom: 1px solid transparent;
  font-size: 14px;
  color: var(--ink-soft);
  transition: color 0.2s, border-color 0.2s;
}
.nav__no {
  font-family: var(--mono);
  font-size: 9.5px;
  letter-spacing: 0.08em;
  color: var(--ink-ghost);
  transition: color 0.2s;
}
.nav__item:hover {
  color: var(--accent);
}
.nav__item.is-active {
  color: var(--ink);
  border-bottom-color: var(--ink);
}
.nav__item.is-active .nav__no {
  color: var(--accent);
}

/* 搜索 */
.masthead__search {
  min-width: 0;
  max-width: 320px;
  justify-self: end;
  width: 100%;
}
.searchline__go {
  border: 0;
  background: transparent;
  padding: 0 2px;
  cursor: pointer;
  font-family: var(--mono);
  font-size: 15px;
  color: var(--ink-soft);
  transition: color 0.2s, transform 0.2s;
}
.searchline__go:hover {
  color: var(--accent);
  transform: translateX(3px);
}

/* 账户 */
.account {
  display: flex;
  align-items: center;
  gap: 16px;
  font-family: var(--mono);
  font-size: 11.5px;
  letter-spacing: 0.06em;
  white-space: nowrap;
}
.account__item {
  color: var(--ink-faint);
  transition: color 0.2s;
}
.account__item:hover {
  color: var(--accent);
}
.account__badge {
  font-size: 9px;
  color: var(--accent);
  vertical-align: super;
}
.account__name {
  max-width: 9em;
  overflow: hidden;
  text-overflow: ellipsis;
  padding: 4px 10px;
  border: 1px solid var(--rule-strong);
  color: var(--ink);
  transition: border-color 0.2s, color 0.2s;
}
.account__name:hover {
  border-color: var(--accent);
  color: var(--accent);
}
.account__login {
  color: var(--ink);
  padding-bottom: 2px;
  border-bottom: 1px solid var(--rule-strong);
  transition: color 0.2s, border-color 0.2s;
}
.account__login:hover {
  color: var(--accent);
  border-color: var(--accent);
}
.account__slash {
  color: var(--ink-ghost);
  padding-inline: 2px;
}

.tabbar {
  display: none;
}

/* ---------- 响应式 ---------- */
@media (max-width: 1100px) {
  .masthead__bar {
    grid-template-columns: auto 1fr auto;
    gap: 18px;
  }
  .nav {
    order: 3;
    grid-column: 1 / -1;
    padding-top: 6px;
  }
  .masthead__search {
    max-width: none;
    justify-self: stretch;
  }
}

@media (max-width: 720px) {
  .masthead {
    position: relative;
  }
  .masthead__strip-inner {
    height: 26px;
  }
  .masthead__vol {
    display: none;
  }
  .masthead__bar {
    grid-template-columns: 1fr auto;
    gap: 10px 14px;
    padding-block: 12px;
  }
  .wordmark__text {
    font-size: 23px;
  }
  .nav {
    display: none;
  }
  .masthead__search {
    grid-column: 1 / -1;
    order: 3;
  }
  .account {
    justify-self: end;
  }
  .account__item,
  .account__item--wide {
    display: none;
  }
  .account__name {
    padding: 3px 8px;
    max-width: 6.5em;
  }

  .tabbar {
    display: flex;
    position: fixed;
    left: 0;
    bottom: 0;
    width: 100%;
    height: calc(56px + env(safe-area-inset-bottom));
    padding-bottom: env(safe-area-inset-bottom);
    background: var(--paper);
    border-top: 1px solid var(--ink);
    z-index: 40;
  }
  .tabbar__item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    color: var(--ink-faint);
    position: relative;
  }
  .tabbar__no {
    font-family: var(--mono);
    font-size: 8.5px;
    letter-spacing: 0.1em;
    color: var(--ink-ghost);
  }
  .tabbar__label {
    font-size: 12px;
  }
  .tabbar__item.is-active {
    color: var(--ink);
  }
  .tabbar__item.is-active .tabbar__no {
    color: var(--accent);
  }
  .tabbar__item.is-active::after {
    content: "";
    position: absolute;
    top: 7px;
    width: 14px;
    height: 1px;
    background: var(--accent);
  }
}
</style>
