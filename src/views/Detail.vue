<template>
  <div class="entry-page">
    <div class="shell">
      <nav class="crumbs" aria-label="位置">
        <router-link to="/category" class="crumbs__link">目录</router-link>
        <span class="crumbs__sep">/</span>
        <span class="crumbs__here">{{ resource?.categoryName || "未分类" }}</span>
        <span class="crumbs__sep">/</span>
        <span class="crumbs__no">条目 {{ entryNo }}</span>
      </nav>

      <p v-if="loading" class="state">正在调取条目…</p>

      <div v-else-if="resource" class="layout">
        <!-- ============ 正文 ============ -->
        <main class="main">
          <header class="head">
            <div class="head__top">
              <p class="eyebrow">Entry — {{ resource.categoryName || "未分类" }}</p>
              <span class="eyebrow head__no">NO. {{ entryNo }}</span>
            </div>
            <h1 class="head__title">{{ resource.title }}</h1>
            <div class="head__meta">
              <span>发布于 {{ formatTime(resource.createAt) }}</span>
              <span class="head__dot">·</span>
              <span>浏览 {{ resource.pageView ?? 0 }}</span>
              <span class="head__dot">·</span>
              <span>收藏 {{ resource.star ?? 0 }}</span>
            </div>
          </header>

          <figure v-if="resource.avatar" class="cover">
            <div class="cover__frame">
              <img
                :src="resource.avatar"
                :alt="`${resource.title} 封面`"
                @click="openPreview(resource.avatar)"
              />
            </div>
            <figcaption class="cover__cap">
              <span class="eyebrow">封面 / Cover</span>
              <span class="eyebrow">点击查看原图</span>
            </figcaption>
          </figure>

          <section class="body">
            <p class="eyebrow body__label">内容 / Contents</p>

            <div v-if="sortedInfoList.length" class="blocks">
              <div
                v-for="(item, idx) in sortedInfoList"
                :key="idx"
                class="block"
              >
                <p v-if="item.type === 0" class="prose">{{ item.content }}</p>

                <figure v-else-if="item.type === 1" class="block__img">
                  <img
                    :src="item.content"
                    :alt="`${resource.title} 内容图 ${idx + 1}`"
                    loading="lazy"
                    decoding="async"
                    @click="openPreview(item.content)"
                  />
                  <figcaption class="eyebrow">图 {{ pad(idx + 1) }} / 点击放大</figcaption>
                </figure>

                <a
                  v-else-if="item.type === 2"
                  class="block__link"
                  :href="item.content"
                  target="_blank"
                  rel="noopener"
                >
                  <span class="block__link-tag">LINK</span>
                  <span class="block__link-url">{{ item.content }}</span>
                  <span class="block__link-arrow">↗</span>
                </a>
              </div>
            </div>

            <p v-else class="empty-note">
              这条目还没有正文。
              <span>等待编辑补充</span>
            </p>
          </section>

          <!-- ============ 评论 ============ -->
          <section class="replies">
            <div class="replies__head">
              <h2 class="replies__title">读者来信</h2>
              <span class="meta-line">{{ commentTotal }} 封</span>
            </div>

            <div class="replies__form">
              <textarea
                v-model="commentText"
                class="field__textarea replies__textarea"
                placeholder="写下补充、疑问，或者一句「有用」…"
                rows="3"
              ></textarea>
              <div class="replies__foot">
                <span class="eyebrow">请勿发布违规内容，编辑会复核</span>
                <button class="btn btn--solid" type="button" @click="submitComment">
                  寄出 →
                </button>
              </div>
            </div>

            <ul v-if="displayList.length" class="letters">
              <li
                v-for="(c, i) in displayList"
                :key="c.id"
                class="letter"
                :class="[c.depth > 0 ? 'letter--sub' : '', c.isTop === 1 ? 'letter--pinned' : '']"
              >
                <div class="letter__head">
                  <span class="letter__no">{{ c.depth === 0 ? pad(c.no) : "↳" }}</span>
                  <span v-if="c.isTop === 1" class="letter__pin">置顶</span>
                  <span class="letter__name">{{ c.userNickname }}</span>
                  <span v-if="c.replyTo" class="letter__replyto">回复 @{{ c.replyTo }}</span>
                  <span class="letter__time">{{ formatTime(c.createAt) }}</span>
                  <span class="letter__spacer"></span>

                  <button
                    class="linkbtn"
                    :class="{ 'linkbtn--on': c.liked }"
                    type="button"
                    @click="handleLike(c)"
                  >
                    {{ c.liked ? "♥" : "♡" }} {{ c.likeCount || 0 }}
                  </button>

                  <button
                    v-if="hasToken"
                    class="linkbtn"
                    type="button"
                    @click.stop="toggleReply(c.id)"
                  >
                    回复
                  </button>

                  <button
                    v-if="loginUserId === c.userId"
                    class="linkbtn"
                    type="button"
                    @click="handleDelComment(c.id)"
                    :disabled="delCommentLoadingId === c.id"
                  >
                    {{ delCommentLoadingId === c.id ? "删除中" : "删除" }}
                  </button>

                  <span v-else-if="hasToken" class="more-wrap">
                    <button class="linkbtn" type="button" @click.stop="toggleMore(c.id)">
                      ⋯
                    </button>
                    <span v-if="activeMoreId === c.id" class="more-menu">
                      <button class="more-menu__item" type="button" @click="handleReportComment(c.id)">
                        举报评论
                      </button>
                      <button class="more-menu__item" type="button" @click="handleReportUser(c.userId)">
                        举报昵称
                      </button>
                    </span>
                  </span>
                </div>
                <p class="letter__text">{{ c.content }}</p>

                <div v-if="activeReplyId === c.id" class="replybox">
                  <textarea
                    v-model="replyTexts[c.id]"
                    class="field__textarea replybox__textarea"
                    :placeholder="`回复 @${c.userNickname}…`"
                    rows="2"
                  ></textarea>
                  <div class="replybox__foot">
                    <button class="linkbtn" type="button" @click="activeReplyId = null">取消</button>
                    <button
                      class="btn btn--solid replybox__send"
                      type="button"
                      :disabled="replyLoadingId === c.id"
                      @click="submitReply(c)"
                    >
                      {{ replyLoadingId === c.id ? "发送中…" : "回复 →" }}
                    </button>
                  </div>
                </div>
              </li>
            </ul>

            <p v-else class="empty-note">
              还没有人留言。
              <span>成为第一位读者</span>
            </p>
          </section>
        </main>

        <!-- ============ 右侧条目信息 ============ -->
        <aside class="rail">
          <div class="rail__block">
            <p class="eyebrow rail__title">条目信息 / Record</p>
            <dl class="rail__list">
              <div class="rail__row">
                <dt>编号</dt>
                <dd class="rail__mono rail__mono--id">{{ fullNo }}</dd>
              </div>
              <div class="rail__row">
                <dt>分类</dt>
                <dd>{{ resource.categoryName || "未分类" }}</dd>
              </div>
              <div class="rail__row">
                <dt>发布</dt>
                <dd class="rail__mono">{{ formatTime(resource.createAt) }}</dd>
              </div>
              <div class="rail__row">
                <dt>浏览</dt>
                <dd class="rail__mono">{{ resource.pageView ?? 0 }}</dd>
              </div>
              <div class="rail__row">
                <dt>收藏</dt>
                <dd class="rail__mono">{{ resource.star ?? 0 }}</dd>
              </div>
              <div class="rail__row">
                <dt>状态</dt>
                <dd>{{ resource.status === 0 ? "已下架" : "已收录" }}</dd>
              </div>
            </dl>
          </div>

          <div class="rail__actions">
            <button
              v-if="hasToken"
              class="btn rail__btn"
              :class="collected ? 'btn--accent' : 'btn--solid'"
              type="button"
              :disabled="collectLoading"
              @click="toggleCollect"
            >
              {{ collectLoading ? "处理中…" : collected ? "已收入档案" : "收入档案" }}
            </button>
            <button
              v-if="hasToken"
              class="btn btn--ghost rail__btn"
              type="button"
              @click="reportResource"
            >
              举报资源
            </button>
            <router-link v-if="!hasToken" to="/login" class="btn btn--solid rail__btn">
              登录后收藏
            </router-link>
          </div>

          <p class="rail__note">
            条目由编辑人工整理。若发现侵权、失效或违规内容，请提交举报，编辑会在 24 小时内复核。
          </p>

          <div class="rail__stamp" aria-hidden="true">
            <span class="rail__stamp-main">RESBOX</span>
            <span class="rail__stamp-sub">ARCHIVE · 2026</span>
          </div>
        </aside>
      </div>

      <p v-else class="empty-note">
        条目不存在或已被下架。
        <span>回到目录继续浏览</span>
      </p>
    </div>

    <!-- 图片预览 -->
    <div v-if="previewUrl" class="lightbox" @click.self="closePreview">
      <button class="lightbox__close" type="button" @click="closePreview">关闭 ×</button>
      <img class="lightbox__img" :src="previewUrl" :alt="`${resource?.title || '条目'} 图片预览`" />
    </div>
  </div>
