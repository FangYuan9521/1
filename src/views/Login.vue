<template>
  <div class="gate">
    <div class="shell gate__grid">
      <!-- 左侧：登记处 -->
      <aside class="gate__aside">
        <p class="eyebrow">Reader's Desk — 读者登记</p>
        <h1 class="gate__title">进来，<br />翻一翻。</h1>
        <p class="lede gate__desc">
          一张读者证不会给你推荐算法。它只会给你一只收藏盒、一条浏览足迹，
          以及一条可以留言的位置。
        </p>
        <ol class="gate__list">
          <li><span class="gate__no">01</span>把喜欢的条目收入自己的档案</li>
          <li><span class="gate__no">02</span>在条目下面留下补充和疑问</li>
          <li><span class="gate__no">03</span>浏览足迹只对自己可见</li>
        </ol>
        <p class="eyebrow gate__foot">ResBox Archive · Est. 2026</p>
      </aside>

      <!-- 右侧：表单 -->
      <section class="gate__panel">
        <div class="gate__tabs" role="tablist">
          <button
            type="button"
            class="gate__tab"
            :class="{ 'is-active': isLogin }"
            role="tab"
            :aria-selected="isLogin"
            @click="isLogin = true"
          >
            登录 <span class="gate__tab-en">Sign in</span>
          </button>
          <button
            type="button"
            class="gate__tab"
            :class="{ 'is-active': !isLogin }"
            role="tab"
            :aria-selected="!isLogin"
            @click="isLogin = false"
          >
            注册 <span class="gate__tab-en">Register</span>
          </button>
        </div>

        <!-- 登录 -->
        <form v-if="isLogin" class="gate__form" @submit.prevent="handleLogin">
          <label class="field">
            <span class="field__label">账号 / Username</span>
            <input
              v-model="loginForm.username"
              class="field__input"
              type="text"
              autocomplete="username"
              placeholder="输入你的账号"
              required
            />
          </label>
          <label class="field">
            <span class="field__label">密码 / Password</span>
            <input
              v-model="loginForm.password"
              class="field__input"
              type="password"
              autocomplete="current-password"
              placeholder="输入密码"
              required
            />
          </label>

          <button class="btn btn--solid gate__submit" type="submit">
            登录并进入 <span class="gate__submit-arrow">→</span>
          </button>
        </form>

        <!-- 注册 -->
        <form v-else class="gate__form" @submit.prevent="handleRegister">
          <label class="field">
            <span class="field__label">账号 / Username</span>
            <input
              v-model="registerForm.username"
              class="field__input"
              type="text"
              autocomplete="username"
              placeholder="给自己取一个账号"
              required
            />
          </label>
          <label class="field">
            <span class="field__label">密码 / Password</span>
            <input
              v-model="registerForm.password"
              class="field__input"
              type="password"
              autocomplete="new-password"
              placeholder="设置密码"
              required
            />
          </label>
          <label class="field">
            <span class="field__label">确认密码 / Repeat</span>
            <input
              v-model="registerForm.rePassword"
              class="field__input"
              type="password"
              autocomplete="new-password"
              placeholder="再输入一次"
              required
            />
          </label>
          <button class="btn btn--solid gate__submit" type="submit">
            领取读者证 <span class="gate__submit-arrow">→</span>
          </button>
        </form>

        <div class="gate__note">
          <span class="eyebrow">Notes</span>
          <p>账号仅用于识别你本人；昵称可以在个人中心随时修改。</p>
        </div>
      </section>
    </div>
  </div>
