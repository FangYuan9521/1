// 轻量提示：不依赖任何组件库，直接在 document 上挂一块纸面小笺
// 用法：toast('保存成功') / toast('请先登录', 'error')
let host = null

function ensureHost() {
  if (host && document.body.contains(host)) return host
  host = document.createElement('div')
  host.className = 'rb-toast-host'
  host.setAttribute('role', 'status')
  host.setAttribute('aria-live', 'polite')
  document.body.appendChild(host)
  return host
}

/**
 * @param {string} message 文案
 * @param {'info'|'success'|'error'} type 语气
 * @param {number} duration 停留毫秒
 */
export function toast(message, type = 'info', duration = 2600) {
  if (!message) return
  const root = ensureHost()

  const item = document.createElement('div')
  item.className = 'rb-toast'
  if (type === 'success') item.classList.add('rb-toast--ok')
  if (type === 'error') item.classList.add('rb-toast--err')

  const mark = document.createElement('span')
  mark.className = 'rb-toast__mark'
  mark.textContent = type === 'success' ? '✓' : type === 'error' ? '!' : '·'

  const text = document.createElement('span')
  text.className = 'rb-toast__text'
  text.textContent = message

  item.appendChild(mark)
  item.appendChild(text)
  root.appendChild(item)

  // 入场
  requestAnimationFrame(() => item.classList.add('is-in'))

  const close = () => {
    item.classList.remove('is-in')
    item.classList.add('is-out')
    setTimeout(() => item.remove(), 260)
  }
  const timer = setTimeout(close, duration)
  item.addEventListener('click', () => {
    clearTimeout(timer)
    close()
  })
}

export default toast