</template>

<script setup>
import { toast } from '@/utils/toast'
import { ref, reactive, computed, nextTick, onMounted, onUnmounted } from "vue";
import { useRoute } from "vue-router";
import { useUserStore } from "@/stores/user";
import ResourceApi from "@/api/ResourceApi";
import InteractionApi from "@/api/InteractionApi";
import { formatDateTime as formatTime } from "@/utils/format";
import { applyNoIndex, applySeo, SITE_URL, truncate } from "@/utils/seo";
const route = useRoute();
const userStore = useUserStore();
const resId = route.params.id;
const loading = ref(true);
const resource = ref(null);
const commentList = ref([]);
const commentText = ref("");
const collected = ref(false);
const collectLoading = ref(false);
const token = localStorage.getItem("token");
const hasToken = !!token;
const loginUserId = computed(() => userStore.userInfo.id);
const delCommentLoadingId = ref(null);
const activeMoreId = ref(null);
// 楼中楼：当前展开的回复框、回复草稿与发送态
const activeReplyId = ref(null);
const replyTexts = reactive({});
const replyLoadingId = ref(null);

// 把楼中楼树拍平成带深度的列表：主评论 depth=0，回复依次缩进
const displayList = computed(() => {
  const out = [];
  let rootNo = 0;
  const walk = (nodes, depth, parent) => {
    (nodes ?? []).forEach((n) => {
      out.push({
        ...n,
        depth,
        no: depth === 0 ? ++rootNo : 0,
        replyTo: parent ? parent.userNickname : "",
        children: undefined,
      });
      walk(n.children, depth + 1, n);
    });
  };
  walk(commentList.value, 0, null);
  return out;
});

