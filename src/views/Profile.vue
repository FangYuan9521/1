<template>
  <div class="profile-page">
    <div class="shell">
      <div v-if="loading" class="state">正在调取读者证…</div>

      <div v-else-if="userInfo" class="profile__grid">
        <div class="profile__main">
          <header class="page-head">
            <div>
              <p class="eyebrow">Reader's Card — 读者证</p>
              <h1 class="page-title">个人中心</h1>
            </div>
            <div class="page-head__aside">
              <router-link to="/category" class="text-link">回到目录 <span class="arrow">→</span></router-link>
            </div>
          </header>

          <!-- 读者证 -->
          <section class="card">
            <div class="card__top">
              <span class="eyebrow">ResBox Reader</span>
              <span class="eyebrow card__no">NO. {{ cardNo }}</span>
            </div>

            <div class="card__body">
              <div class="card__ident">
                <p class="card__name">{{ userInfo.nickname }}</p>
                <div class="card__role">
                  <span class="tag tag--moss">{{ userInfo.roleName || "读者" }}</span>
                  <button class="linkbtn" type="button" @click="openEditNickModal">修改昵称</button>
                </div>
              </div>

              <dl class="card__meta">
                <div class="card__row">
                  <dt>账号</dt>
                  <dd>{{ userInfo.username }}</dd>
                </div>
                <div class="card__row">
                  <dt>用户编号</dt>
                  <dd class="card__mono">{{ userInfo.id }}</dd>
                </div>
                <div class="card__row">
                  <dt>加入时间</dt>
                  <dd class="card__mono">{{ formatDate(userInfo.createAt) }}</dd>
                </div>
              </dl>
            </div>

            <div class="card__barcode" aria-hidden="true"></div>
            <p class="card__fine">此证仅限本人使用 · 收藏与浏览足迹不对其他人公开</p>
          </section>

          <!-- 我的档案 -->
          <nav class="links" aria-label="我的档案">
            <router-link to="/message" class="link-row">
              <span class="link-row__no">01</span>
              <span class="link-row__label">消息中心</span>
              <span class="link-row__hint">编辑通知、审核结果与回复</span>
              <span class="link-row__arrow">→</span>
            </router-link>
            <router-link to="/history" class="link-row">
              <span class="link-row__no">02</span>
              <span class="link-row__label">浏览足迹</span>
              <span class="link-row__hint">最近读过的条目</span>
              <span class="link-row__arrow">→</span>
            </router-link>
            <router-link to="/collection" class="link-row">
              <span class="link-row__no">03</span>
              <span class="link-row__label">我的收藏</span>
              <span class="link-row__hint">收进档案盒的条目</span>
              <span class="link-row__arrow">→</span>
            </router-link>
          </nav>

          <div class="profile__out">
            <button class="btn btn--ghost" type="button" :disabled="logoutLoading" @click="handleLogout">
              {{ logoutLoading ? "登出中…" : "退出登录" }}
            </button>
          </div>
        </div>

        <aside class="profile__side">
          <p class="eyebrow profile__side-head">关于这张证</p>
          <p class="profile__side-text">
            读者证只用来记录你读过的、收藏的和留下的话。ResBox 不会用它做推荐，也不会把足迹展示给别人。
          </p>
          <div class="profile__stamp" aria-hidden="true">
            <span>ADMITTED</span>
            <span class="profile__stamp-sub">RESBOX / 2026</span>
          </div>
        </aside>
      </div>

      <p v-else class="tips">获取用户信息失败，请重新登录。</p>
    </div>

    <!-- 修改昵称 -->
    <div class="mask" v-if="showNickModal">
      <div class="sheet">
        <div class="sheet__head">
          <span class="eyebrow">修改昵称 / Rename</span>
          <span class="eyebrow">01</span>
        </div>
        <label class="field">
          <span class="field__label">新昵称</span>
          <input
            v-model="tempNickname"
            class="field__input"
            placeholder="请输入新昵称"
            @keyup.enter="submitNickname"
          />
        </label>
        <div class="sheet__actions">
          <button class="btn btn--ghost" type="button" @click="closeEditNickModal">取消</button>
          <button class="btn btn--solid" type="button" :disabled="nickSubmitLoading" @click="submitNickname">
            {{ nickSubmitLoading ? "保存中…" : "保存" }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { toast } from '@/utils/toast'
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import UserApi from '@/api/UserApi'
import { clearTokens, getAccessToken, getRefreshToken } from '@/api/http'
import { formatDateTime as formatDate } from '@/utils/format'

const userStore = useUserStore()
const router = useRouter()
const loading = ref(true)
const logoutLoading = ref(false)
const nickSubmitLoading = ref(false)
const userInfo = ref(null)
const cardNo = computed(() => {
  const id = userInfo.value?.id
  return id === undefined ? '—' : String(id).padStart(4, '0')
})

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
  if (!getAccessToken() && !getRefreshToken()) return
  logoutLoading.value = true
  try {
    // 后端只吊销长 token，短 token 等自然过期
    const res = await UserApi.logout()
    if (res.code === 1) {
      clearTokens()
      userStore.logout()
      router.push('/login')
    }
  } catch (err) {
    // console.error('登出失败', err)
  } finally {
    logoutLoading.value = false
  }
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
      toast('昵称修改成功', 'success')
      closeEditNickModal()
    } else {
      toast(res.msg || '修改失败', 'error')
    }
  } catch (err) {
    // console.error('修改昵称异常', err)
    toast('网络异常，修改失败', 'error')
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
  padding-bottom: 20px;
}

