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

// 登录
const handleLogin = () => {
  console.log('登录信息', loginForm.value)
  // axios.post('/api/login', loginForm.value).then(res=>{
  //   保存token，跳转首页
  // })
}

// 注册
const handleRegister = () => {
  const form = registerForm.value
  if (form.password !== form.rePassword) {
    alert('两次输入密码不一致！')
    return
  }
  console.log('注册信息', {username:form.username,password:form.password})
  // axios.post('/api/register', {username:form.username,password:form.password}).then(res=>{
  //   注册成功切到登录页
  // })
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  background-color: #f5f7fa;
  display: flex;
  justify-content: center;
  align-items: start;
}
.login-box {
  width: 380px;
  background: #fff;
  border-radius: 10px;
  margin-top: 150px;
  padding: 30px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.1);
}
.tab-header {
  display: flex;
  margin-bottom: 24px;
  border-bottom: 1px solid #eee;
}
.tab-item {
  flex: 1;
  text-align: center;
  padding: 10px 0;
  font-size: 16px;
  cursor: pointer;
  color: #666;
}
.tab-item.active {
  color: #409eff;
  font-weight: bold;
  border-bottom: 2px solid #409eff;
}
.form-item {
  margin-bottom: 18px;
}
.form-item label {
  display: block;
  margin-bottom: 6px;
  color: #333;
}
.form-item input {
  width: 100%;
  box-sizing: border-box;
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 15px;
}
.submit-btn {
  width: 100%;
  padding: 11px;
  background-color: #409eff;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size:16px;
  cursor: pointer;
}
.submit-btn:hover {
  background-color: #66b1ff;
}
</style>