// 主评论 + 回复的总条数
const commentTotal = computed(() => displayList.value.length);

// 在评论树中按 id 找节点，用于点赞后就地更新
const findComment = (id, nodes = commentList.value) => {
  for (const node of nodes ?? []) {
    if (node.id === id) return node;
    const hit = findComment(id, node.children);
    if (hit) return hit;
  }
  return null;
};

const entryNo = String(resId).slice(-6);
const fullNo = String(resId);
const pad = (n) => String(n).padStart(2, "0");

// 点击页面空白关闭下拉菜单
const closeMoreMenu = (e) => {
  if (!e.target.closest(".more-wrap")) {
    activeMoreId.value = null;
  }
};
onMounted(() => {
  document.addEventListener("click", closeMoreMenu);
});
onUnmounted(() => {
  document.removeEventListener("click", closeMoreMenu);
});
const toggleMore = (cid) => {
  activeMoreId.value = activeMoreId.value === cid ? null : cid;
};

// 图片预览
const previewUrl = ref("");
const openPreview = (url) => {
  previewUrl.value = url;
  document.body.style.overflow = "hidden";
};
const closePreview = () => {
  previewUrl.value = "";
  document.body.style.overflow = "";
};
const sortedInfoList = computed(() => {
  const arr = (resource.value?.infoList ?? []).filter((item) =>
    item.content && String(item.content).trim()
  );
  return [...arr].sort((a, b) => a.level - b.level);
});

// 把条目正文第一段文字当作 meta description；没有正文时退回站点说明
const resourceDescription = (data) => {
  const firstText = (data?.infoList ?? [])
    .filter((item) => item.type === 0 && String(item.content || "").trim())
    .sort((a, b) => a.level - b.level)[0];
  if (firstText) return truncate(firstText.content, 158);
  return truncate(
    `${data?.title || "资源条目"}：ResBox 收录的${data?.categoryName || "开源"}资源，可收藏、可评论、可举报。`,
    158,
  );
};

const toIsoDate = (value) => {
  const text = String(value ?? "").trim();
  return text ? text.replace(" ", "T") : "";
};

