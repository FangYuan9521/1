/**
 * 生成 public/sitemap.xml
 *
 * 默认抓生产环境的公开资源列表，把公开条目详情页一起写进站点地图；
 * 抓不到（后端没启动 / 网络不通）时只写静态页，保证构建不会因此失败。
 *
 * 可用环境变量覆盖：
 *   SITE_URL  站点根地址，默认 https://resbox.unyieldinglwj.top
 *   API_BASE  接口根地址，默认 ${SITE_URL}/api
 */
import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT_FILE = path.join(ROOT, 'public', 'sitemap.xml')

const SITE_URL = (process.env.SITE_URL || 'https://resbox.unyieldinglwj.top').replace(/\/+$/, '')
const API_BASE = (process.env.API_BASE || `${SITE_URL}/api`).replace(/\/+$/, '')

const STATIC_PAGES = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/category', changefreq: 'daily', priority: '0.9' },
]

const PAGE_SIZE = 100
const MAX_PAGES = 50

function xmlEscape(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function toLastmod(value) {
  if (!value) return ''
  const text = String(value).slice(0, 10)
  return /^\d{4}-\d{2}-\d{2}$/.test(text) ? text : ''
}

async function fetchPage(pageNum) {
  const url = `${API_BASE}/resource/list?pageSize=${PAGE_SIZE}&pageNum=${pageNum}&sortType=1`
  const res = await fetch(url, {
    signal: AbortSignal.timeout(15000),
    headers: { Accept: 'application/json' },
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const json = await res.json()
  if (json.code !== 1 || !json.data) throw new Error(json.msg || '接口返回异常')
  return json.data
}

async function fetchEntries() {
  const entries = []
  const first = await fetchPage(1)
  const pages = Math.min(Number(first.pages) || 1, MAX_PAGES)
  entries.push(...(first.records || []))
  for (let page = 2; page <= pages; page += 1) {
    const data = await fetchPage(page)
    entries.push(...(data.records || []))
  }
  return entries
}

function buildXml(entries) {
  const now = new Date().toISOString().slice(0, 10)
  const seen = new Set()
  const urls = STATIC_PAGES.map((page) => ({
    loc: `${SITE_URL}${page.path}`,
    lastmod: now,
    changefreq: page.changefreq,
    priority: page.priority,
  }))

  entries.forEach((entry) => {
    const id = entry?.id
    if (!id || entry.status === 0 || seen.has(id)) return
    seen.add(id)
    urls.push({
      loc: `${SITE_URL}/detail/${encodeURIComponent(id)}`,
      lastmod: toLastmod(entry.updateAt || entry.createAt),
      changefreq: 'weekly',
      priority: '0.7',
    })
  })

  const body = urls
    .map(
      (item) => `  <url>
    <loc>${xmlEscape(item.loc)}</loc>${item.lastmod ? `\n    <lastmod>${item.lastmod}</lastmod>` : ''}
    <changefreq>${item.changefreq}</changefreq>
    <priority>${item.priority}</priority>
  </url>`,
    )
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`
}

async function main() {
  let entries = []
  try {
    entries = await fetchEntries()
    console.log(`已从 ${API_BASE} 读取 ${entries.length} 条资源`)
  } catch (err) {
    console.warn(`读取资源列表失败，仅写静态页：${err.message}`)
  }

  const xml = buildXml(entries)
  await writeFile(OUT_FILE, xml, 'utf8')
  const count = (xml.match(/<url>/g) || []).length
  console.log(`sitemap.xml 已生成：${count} 个地址 -> ${OUT_FILE}`)
}

main().catch((err) => {
  console.error('生成 sitemap 失败：', err)
  process.exitCode = 1
})
