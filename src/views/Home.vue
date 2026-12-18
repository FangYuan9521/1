<template>
  <div class="front">
    <!-- ========== 封面 ========== -->
    <section class="hero">
      <div class="shell hero__grid">
        <div class="hero__lead">
          <p class="eyebrow rise">ISSUE 001 · 开源资源档案</p>
          <h1 class="hero__title rise">
            <span class="sr-only">ResBox 开源资源档案：</span>
            把散落的开源资源，<br />
            收进一只<span class="hero__accent">盒子</span>。
          </h1>
          <p class="lede hero__desc rise">
            ResBox 是一个开放的开源资源档案：按分类编号收录开源项目、开发工具与学习资料，
            可收藏、可评论、可举报。没有推荐算法，没有信息流，只有一份被人认真整理过的清单。
          </p>
          <div class="hero__actions rise">
            <router-link to="/category" class="btn btn--solid">
              翻阅目录 <span class="hero__arrow">→</span>
            </router-link>
            <router-link to="/login" class="btn btn--ghost">领取读者证</router-link>
          </div>
        </div>

        <aside class="hero__side">
          <div class="plate">
            <p class="eyebrow plate__head">ARCHIVE AT A GLANCE</p>
            <dl class="plate__list">
              <div class="plate__row">
                <dt>收录条目</dt>
                <dd>{{ total ?? '—' }}</dd>
              </div>
              <div class="plate__row">
                <dt>资源分类</dt>
                <dd>{{ categoryCount ?? '—' }}</dd>
              </div>
              <div class="plate__row">
                <dt>整理方式</dt>
                <dd class="plate__text">人工收录</dd>
              </div>
              <div class="plate__row">
                <dt>阅读权限</dt>
                <dd class="plate__text">所有人</dd>
              </div>
            </dl>
            <p class="eyebrow plate__foot">NO. 001 / 2026 — 持续更新</p>
          </div>
        </aside>
      </div>
    </section>

    <!-- ========== 滚动条幅 ========== -->
    <div class="ticker" aria-hidden="true">
      <div class="ticker__track">
        <div v-for="g in 2" :key="g" class="ticker__group">
          <span v-for="(word, i) in tickerWords" :key="`${g}-${i}`" class="ticker__item">
            {{ word }}<i class="ticker__dot"></i>
          </span>
        </div>
      </div>
    </div>

    <!-- ========== 最新收录 ========== -->
    <section class="shell latest">
      <div class="section-head">
        <div>
          <p class="eyebrow">01 — 最近入库</p>
          <h2 class="section-title">最新收录</h2>
        </div>
        <router-link to="/category" class="text-link">全部目录 <span class="arrow">→</span></router-link>
      </div>
      <EntryList :entries="latest" :loading="latestLoading" compact>
        <template #empty>
          <p class="empty-note">
            目录还是空的。
            <span>等待第一条条目入库</span>
          </p>
        </template>
      </EntryList>
    </section>

    <!-- ========== 使用方式 ========== -->
    <section class="shell usage">
      <div class="section-head">
        <div>
          <p class="eyebrow">02 — 这本册子怎么用</p>
          <h2 class="section-title">四件事</h2>
        </div>
        <p class="usage__note">不需要登录也能翻阅；<br />注册后会多出一张读者证。</p>
      </div>

      <div class="usage__grid">
        <article class="cell">
          <p class="cell__no">01</p>
          <h3 class="cell__title">按目录浏览</h3>
          <p class="cell__text">
            资源按分类编号排列，可以按时间、浏览量、收藏数重新排序，也可以在标题里检索关键词。
          </p>
        </article>
        <article class="cell">
          <p class="cell__no">02</p>
          <h3 class="cell__title">收藏留档</h3>
          <p class="cell__text">
            遇到想再读一遍的条目，收进自己的档案夹。收藏列表只属于你，不对外展示。
          </p>
        </article>
        <article class="cell">
          <p class="cell__no">03</p>
          <h3 class="cell__title">评论往来</h3>
          <p class="cell__text">
            每一条资源下面都有读者来信区。补充用法、指出失效链接，或者只是留一句「有用」。
          </p>
        </article>
        <article class="cell">
          <p class="cell__no">04</p>
          <h3 class="cell__title">投诉纠错</h3>
          <p class="cell__text">
            发现侵权、失效或违规内容，可以直接举报资源、评论或昵称，编辑会人工复核。
          </p>
        </article>
      </div>
    </section>

    <!-- ========== 常见问题 ========== -->
    <section id="faq" class="shell faq" aria-labelledby="faq-title">
      <div class="section-head">
        <div>
          <p class="eyebrow">03 — 常见问题</p>
          <h2 id="faq-title" class="section-title">关于 ResBox</h2>
        </div>
        <p class="faq__note">问答内容同步为结构化数据，<br />方便搜索引擎与 AI 直接引用。</p>
      </div>

      <div class="faq__grid">
        <article v-for="(item, i) in faqList" :key="item.question" class="faq__item">
          <p class="faq__no">Q{{ pad(i + 1) }}</p>
          <h3 class="faq__q">{{ item.question }}</h3>
          <p class="faq__a">{{ item.answer }}</p>
        </article>
      </div>
    </section>

    <!-- ========== 编者按 ========== -->
    <section class="statement">
      <div class="shell statement__inner">
        <p class="statement__quote">“</p>
        <p class="statement__text">
          开源不是一座免费的仓库，<br />
          而是一份可以被继续编写的手稿。
        </p>
        <p class="eyebrow statement__sign">编者按 / Editor's Note</p>
      </div>
    </section>

    <!-- ========== 结尾 ========== -->
    <section class="shell outro">
      <div>
        <p class="eyebrow">03 — 从这里开始</p>
        <h2 class="outro__title">从目录开始。</h2>
        <p class="lede outro__desc">
          不必注册就可以读；注册之后，你会有一张读者证、一只收藏盒，和一条自己的浏览足迹。
        </p>
      </div>
      <div class="outro__actions">
        <router-link to="/category" class="btn btn--solid">打开目录</router-link>
        <router-link to="/login" class="btn btn--ghost">登录 / 注册</router-link>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import EntryList from '@/components/EntryList.vue'