// 条目页结构化数据：Article + 面包屑，便于搜索结果与生成式引擎引用
const syncSeo = (data) => {
  const url = `${SITE_URL}/detail/${data.id}`;
  const description = resourceDescription(data);
  const published = toIsoDate(data.createAt);
  const modified = toIsoDate(data.updateAt || data.createAt);
  const categoryName = data.categoryName || "未分类";

  applySeo({
    title: `${data.title} — ResBox 开源资源档案`,
    description,
    path: `/detail/${data.id}`,
    type: "article",
    keywords: [categoryName, "开源资源", "ResBox", data.title].filter(Boolean),
    article: {
      publishedTime: published,
      modifiedTime: modified,
      section: categoryName,
      author: "ResBox",
    },
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "Article",
        "@id": `${url}#article`,
        headline: data.title,
        description,
        url,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        datePublished: published || undefined,
        dateModified: modified || undefined,
        inLanguage: "zh-CN",
        articleSection: categoryName,
        author: { "@type": "Organization", name: "ResBox", url: SITE_URL },
        publisher: { "@id": `${SITE_URL}/#organization` },
        image: [`${SITE_URL}/og-cover.png`],
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "首页", item: `${SITE_URL}/` },
          {
            "@type": "ListItem",
            position: 2,
            name: "资源目录",
            item: `${SITE_URL}/category`,
          },
          { "@type": "ListItem", position: 3, name: data.title, item: url },
        ],
      },
    ],
  });
};

const loadComments = async () => {
  // token 可选：登录后才回填“我是否点过赞”
  const commentRes = await InteractionApi.commentList(resId, token);
  if (commentRes.code === 1) {
    // 后端已排好序：置顶在前，其余按时间；楼中楼在 children 里
    commentList.value = commentRes.data ?? [];
  }
};
const loadData = async () => {
  loading.value = true;
  try {
    const res = await ResourceApi.fetchResourceDetail(resId);
    if (res.code === 1) {
      resource.value = res.data;
      syncSeo(res.data);
    } else {
      applyNoIndex({
        title: "条目不存在 — ResBox",
        description: "该条目不存在或已被下架。",
        path: `/detail/${resId}`,
      });
    }
    await loadComments();
  } catch (err) {
    // console.error(err);
  } finally {
    loading.value = false;
  }
};
const reportHistory = async () => {
  if (token) await InteractionApi.addHistory(token, resId);
  await InteractionApi.addView(resId);
};
const fetchCollectStatus = async () => {
  if (!token) return;
  const res = await InteractionApi.isCollect(token, resId);
  if (res.code === 1) {
    collected.value = res.data;
  }
};
const toggleCollect = async () => {
  if (!token) {
    toast("请先登录", 'error');
    return;
  }
  collectLoading.value = true;
  try {
    const ret = await InteractionApi.addCollect(token, resId);
    if (ret.code === 1) {
      await fetchCollectStatus();
    }
  } catch (e) {
    // console.error(e);
  } finally {
    collectLoading.value = false;
  }
};
const submitComment = async () => {
  if (!commentText.value.trim()) return;
  if (!token) {
    toast("请登录后评论", 'error');
    return;
  }
  const ret = await InteractionApi.addComment(
    token,
    resId,
    commentText.value.trim(),
    null,
  );
  if (ret.code === 1) {
    commentText.value = "";
    // 新评论会插到列表顶部；只刷新评论、不动整页，发完保持在原阅读位置
    const keepY = window.scrollY;
    await loadComments();
    await nextTick();
    window.scrollTo({ top: keepY, behavior: "auto" });
  } else {
    toast(ret.msg, 'error');
    commentText.value = "";
  }
};

// 楼中楼：展开 / 收起回复框
const toggleReply = (id) => {
  activeReplyId.value = activeReplyId.value === id ? null : id;
};

// 楼中楼：提交回复
const submitReply = async (c) => {
  const text = String(replyTexts[c.id] || "").trim();
  if (!text) return;
  if (!token) {
    toast("请登录后回复", 'error');
    return;
  }
  replyLoadingId.value = c.id;
  try {
    const keepY = window.scrollY;
    const ret = await InteractionApi.addComment(token, resId, text, c.id);
    if (ret.code === 1) {
      replyTexts[c.id] = "";
      activeReplyId.value = null;
      await loadComments();
      await nextTick();
      window.scrollTo({ top: keepY, behavior: "auto" });
    } else {
      toast(ret.msg, 'error');
    }
  } catch (e) {
    // console.error(e);
  } finally {
    replyLoadingId.value = null;
  }
};

