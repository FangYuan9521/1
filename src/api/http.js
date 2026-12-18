import { API_BASE } from "./const";

const ACCESS_KEY = "token";
const REFRESH_KEY = "refreshToken";

/** 读取短 token */
export function getAccessToken() {
  return localStorage.getItem(ACCESS_KEY);
}

/** 读取长 token */
export function getRefreshToken() {
  return localStorage.getItem(REFRESH_KEY);
}

/** 登录/刷新成功后写入两枚 token */
export function saveTokens(data) {
  if (!data?.accessToken) return;
  localStorage.setItem(ACCESS_KEY, data.accessToken);
  if (data.refreshToken) localStorage.setItem(REFRESH_KEY, data.refreshToken);
}

/** 清空登录态 */
export function clearTokens() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

/**
 * 把对象转成 query string，自动跳过空值；数组按同名参数重复拼接（如 resIds=1&resIds=2）
 */
function buildQuery(params) {
  if (!params) return "";
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    if (Array.isArray(value)) {
      value.forEach((item) => search.append(key, item));
    } else {
      search.append(key, value);
    }
  });
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

/** 单飞刷新：并发请求同时过期时只打一次 /user/refresh */
let refreshPromise = null;

async function doRefresh() {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;
  try {
    const res = await fetch(`${API_BASE}/user/refresh`, {
      method: "POST",
      headers: { "X-Refresh-Token": refreshToken },
    });
    const data = await res.json().catch(() => null);
    // 刷新接口本身被限流：保留 token，交给页面提示，不能把用户踢下线
    if (res.status === 429 || data?.code === 429) {
      return { throttled: true };
    }
    if (data?.code === 1 && data.data?.accessToken) {
      saveTokens(data.data);
      return { token: data.data.accessToken };
    }
  } catch (err) {
    // console.error("刷新 token 失败", err);
  }
  clearTokens();
  return null;
}

export function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = doRefresh().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

/**
 * 统一请求入口：
 * - 自动带短 token（Authorization，原值不带 Bearer）
 * - 短 token 过期（code=40101）时用长 token 换新，并自动重放本次请求
 *
 * @param {string} path     以 / 开头的业务路径，如 "/user/login"
 * @param {Object} options
 * @param {string} [options.method="GET"]
 * @param {string} [options.token]  兼容旧调用；实际优先用 localStorage 里的最新短 token
 * @param {Object} [options.params] query 参数
 * @param {Object} [options.form]   application/x-www-form-urlencoded 表单体
 * @param {FormData} [options.formData] multipart 表单体
 * @param {Object} [options.headers] 额外请求头
 * @param {boolean} [options.auth=true] 是否自动带 token
 */
export async function request(path, options = {}) {
  const {
    method = "GET",
    token,
    params,
    form,
    formData,
    headers: extraHeaders,
    auth = true,
    _retry = true,
  } = options;

  const accessToken = auth ? getAccessToken() || token : null;
  const headers = { ...extraHeaders };
  if (accessToken) headers.Authorization = accessToken;
  if (form) headers["Content-Type"] = "application/x-www-form-urlencoded";

  const body = formData ?? (form ? new URLSearchParams(form) : undefined);

  const res = await fetch(`${API_BASE}${path}${buildQuery(params)}`, {
    method,
    headers,
    body,
  });

  let data;
  try {
    data = await res.json();
  } catch (err) {
    // 后端不可用 / 代理缺失时可能返回 HTML，避免调用方在 res.data 上继续报错
    return { code: 0, msg: `请求失败（HTTP ${res.status}）`, data: null };
  }

  // 短 token 过期：无感换新后重放一次；刷新失败就只剩清空登录态
  if (auth && _retry && data?.code === 40101) {
    const fresh = await refreshAccessToken();
    if (fresh?.token) {
      return request(path, { ...options, token: fresh.token, _retry: false });
    }
    // 刷新也被限流：不要把 40101 抛给路由守卫，否则会清 token
    if (fresh?.throttled) {
      return { code: 429, msg: "请求过于频繁，请稍后再试", data: null };
    }
  }

  return data;
}

export default request;