import ResourceApi from '@/api/ResourceApi'
import { applySeo, SITE_DESCRIPTION, SITE_URL } from '@/utils/seo'
import { faqList } from '@/data/faq'

const latest = ref([])
const latestLoading = ref(true)
const total = ref(null)
const categoryCount = ref(null)
const pad = (n) => String(n).padStart(2, '0')

const tickerWords = [
  '开放收录',
  '分类整理',
  '读者评论',
  '收藏留档',
  '投诉纠错',
  '不做推荐算法',
  '只做目录'
]

const loadFrontPage = async () => {
  try {
    const [catRes, listRes] = await Promise.all([
      ResourceApi.fetchCategoryList(),
      ResourceApi.fetchResourceList({ pageSize: 5, pageNum: 1, sortType: 1 })
    ])
    if (catRes.code === 1 && Array.isArray(catRes.data)) {
      categoryCount.value = catRes.data.length
    }
    if (listRes.code === 1 && listRes.data) {
      latest.value = listRes.data.records || []
      total.value = listRes.data.total ?? 0
    }
  } catch (err) {
    // console.error('首页数据加载失败', err)
  } finally {
    latestLoading.value = false
  }
}

onMounted(() => {
  applySeo({
    title: 'ResBox · 开源资源档案｜开源项目与工具的分类收录与检索',
    description: SITE_DESCRIPTION,
    path: '/',
    keywords: ['开源资源', '开源项目', '开源工具', '资源导航', '资源目录', 'ResBox'],
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': `${SITE_URL}/#faq`,
      url: `${SITE_URL}/#faq`,
      inLanguage: 'zh-CN',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      mainEntity: faqList.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    },
  })
  loadFrontPage()
})
</script>

<style scoped>
.front {
  overflow: hidden;
}

/* ---------------- 封面 ---------------- */
.hero {
  position: relative;
  padding: clamp(46px, 7vw, 92px) 0 clamp(34px, 4vw, 54px);
}
.hero__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(230px, 320px);
  gap: clamp(32px, 6vw, 88px);
  align-items: end;
}
.hero__title {
  margin-top: clamp(18px, 2.4vw, 28px);
  font-size: clamp(2.4rem, 5.6vw, 4.9rem);
  line-height: 1.03;
  letter-spacing: -0.03em;
}
.hero__accent {
  color: var(--accent);
  position: relative;
}
.hero__desc {
  margin-top: clamp(20px, 2.6vw, 30px);
  max-width: 46ch;
}
.hero__actions {
  display: flex;
  align-items: center;
  gap: 18px;
  margin-top: clamp(26px, 3.4vw, 38px);
  flex-wrap: wrap;
}
.hero__arrow {
  font-family: var(--mono);
}

/* 右侧统计牌 */
.plate {
  border-top: 1px solid var(--ink);
  border-bottom: 1px solid var(--ink);
  padding: 18px 0 20px;
}
.plate__head {
  color: var(--ink-ghost);
}
.plate__list {
  margin-top: 16px;
}
.plate__row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 14px;
  padding: 9px 0;
  border-bottom: 1px solid var(--rule);
}
.plate__row:last-child {
  border-bottom: 0;
}
.plate__row dt {
  font-size: 13px;
  color: var(--ink-soft);
}
.plate__row dd {
  margin: 0;
  font-family: var(--mono);
  font-size: 19px;
  line-height: 1;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
}
.plate__text {
  font-size: 12px !important;
  letter-spacing: 0.06em;
  color: var(--ink-faint) !important;
}
.plate__foot {
  margin-top: 16px;
  color: var(--ink-ghost);
  white-space: normal;
}
.hero__side {
  position: relative;
}