// 点赞 / 取消点赞，成功后只就地改这一条，不整页刷新
const handleLike = async (c) => {
  if (!token) {
    toast("请先登录", 'error');
    return;
  }
  const ret = await InteractionApi.likeComment(token, c.id);
  if (ret.code !== 1) {
    toast(ret.msg || "操作失败", 'error');
    return;
  }
  const node = findComment(c.id);
  if (!node) return;
  const wasLiked = !!node.liked;
  node.liked = ret.data === true;
  node.likeCount = Math.max(
    (node.likeCount || 0) + (node.liked && !wasLiked ? 1 : !node.liked && wasLiked ? -1 : 0),
    0,
  );
};
// 举报资源 type=2
const reportResource = async () => {
  if (!confirm("确定举报该资源？")) return;
  const res = await InteractionApi.addComplaint(token, resId, 2);
  if (res.code === 1) toast("举报成功", 'success');
  else toast(res.msg || "举报失败", 'error');
};
// 举报用户昵称 type=1
const handleReportUser = async (targetUserId) => {
  activeMoreId.value = null;
  if (!confirm("确定举报该用户昵称？")) return;
  const res = await InteractionApi.addComplaint(token, targetUserId, 1);
  if (res.code === 1) toast("举报成功", 'success');
  else toast(res.msg || "举报失败", 'error');
};
// 举报评论 type=3
const handleReportComment = async (commentId) => {
  activeMoreId.value = null;
  if (!confirm("确定举报这条评论？")) return;
  const res = await InteractionApi.addComplaint(token, commentId, 3);
  if (res.code === 1) toast("举报成功", 'success');
  else toast(res.msg || "举报失败", 'error');
};
// 删除评论
const handleDelComment = async (commentId) => {
  if (!confirm("确定删除这条评论？")) return;
  delCommentLoadingId.value = commentId;
  try {
    const res = await InteractionApi.deleteComment(token, commentId);
    if (res.code === 1) {
    toast("删除成功", 'success');
      await loadData();
    } else {
    toast(res.msg || "删除失败", 'error');
    }
  } catch (e) {
    // console.error(e);
  } finally {
    delCommentLoadingId.value = null;
  }
};

onMounted(async () => {
  window.scrollTo(0, 0);
  await loadData();
  await reportHistory();
  if (hasToken) await fetchCollectStatus();
});
</script>

<style scoped>
.entry-page {
  padding-top: 18px;
}

/* 面包屑 */
.crumbs {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-bottom: 20px;
  font-family: var(--mono);
  font-size: 10.5px;
  letter-spacing: 0.08em;
  color: var(--ink-ghost);
  border-bottom: 1px solid var(--rule);
  flex-wrap: wrap;
}
.crumbs__link {
  color: var(--ink-soft);
  border-bottom: 1px solid transparent;
}
.crumbs__link:hover {
  color: var(--accent);
  border-color: var(--accent);
}
.crumbs__sep {
  color: var(--ink-ghost);
}
.crumbs__here {
  color: var(--ink-faint);
}
.crumbs__no {
  color: var(--accent);
}

.state {
  padding: 60px 0;
  font-family: var(--serif);
  font-size: 1.1rem;
  color: var(--ink-faint);
}

.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 268px;
  gap: clamp(30px, 4.4vw, 64px);
  padding-top: clamp(26px, 3.6vw, 44px);
}

/* 标题区 */
.head__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--ink);
}
.head__no {
  color: var(--accent);
}
.head__title {
  margin: clamp(18px, 2.4vw, 26px) 0 14px;
  font-size: clamp(2rem, 4.4vw, 3.5rem);
  line-height: 1.06;
  letter-spacing: -0.022em;
}
.head__meta {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  font-family: var(--mono);
  font-size: 10.5px;
  letter-spacing: 0.06em;
  color: var(--ink-faint);
}
.head__dot {
  color: var(--ink-ghost);
}

/* 封面 */
.cover {
  margin: clamp(26px, 3.6vw, 44px) 0 0;
}
.cover__frame {
  border: 1px solid var(--rule);
  background: var(--paper-deep);
  padding: clamp(10px, 1.6vw, 18px);
}
.cover__frame img {
  width: 100%;
  max-height: 520px;
  object-fit: contain;
  cursor: zoom-in;
}
.cover__cap {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding-top: 8px;
  color: var(--ink-ghost);
}