.profile__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 280px;
  gap: clamp(30px, 4vw, 72px);
  align-items: start;
}

/* 读者证 */
.card {
  border: 1px solid var(--ink);
  background: var(--paper-raised);
  padding: clamp(20px, 3vw, 34px);
  position: relative;
  box-shadow: 8px 8px 0 rgba(18, 17, 13, 0.08);
}
.card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--rule);
}
.card__no {
  color: var(--accent);
}
.card__body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: clamp(20px, 3vw, 40px);
  padding: clamp(20px, 3vw, 32px) 0;
}
.card__ident {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 14px;
}
.card__name {
  font-family: var(--serif);
  font-size: clamp(2rem, 3.6vw, 3rem);
  line-height: 1.1;
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
}
.card__role {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}
.card__meta {
  border-top: 1px solid var(--rule);
}
.card__row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  padding: 9px 0;
  border-bottom: 1px solid var(--rule);
}
.card__row:last-child {
  border-bottom: 0;
}
.card__row dt {
  font-family: var(--mono);
  font-size: 9.5px;
  letter-spacing: 0.14em;
  color: var(--ink-ghost);
  text-transform: uppercase;
  flex-shrink: 0;
}
.card__row dd {
  margin: 0;
  font-size: 13px;
  color: var(--ink-soft);
  text-align: right;
  overflow-wrap: anywhere;
}
.card__mono {
  font-family: var(--mono);
  font-size: 11px !important;
  font-variant-numeric: tabular-nums;
}
.card__barcode {
  height: 34px;
  background-image: repeating-linear-gradient(
    90deg,
    var(--ink) 0 2px,
    transparent 2px 5px,
    var(--ink) 5px 6px,
    transparent 6px 10px,
    var(--ink) 10px 12px,
    transparent 12px 18px
  );
  opacity: 0.55;
  margin-bottom: 10px;
}
.card__fine {
  font-family: var(--mono);
  font-size: 9.5px;
  letter-spacing: 0.1em;
  color: var(--ink-ghost);
}

.linkbtn {
  border: 0;
  background: none;
  padding: 0 0 1px;
  cursor: pointer;
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: 0.08em;
  color: var(--ink-faint);
  border-bottom: 1px solid var(--rule-strong);
  transition: color 0.2s, border-color 0.2s;
}
.linkbtn:hover {
  color: var(--accent);
  border-color: var(--accent);
}

/* 档案入口 */
.links {
  margin-top: clamp(30px, 4vw, 46px);
  border-top: 1px solid var(--ink);
}
.link-row {
  display: grid;
  grid-template-columns: 34px minmax(0, 1fr) minmax(0, 1.1fr) 20px;
  align-items: center;
  gap: 14px;
  padding: 16px 2px;
  border-bottom: 1px solid var(--rule);
  transition: background 0.2s;
}
.link-row:hover {
  background: var(--paper-raised);
}
.link-row__no {
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: 0.08em;
  color: var(--ink-ghost);
}
.link-row:hover .link-row__no {
  color: var(--accent);
}
.link-row__label {
  font-family: var(--serif);
  font-size: 1.12rem;
}
.link-row__hint {
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: 0.04em;
  color: var(--ink-faint);
}
.link-row__arrow {
  font-family: var(--mono);
  font-size: 14px;
  color: var(--ink-ghost);
  text-align: right;
  transition: color 0.2s, transform 0.2s;
}
.link-row:hover .link-row__arrow {
  color: var(--accent);
  transform: translateX(3px);
}

.profile__out {
  margin-top: clamp(24px, 3vw, 34px);
}

/* 侧栏 */
.profile__side {
  margin-top: clamp(80px, 9vw, 120px);
  border-top: 1px solid var(--ink);
  padding-top: 16px;
}
.profile__side-head {
  color: var(--ink-ghost);
}
.profile__side-text {
  margin-top: 12px;
  font-family: var(--serif);
  font-size: 13.5px;
  line-height: 1.9;
  color: var(--ink-soft);
}
.profile__stamp {
  margin-top: 24px;
  display: inline-flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 12px;
  border: 1px solid var(--accent);
  color: var(--accent);
  transform: rotate(-3deg);
}
.profile__stamp span:first-child {
  font-family: var(--mono);
  font-size: 12px;
  letter-spacing: 0.24em;
}
.profile__stamp-sub {
  font-family: var(--mono);
  font-size: 8px;
  letter-spacing: 0.16em;
  color: var(--ink-faint);
}

.state {
  padding: 80px 0;
  font-family: var(--serif);
  color: var(--ink-faint);
}
.tips {
  padding: 60px 0;
  font-family: var(--serif);
  color: var(--accent);
}

.sheet__actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 26px;
}

@media (max-width: 980px) {
  .profile__grid {
    grid-template-columns: 1fr;
  }
  .profile__side {
    margin-top: 20px;
  }
}
@media (max-width: 640px) {
  .card__body {
    grid-template-columns: 1fr;
  }
  .link-row {
    grid-template-columns: 30px minmax(0, 1fr) 18px;
  }
  .link-row__hint {
    display: none;
  }
}
</style>