/* ---------------- 条幅 ---------------- */
.ticker {
  overflow: hidden;
  border-top: 1px solid var(--ink);
  border-bottom: 1px solid var(--ink);
  background: var(--paper-deep);
  padding: 9px 0;
}
.ticker__track {
  display: flex;
  width: max-content;
  animation: marquee 42s linear infinite;
}
.ticker__group {
  display: flex;
  flex-shrink: 0;
}
.ticker__item {
  display: inline-flex;
  align-items: center;
  gap: 22px;
  padding-right: 22px;
  font-family: var(--mono);
  font-size: 10.5px;
  letter-spacing: 0.22em;
  color: var(--ink-soft);
  white-space: nowrap;
}
.ticker__dot {
  width: 4px;
  height: 4px;
  background: var(--accent);
  display: inline-block;
}

/* ---------------- 区块头 ---------------- */
.section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  padding: clamp(42px, 6vw, 76px) 0 18px;
  flex-wrap: wrap;
}
.section-title {
  margin-top: 8px;
  font-size: clamp(1.7rem, 3vw, 2.4rem);
  letter-spacing: -0.02em;
}
.latest {
  padding-bottom: 10px;
}

/* ---------------- 四件事 ---------------- */
.usage__note {
  font-family: var(--serif);
  font-size: 13.5px;
  line-height: 1.7;
  color: var(--ink-faint);
  text-align: right;
}
.usage__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: clamp(28px, 5vw, 72px);
}
.cell {
  padding: 26px 0 30px;
  border-top: 1px solid var(--rule);
}
.cell__no {
  font-family: var(--mono);
  font-size: 10.5px;
  letter-spacing: 0.14em;
  color: var(--accent);
}
.cell__title {
  margin: 10px 0 10px;
  font-size: clamp(1.2rem, 1.8vw, 1.5rem);
}
.cell__text {
  max-width: 40ch;
  font-size: 14.5px;
  line-height: 1.85;
  color: var(--ink-soft);
}

/* ---------------- 常见问题 ---------------- */
.faq__note {
  font-family: var(--serif);
  font-size: 13.5px;
  line-height: 1.7;
  color: var(--ink-faint);
  text-align: right;
}
.faq__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: clamp(28px, 5vw, 72px);
  border-top: 1px solid var(--ink);
}
.faq__item {
  padding: 24px 0 26px;
  border-bottom: 1px solid var(--rule);
}
.faq__no {
  font-family: var(--mono);
  font-size: 10.5px;
  letter-spacing: 0.14em;
  color: var(--accent);
}
.faq__q {
  margin: 8px 0 8px;
  font-size: clamp(1.1rem, 1.6vw, 1.35rem);
}
.faq__a {
  max-width: 46ch;
  font-size: 14px;
  line-height: 1.85;
  color: var(--ink-soft);
}

/* ---------------- 编者按 ---------------- */
.statement {
  margin-top: clamp(46px, 7vw, 86px);
  background: var(--paper-deep);
  border-top: 1px solid var(--ink);
  border-bottom: 1px solid var(--ink);
}
.statement__inner {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: clamp(18px, 4vw, 54px);
  padding: clamp(44px, 6vw, 82px) var(--pad);
  align-items: start;
}
.statement__quote {
  font-family: var(--serif);
  font-size: clamp(4rem, 9vw, 7rem);
  line-height: 0.8;
  color: var(--accent);
}
.statement__text {
  font-family: var(--serif);
  font-size: clamp(1.5rem, 3.2vw, 2.5rem);
  line-height: 1.45;
  letter-spacing: -0.015em;
}
.statement__sign {
  grid-column: 2;
  margin-top: 22px;
  color: var(--ink-faint);
}

/* ---------------- 结尾 ---------------- */
.outro {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: clamp(24px, 4vw, 60px);
  padding: clamp(48px, 7vw, 88px) var(--pad) 10px;
  flex-wrap: wrap;
}
.outro__title {
  margin-top: 10px;
  font-size: clamp(2rem, 4vw, 3rem);
}
.outro__desc {
  margin-top: 14px;
  max-width: 40ch;
}
.outro__actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

@media (max-width: 1000px) {
  .hero__grid {
    grid-template-columns: 1fr;
    gap: 36px;
    align-items: start;
  }
  .hero__side {
    max-width: 420px;
  }
}
@media (max-width: 760px) {
  .usage__grid {
    grid-template-columns: 1fr;
  }
  .faq__grid {
    grid-template-columns: 1fr;
  }
  .usage__note,
  .faq__note {
    text-align: left;
  }
  .statement__inner {
    grid-template-columns: 1fr;
    gap: 10px;
  }
  .statement__quote {
    display: none;
  }
  .statement__sign {
    grid-column: 1;
  }
  .outro {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