/* 正文 */
.body {
  margin-top: clamp(32px, 4.4vw, 54px);
  padding-top: 16px;
  border-top: 1px solid var(--ink);
}
.body__label {
  color: var(--ink-ghost);
}
.blocks {
  margin-top: 20px;
}
.block {
  padding: 16px 0;
}
.block + .block {
  border-top: 1px solid var(--rule);
}
.block__img {
  margin: 4px 0;
}
.block__img img {
  width: 100%;
  max-height: 560px;
  object-fit: contain;
  background: var(--paper-deep);
  border: 1px solid var(--rule);
  cursor: zoom-in;
}
.block__img figcaption {
  padding-top: 8px;
  color: var(--ink-ghost);
}
.block__link {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 14px;
  border: 1px solid var(--rule-strong);
  color: var(--ink);
  transition: border-color 0.2s, color 0.2s, background 0.2s;
}
.block__link:hover {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-wash);
}
.block__link-tag {
  font-family: var(--mono);
  font-size: 9.5px;
  letter-spacing: 0.16em;
  color: var(--accent);
  border: 1px solid var(--accent);
  padding: 2px 6px;
  flex-shrink: 0;
}
.block__link-url {
  flex: 1;
  font-family: var(--mono);
  font-size: 12px;
  overflow-wrap: anywhere;
}
.block__link-arrow {
  font-family: var(--mono);
  font-size: 14px;
}

/* 评论 */
.replies {
  margin-top: clamp(44px, 6vw, 74px);
  padding-top: 18px;
  border-top: 1px solid var(--ink);
}
.replies__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
}
.replies__title {
  font-size: clamp(1.4rem, 2.2vw, 1.8rem);
}
.replies__form {
  margin-top: 18px;
  padding: 16px 18px 14px;
  background: var(--paper-raised);
  border: 1px solid var(--rule);
}
.replies__textarea {
  min-height: 92px;
  border-bottom: 1px solid var(--rule);
  font-family: var(--serif);
  font-size: 1rem;
}
.replies__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding-top: 12px;
  flex-wrap: wrap;
}