</template>
<script setup>
import { toast } from '@/utils/toast'
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import UserApi from '@/api/UserApi'
import { saveTokens } from '@/api/http'
const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const isLogin = ref(true)
const loginForm = ref({
  username: '',
  password: ''
})
const registerForm = ref({
  username: '',
  password: '',
  rePassword: ''
})
const handleLogin = async () => {
  try {
    const res = await UserApi.login(loginForm.value.username, loginForm.value.password)
    if (res.code === 1) {
      // data 是 {accessToken, refreshToken, expiresIn, refreshExpiresIn}
      saveTokens(res.data)
      userStore.login({})
      // 只允许站内路径回跳，避免开放重定向
      const redirect = route.query.redirect
      const target = typeof redirect === 'string' && redirect.startsWith('/') ? redirect : '/profile'
      router.push(target)
    } else {
    toast(res.msg || '登录失败', 'error')
    }
  } catch (err) {
    // console.error(err)
    toast('请求异常', 'error')
  }
}
const handleRegister = async () => {
  const form = registerForm.value
  if (form.password !== form.rePassword) {
    toast('两次密码不一致', 'error')
    return
  }
  try {
    const res = await UserApi.register(form.username, form.password)
    if (res.code === 1) {
    toast('注册成功，请登录', 'success')
      isLogin.value = true
      registerForm.value = { username: '', password: '', rePassword: '' }
    } else {
    toast(res.msg || '注册失败', 'error')
    }
  } catch (err) {
    // console.error(err)
    toast('请求异常', 'error')
  }
}
</script>

<style scoped>
.gate {
  padding: clamp(40px, 6vw, 86px) 0 clamp(50px, 6vw, 80px);
  min-height: 74vh;
}
.gate__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 460px);
  gap: clamp(34px, 6vw, 90px);
  align-items: start;
}

/* 左 */
.gate__aside {
  padding-right: clamp(20px, 4vw, 60px);
  border-right: 1px solid var(--rule);
}
.gate__title {
  margin: clamp(16px, 2vw, 24px) 0 clamp(18px, 2.4vw, 26px);
  font-size: clamp(2.6rem, 5.6vw, 4.6rem);
  line-height: 1.02;
  letter-spacing: -0.03em;
}
.gate__desc {
  max-width: 38ch;
}
.gate__list {
  margin-top: clamp(26px, 3.4vw, 40px);
  border-top: 1px solid var(--ink);
}
.gate__list li {
  display: flex;
  gap: 14px;
  padding: 13px 0;
  border-bottom: 1px solid var(--rule);
  font-size: 13.5px;
  color: var(--ink-soft);
}
.gate__no {
  font-family: var(--mono);
  font-size: 9.5px;
  letter-spacing: 0.1em;
  color: var(--accent);
  padding-top: 3px;
}
.gate__foot {
  margin-top: clamp(26px, 3.4vw, 40px);
  color: var(--ink-ghost);
}

/* 右 */
.gate__panel {
  width: 100%;
  max-width: 460px;
  justify-self: end;
}
.gate__tabs {
  display: flex;
  gap: 26px;
  border-bottom: 1px solid var(--ink);
  padding-bottom: 12px;
}
.gate__tab {
  border: 0;
  background: none;
  padding: 0 0 4px;
  cursor: pointer;
  font-family: var(--serif);
  font-size: 1.15rem;
  color: var(--ink-ghost);
  border-bottom: 2px solid transparent;
  transition: color 0.2s, border-color 0.2s;
  display: inline-flex;
  align-items: baseline;
  gap: 8px;
}
.gate__tab-en {
  font-family: var(--mono);
  font-size: 9px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--ink-ghost);
}
.gate__tab:hover {
  color: var(--ink);
}
.gate__tab.is-active {
  color: var(--ink);
  border-bottom-color: var(--accent);
}
.gate__tab.is-active .gate__tab-en {
  color: var(--accent);
}

.gate__form {
  margin-top: clamp(26px, 3.4vw, 36px);
}
.gate__submit {
  width: 100%;
  margin-top: clamp(28px, 3.4vw, 38px);
  justify-content: space-between;
  padding: 1em 1.2em;
  font-size: 12px;
}
.gate__submit-arrow {
  font-size: 15px;
}

.gate__note {
  margin-top: clamp(26px, 3.4vw, 38px);
  padding-top: 14px;
  border-top: 1px solid var(--rule);
}
.gate__note p {
  margin-top: 6px;
  font-size: 12px;
  line-height: 1.8;
  color: var(--ink-faint);
}

@media (max-width: 960px) {
  .gate__grid {
    grid-template-columns: 1fr;
    gap: 34px;
  }
  .gate__aside {
    border-right: 0;
    padding-right: 0;
    padding-bottom: 28px;
    border-bottom: 1px solid var(--ink);
  }
  .gate__panel {
    max-width: none;
    justify-self: stretch;
  }
  .gate__list {
    display: none;
  }
}
</style>
