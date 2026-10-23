import { base } from "./const"

const baseUrl = `${base}/user`
async function login(username, password) {
  const params = new URLSearchParams()
  params.append('username', username)
  params.append('password', password)
  const res = await fetch(`${baseUrl}/login`, {
    method: 'POST',
    body: params
  })
  return res.json()
}

async function register(username, password) {
  const params = new URLSearchParams()
  params.append('username', username)
  params.append('password', password)
  const res = await fetch(`${baseUrl}/register`, {
    method: 'POST',
    body: params
  })
  return res.json()
}

async function updateNickname(token, newNickname) {
  const params = new URLSearchParams()
  params.append('newNickname', newNickname)
  const res = await fetch(`${baseUrl}/update/nickname`, {
    method: 'PUT',
    headers: {
      'Authorization': token
    },
    body: params
  })
  return res.json()
}

async function updatePassword(token, oldPassword, newPassword) {
  const params = new URLSearchParams()
  params.append('oldPassword', oldPassword)
  params.append('newPassword', newPassword)
  const res = await fetch(`${baseUrl}/update/password`, {
    method: 'PUT',
    headers: {
      'Authorization': token
    },
    body: params
  })
  return res.json()
}

async function logout(token) {
  const res = await fetch(`${baseUrl}/logout`, {
    method: 'POST',
    headers: {
      'Authorization': token
    }
  })
  return res.json()
}

async function getUserInfo(token) {
  const res = await fetch(`${baseUrl}/info`, {
    method: 'GET',
    headers: {
      'Authorization': token
    }
  })
  return res.json()
}

async function checkLogin() {
  const token = localStorage.getItem('token')
  if (!token) return false
  try {
    const res = await fetch(`${baseUrl}/isLogin`, {
      method: 'GET',
      headers: {
        'Authorization': token
      }
    })
    const data = await res.json()
    if(data.code === 1) return true
    else return false
  } catch (err) {
    console.error('校验登录接口异常', err)
    return false
  }
}

export default {
  login,
  register,
  updateNickname,
  updatePassword,
  logout,
  getUserInfo,
  checkLogin
}
