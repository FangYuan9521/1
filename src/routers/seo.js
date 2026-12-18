import { applyNoIndex, applySeo, SITE_DESCRIPTION } from '@/utils/seo'

const ROUTE_META = {
  '/': {
    title: 'ResBox · 开源资源档案｜开源项目与工具的分类收录与检索',
    description: SITE_DESCRIPTION,
  },
  '/category': {
    title: '资源目录 — 按分类浏览开源项目、开发工具与学习资料',
    description:
      'ResBox 资源目录：按分类浏览开源项目、开发工具、学习资料与设计素材，支持按时间、浏览量、收藏数排序和标题检索。',
  },
  '/search': {
    title: '资源检索',
    description: '在 ResBox 的标题索引中检索开源项目、开发工具与学习资料。',
    robots: 'noindex,follow',
  },
  '/detail': {
    title: '资源详情',
    description: SITE_DESCRIPTION,
  },
  '/login': {
    title: '登录 / 注册 — 领取读者证',
    description: '登录或注册 ResBox，获得收藏盒、浏览足迹和站内消息。',
    noIndex: true,
  },
  '/profile': {
    title: '个人中心',
    description: 'ResBox 读者证与个人档案。',
    noIndex: true,
  },
  '/collection': {
    title: '我的收藏',
    description: 'ResBox 收藏盒。',
    noIndex: true,
  },
  '/history': {
    title: '浏览历史',
    description: 'ResBox 浏览足迹。',
    noIndex: true,
  },
  '/message': {
    title: '消息中心',
    description: 'ResBox 站内消息。',
    noIndex: true,
  },
}

function matchRoute(path) {
  if (ROUTE_META[path]) return { key: path, meta: ROUTE_META[path] }
  if (path.startsWith('/detail/')) return { key: '/detail', meta: ROUTE_META['/detail'] }
  return { key: '/', meta: ROUTE_META['/'] }
}

/**
 * 挂在 router.afterEach 上：每次切换页面先恢复「路由级」的默认 head。
 * 需要按数据生成标题的页面（首页、目录、详情）会在 onMounted 里再次覆盖。
 */
export function installRouteSeo(router) {
  router.afterEach((to) => {
    const { meta } = matchRoute(to.path)
    if (meta.noIndex) {
      applyNoIndex({ title: meta.title, description: meta.description, path: to.path })
      return
    }
    applySeo({
      title: meta.title,
      description: meta.description,
      path: to.path,
      robots: meta.robots,
    })
  })
}
