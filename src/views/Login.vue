<template>
  <div class="login-container">
    <div class="login-box">
      <div class="tab-header">
        <span class="tab-item" :class="{active: isLogin}" @click="isLogin = true">登录</span>
        <span class="tab-item" :class="{active: !isLogin}" @click="isLogin = false">注册</span>
      </div>
      <!-- 登录表单 -->
      <form v-if="isLogin" @submit.prevent="handleLogin">
        <div class="form-item">
          <label>账号</label>
          <input v-model="loginForm.username" type="text" placeholder="请输入账号" required />
        </div>
        <div class="form-item">
          <label>密码</label>
          <input v-model="loginForm.password" type="password" placeholder="请输入密码" required />
        </div>
        <button class="submit-btn" type="submit">登录</button>
      </form>
      <!-- 注册表单 -->
      <form v-else @submit.prevent="handleRegister">
        <div class="form-item">
          <label>账号</label>
          <input v-model="registerForm.username" type="text" placeholder="请输入账号" required />
        </div>
        <div class="form-item">
          <label>密码</label>
          <input v-model="registerForm.password" type="password" placeholder="请输入密码" required />
        </div>
        <div class="form-item">
          <label>重复密码</label>
          <input v-model="registerForm.rePassword" type="password" placeholder="请再次输入密码" required />
        </div>
        <button class="submit-btn" type="submit">注册</button>
      </form>
    </div>
  </div>
</template>
<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import UserApi from '@/api/UserApi'
const router = useRouter()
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
      const token = res.data
      localStorage.setItem('token', token)
      userStore.login({})
      router.push('/profile')
    } else {
      alert(res.msg || '登录失败')
    }
  } catch (err) {
    console.error(err)
    alert('请求异常')
  }
}
const handleRegister = async () => {
  const form = registerForm.value
  if (form.password !== form.rePassword) {
    alert('两次密码不一致')
    return
  }
  try {
    const res = await UserApi.register(form.username, form.password)
    if (res.code === 1) {
      alert('注册成功，请登录')
      isLogin.value = true
      registerForm.value = { username: '', password: '', rePassword: '' }
    } else {
      alert(res.msg || '注册失败')
    }
  } catch (err) {
    console.error(err)
    alert('请求异常')
  }
}
</script>
<style scoped>
.login-container {
  min-height: 100vh;
  background-color: rgb(34, 40, 49);
  display: flex;
  justify-content: center;
  align-items: start;
}
.login-box {
  width: 380px;
  background-color: rgba(48, 56, 66, 0.85);
  border-radius: 16px;
  margin-top: 150px;
  padding: 32px;
  box-shadow: 0  8px  24px rgba(0, 0, 0, 0.35);
  border: 1px solid rgba(0, 173, 181, 0.2);
  backdrop-filter: blur(6px);
}
.tab-header {
  display: flex;
  margin-bottom: 28px;
  border-bottom: 1px solid rgba(0, 173, 181, 0.15);
}
.tab-item {
  flex: 1;
  text-align: center;
  padding: 10px 0;
  font-size: 16px;
  cursor: pointer;
  color: #b9c2cc;
  transition: all 0.25s ease;
}
.tab-item.active {
  color: rgb(0, 173, 181);
  font-weight: bold;
  border-bottom: 2px solid rgb(0, 173, 181);
}
.form-item {
  margin-bottom: 20px;
}
.form-item label {
  display: block;
  margin-bottom: 6px;
  color: #dee4eb;
}
.form-item input {
  width: 100%;
  box-sizing: border-box;
  padding: 11px 14px;
  background-color: rgb(34, 40, 49);
  border: 1px solid rgba(0, 173, 181, 0.25);
  border-radius: 8px;
  font-size: 15px;
  color: #fff;
  outline: none;
  transition: border-color 0.25s ease;
}
.form-item input:focus {
  border-color: rgb(0, 173, 181);
}
.form-item input::placeholder {
  color: #788490;
}
.submit-btn {
  width: 100%;
  padding: 12px;
  background-color: rgb(0, 173, 181);
  color: rgb(34, 40, 49);
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.25s ease;
}
.submit-btn:hover {
  background-color: rgb(0, 190, 198);
}
</style>
