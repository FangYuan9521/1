import { request, getRefreshToken } from "./http";

const BASE = "/user";

async function login(username, password) {
  return request(`${BASE}/login`, {
    method: "POST",
    form: { username, password },
  });
}

async function register(username, password) {
  return request(`${BASE}/register`, {
    method: "POST",
    form: { username, password },
  });
}

async function updateNickname(token, newNickname) {
  return request(`${BASE}/update/nickname`, {
    method: "PUT",
    token,
    form: { newNickname },
  });
}

async function updatePassword(token, oldPassword, newPassword) {
  return request(`${BASE}/update/password`, {
    method: "PUT",
    token,
    form: { oldPassword, newPassword },
  });
}

async function logout() {
  const refreshToken = getRefreshToken();
  return request(`${BASE}/logout`, {
    method: "POST",
    auth: false,
    headers: refreshToken ? { "X-Refresh-Token": refreshToken } : {},
  });
}

async function getUserInfo(token) {
  return request(`${BASE}/info`, {
    method: "GET",
    token,
  });
}

async function checkLogin() {
  try {
    // request 会自动带短 token，遇到 40101 先行无感刷新
    const res = await request(`${BASE}/isLogin`, { method: "GET" });
    return res.code === 1;
  } catch (err) {
    // console.error("校验登录接口异常", err);
    return false;
  }
}

export default {
  login,
  register,
  updateNickname,
  updatePassword,
  logout,
  getUserInfo,
  checkLogin,
};
