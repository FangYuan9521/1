/**
 * 站点级 SEO / GEO（生成式引擎优化）工具
 * - 统一维护 title / description / canonical / Open Graph / robots
 * - 页面可在 onMounted 里调用 applySeo 覆盖路由默认值
 * - 所有动态标签都带 data-seo 标记，切页时会被替换或移除
 */

export const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://resbox.unyieldinglwj.top').replace(/\/+$/, '')

export const SITE_NAME = 'ResBox'
export const SITE_TITLE = 'ResBox · 开源资源档案｜开源项目与工具的分类收录与检索'
export const SITE_DESCRIPTION =
  'ResBox 是一个开放的开源资源档案，按分类收录优质开源项目、开发工具与学习资料，支持标题检索、收藏、评论与举报。没有推荐算法，只有一份人工整理的资源目录。'

const DEFAULT_IMAGE = `${SITE_URL}/og-cover.png`
const INDEXABLE = 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1'
const NO_INDEX = 'noindex,nofollow,noarchive,nosnippet,noimageindex'

function upsertMeta(attribute, key, content) {
  if (content === undefined || content === null || content === '') return
  let el = document.head.querySelector(`meta[${attribute}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attribute, key)
    el.setAttribute('data-seo', 'dynamic')
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function removeMeta(attribute, key) {
  document.head.querySelectorAll(`meta[${attribute}="${key}"][data-seo="dynamic"]`).forEach((el) => el.remove())
}

function upsertLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"][data-seo="canonical"]`)
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    el.setAttribute('data-seo', 'canonical')
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

function clearJsonLd() {
  document.head.querySelectorAll('script[data-seo="jsonld"]').forEach((el) => el.remove())
}

function injectJsonLd(jsonLd) {
  if (!jsonLd) return
  const payload = Array.isArray(jsonLd) ? jsonLd : [jsonLd]
  payload.forEach((item) => {
    if (!item) return
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.setAttribute('data-seo', 'jsonld')
    script.textContent = JSON.stringify(item)
    document.head.appendChild(script)
  })
}

export function truncate(text, max = 158) {
  const value = String(text ?? '').replace(/\s+/g, ' ').trim()
  if (!value) return ''
  return value.length > max ? `${value.slice(0, max - 1)}…` : value
}

/**
 * @param {Object} options
 * @param {string} [options.title] 页面标题（不含站名时自动补 “· ResBox”）
 * @param {string} [options.description]
 * @param {string} [options.path] 站内路径，用于 canonical（不含查询串）
 * @param {string} [options.robots] 默认 index,follow
 * @param {string} [options.type] og:type
 * @param {string} [options.image] 绝对图片地址
 * @param {string|string[]} [options.keywords]
 * @param {Object|Object[]} [options.jsonLd]
 */
export function applySeo({
  title = SITE_TITLE,
  description = SITE_DESCRIPTION,
  path = '/',
  robots = INDEXABLE,
  type = 'website',
  image = DEFAULT_IMAGE,
  keywords,
  jsonLd,
  article,
} = {}) {
  const fullTitle = title.includes('ResBox') ? title : `${title} · ResBox`
  const desc = truncate(description, 158)
  const canonical = `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`

  document.title = fullTitle

  upsertMeta('name', 'description', desc)
  upsertMeta('name', 'robots', robots)
  upsertMeta('name', 'googlebot', robots)
  upsertMeta('name', 'baiduspider', robots)
  upsertMeta('name', 'author', 'ResBox')
  if (keywords) {
    upsertMeta('name', 'keywords', Array.isArray(keywords) ? keywords.join(',') : keywords)
  } else {
    removeMeta('name', 'keywords')
  }

  upsertLink('canonical', canonical)

  upsertMeta('property', 'og:site_name', SITE_NAME)
  upsertMeta('property', 'og:title', fullTitle)
  upsertMeta('property', 'og:description', desc)
  upsertMeta('property', 'og:type', type)
  upsertMeta('property', 'og:url', canonical)
  upsertMeta('property', 'og:image', image)
  upsertMeta('property', 'og:locale', 'zh_CN')

  upsertMeta('name', 'twitter:card', 'summary_large_image')
  upsertMeta('name', 'twitter:title', fullTitle)
  upsertMeta('name', 'twitter:description', desc)
  upsertMeta('name', 'twitter:image', image)

  // 条目详情页的 article 元信息；其他页面会清掉，避免串页
  const articleMeta = [
    ['article:published_time', article?.publishedTime],
    ['article:modified_time', article?.modifiedTime],
    ['article:section', article?.section],
    ['article:author', article?.author],
  ]
  articleMeta.forEach(([key, value]) => {
    if (value) {
      upsertMeta('property', key, value)
    } else {
      removeMeta('property', key)
    }
  })

  clearJsonLd()
  injectJsonLd(jsonLd)
}

/** 仅允许登录后访问的页面：不收录、不追踪链接，但保留页面本身可正常使用 */
export function applyNoIndex({ title, description, path = '/', jsonLd } = {}) {
  applySeo({
    title,
    description,
    path,
    robots: NO_INDEX,
    type: 'website',
    jsonLd,
  })
}

export const SEO_INDEXABLE = INDEXABLE
export const SEO_NO_INDEX = NO_INDEX