.letters {
  margin-top: 10px;
  border-top: 1px solid var(--rule);
}
.letter {
  padding: 18px 0;
  border-bottom: 1px solid var(--rule);
}
.letter__head {
  display: flex;
  align-items: center;
  gap: 12px;
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: 0.06em;
  color: var(--ink-ghost);
}
.letter__no {
  color: var(--accent);
}
.letter__name {
  font-family: var(--serif);
  font-size: 14px;
  letter-spacing: 0;
  color: var(--ink);
}
.letter__time {
  color: var(--ink-ghost);
}
.letter__spacer {
  flex: 1;
}
.letter__text {
  margin-top: 8px;
  font-family: var(--serif);
  font-size: 1rem;
  line-height: 1.9;
  color: var(--ink-soft);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

/* 置顶 / 楼中楼 */
.letter--pinned {
  background: var(--accent-wash);
  box-shadow: inset 3px 0 0 var(--accent);
  padding-inline: 12px;
}
.letter__pin {
  font-family: var(--mono);
  font-size: 9px;
  letter-spacing: 0.12em;
  color: var(--accent);
  border: 1px solid var(--accent);
  padding: 1px 5px;
}
.letter__replyto {
  font-family: var(--mono);
  font-size: 10px;
  color: var(--ink-faint);
}
.letter--sub {
  margin-left: 26px;
  padding: 12px 0 12px 14px;
  border-left: 2px solid var(--rule-strong);
  border-bottom: 0;
}
.letter--sub .letter__text {
  font-size: 0.95rem;
}

/* 回复输入框 */
.replybox {
  margin-top: 12px;
  padding: 10px 12px;
  background: var(--paper-deep);
  border: 1px solid var(--rule);
}
.replybox__textarea {
  min-height: 52px;
  font-family: var(--serif);
  font-size: 0.95rem;
  border-bottom: 1px solid var(--rule);
}
.replybox__foot {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 16px;
  padding-top: 10px;
}
.replybox__send {
  font-size: 10.5px;
  padding: 6px 12px;
}
.linkbtn--on {
  color: var(--accent);
}

.linkbtn {
  border: 0;
  background: none;
  padding: 0;
  cursor: pointer;
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: 0.08em;
  color: var(--ink-faint);
  border-bottom: 1px solid transparent;
  transition: color 0.2s, border-color 0.2s;
}
.linkbtn:hover {
  color: var(--accent);
  border-color: var(--accent);
}
.linkbtn:disabled {
  color: var(--ink-ghost);
  cursor: default;
}
.more-wrap {
  position: relative;
}
.more-menu {
  position: absolute;
  bottom: calc(100% + 6px);
  right: 0;
  z-index: 12;
  display: flex;
  flex-direction: column;
  min-width: 108px;
  background: var(--paper-raised);
  border: 1px solid var(--ink);
  box-shadow: 4px 4px 0 rgba(18, 17, 13, 0.12);
}
.more-menu__item {
  border: 0;
  background: none;
  padding: 8px 12px;
  text-align: left;
  cursor: pointer;
  font-family: var(--mono);
  font-size: 10.5px;
  letter-spacing: 0.06em;
  color: var(--ink-soft);
  white-space: nowrap;
}
.more-menu__item:hover {
  background: var(--paper-deep);
  color: var(--accent);
}

/* 右侧栏 */
.rail {
  position: sticky;
  top: calc(var(--nav-h) + 96px);
  align-self: start;
}
.rail__block {
  border-top: 1px solid var(--ink);
  padding-top: 14px;
}
.rail__title {
  color: var(--ink-ghost);
}
.rail__list {
  margin-top: 10px;
}
.rail__row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px solid var(--rule);
}
.rail__row dt {
  font-family: var(--mono);
  font-size: 9.5px;
  letter-spacing: 0.14em;
  color: var(--ink-ghost);
  text-transform: uppercase;
}
.rail__row dd {
  margin: 0;
  font-size: 13px;
  color: var(--ink-soft);
  text-align: right;
  overflow-wrap: anywhere;
}
.rail__mono {
  font-family: var(--mono);
  font-size: 11px !important;
  font-variant-numeric: tabular-nums;
}
.rail__mono--id {
  font-size: 9.5px !important;
  letter-spacing: 0.02em;
  color: var(--ink-faint) !important;
}
.rail__actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 20px;
}
.rail__btn {
  width: 100%;
  justify-content: space-between;
  padding-inline: 14px;
}
.rail__note {
  margin-top: 18px;
  font-size: 12px;
  line-height: 1.8;
  color: var(--ink-faint);
}
.rail__stamp {
  margin-top: 26px;
  padding: 12px 14px;
  border: 1px dashed var(--rule-strong);
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  transform: rotate(-1.5deg);
}
.rail__stamp-main {
  font-family: var(--serif);
  font-size: 15px;
  letter-spacing: 0.22em;
  color: var(--accent);
}
.rail__stamp-sub {
  font-family: var(--mono);
  font-size: 8.5px;
  letter-spacing: 0.14em;
  color: var(--ink-ghost);
}

/* 图片预览 */
.lightbox {
  position: fixed;
  inset: 0;
  z-index: 70;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: clamp(20px, 4vw, 48px);
  background: rgba(12, 11, 8, 0.92);
}
.lightbox__img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}
.lightbox__close {
  position: absolute;
  top: 22px;
  right: 24px;
  border: 1px solid rgba(242, 238, 227, 0.5);
  background: transparent;
  color: var(--paper);
  padding: 7px 12px;
  cursor: pointer;
  font-family: var(--mono);
  font-size: 10.5px;
  letter-spacing: 0.12em;
  transition: background 0.2s, color 0.2s;
}
.lightbox__close:hover {
  background: var(--paper);
  color: var(--ink);
}

@media (max-width: 1000px) {
  .layout {
    grid-template-columns: 1fr;
  }
  .rail {
    position: static;
    border-top: 1px solid var(--ink);
    padding-top: 18px;
    margin-top: 36px;
  }
  .rail__block {
    border-top: 0;
    padding-top: 0;
  }
  .rail__list {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0 24px;
  }
  .rail__actions {
    flex-direction: row;
  }
  .rail__stamp {
    display: none;
  }
}

@media (max-width: 640px) {
  .cover__frame {
    padding: 8px;
  }
  .head__title {
    font-size: 1.85rem;
  }
  .rail__actions {
    flex-direction: column;
  }
  .replies__foot {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
