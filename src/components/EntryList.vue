<template>
  <div class="entries" :class="{ 'entries--compact': compact }">
    <p v-if="loading" class="entries__state">正在调取档案…</p>

    <template v-else-if="entries.length">
      <router-link
        v-for="(res, i) in entries"
        :key="res.id"
        :to="`/detail/${res.id}`"
        class="entry"
        @click="emit('open', res)"
      >
        <span class="entry__no">{{ pad(startIndex + i + 1) }}</span>

        <span class="entry__thumb">
          <img
            v-if="res.avatar"
            :src="res.avatar"
            :alt="(res.title || '资源条目') + ' 缩略图'"
            loading="lazy"
            decoding="async"
          />
          <span v-else class="entry__initial">{{ (res.title || '·').slice(0, 1) }}</span>
        </span>

        <span class="entry__body">
          <span class="entry__title">{{ res.title || '未命名条目' }}</span>
          <span class="entry__meta">
            <span class="entry__cat">{{ res.categoryName || '未分类' }}</span>
            <span class="entry__sep">/</span>
            <span>{{ formatTime(res.createAt) }}</span>
            <template v-if="showStatus && res.status === 0">
              <span class="entry__sep">/</span>
              <span class="entry__off">已下架</span>
            </template>
          </span>
        </span>

        <span class="entry__stats">
          <span class="entry__stat">
            <span class="entry__stat-k">浏览</span>
            <span class="entry__stat-v">{{ res.pageView ?? 0 }}</span>
          </span>
          <span class="entry__stat">
            <span class="entry__stat-k">收藏</span>
            <span class="entry__stat-v">{{ res.star ?? 0 }}</span>
          </span>
        </span>

        <span class="entry__arrow">→</span>
      </router-link>
    </template>

    <slot v-else name="empty">
      <p class="entries__state">这里还没有条目。</p>
    </slot>
  </div>
</template>

<script setup>
import { formatDateTime as formatTime } from '@/utils/format'

const props = defineProps({
  entries: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  compact: { type: Boolean, default: false },
  startIndex: { type: Number, default: 0 },
  showStatus: { type: Boolean, default: false }
})

const emit = defineEmits(['open'])

const pad = (n) => String(n).padStart(2, '0')
</script>

<style scoped>
.entries {
  border-top: 1px solid var(--ink);
}

.entries__state {
  padding: clamp(30px, 4vw, 52px) 0;
  font-family: var(--serif);
  font-size: 1.05rem;
  color: var(--ink-faint);
  border-bottom: 1px solid var(--rule);
}

.entry {
  display: grid;
  grid-template-columns: 46px 92px minmax(0, 1fr) auto 30px;
  align-items: center;
  gap: clamp(14px, 2vw, 26px);
  padding: 16px 6px 16px 4px;
  border-bottom: 1px solid var(--rule);
  color: var(--ink);
  transition: background 0.25s, color 0.25s;
}
.entry:hover {
  background: var(--paper-raised);
}

.entry__no {
  font-family: var(--mono);
  font-size: 10.5px;
  letter-spacing: 0.08em;
  color: var(--ink-ghost);
  font-variant-numeric: tabular-nums;
}
.entry:hover .entry__no {
  color: var(--accent);
}

.entry__thumb {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 92px;
  height: 62px;
  overflow: hidden;
  background: var(--paper-deep);
  border: 1px solid var(--rule);
  flex-shrink: 0;
}
.entry__thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: saturate(0.95);
  transition: filter 0.25s, transform 0.4s;
}
.entry:hover .entry__thumb img {
  filter: saturate(1.05);
  transform: scale(1.03);
}
.entry__initial {
  font-family: var(--serif);
  font-size: 24px;
  color: var(--ink-ghost);
}

.entry__body {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.entry__title {
  font-family: var(--serif);
  font-size: clamp(1.05rem, 1.5vw, 1.3rem);
  line-height: 1.3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: color 0.2s;
}
.entry:hover .entry__title {
  color: var(--accent);
}
.entry__meta {
  display: flex;
  align-items: center;
  gap: 7px;
  font-family: var(--mono);
  font-size: 10.5px;
  letter-spacing: 0.05em;
  color: var(--ink-faint);
}
.entry__cat {
  color: var(--ink-soft);
  border-bottom: 1px solid var(--rule-strong);
}
.entry__sep {
  color: var(--ink-ghost);
}
.entry__off {
  color: var(--accent);
}

.entry__stats {
  display: flex;
  gap: 18px;
  font-family: var(--mono);
  font-size: 10.5px;
}
.entry__stat {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 42px;
}
.entry__stat-k {
  color: var(--ink-ghost);
  letter-spacing: 0.1em;
}
.entry__stat-v {
  color: var(--ink-soft);
  font-variant-numeric: tabular-nums;
  font-size: 12px;
}

.entry__arrow {
  font-family: var(--mono);
  font-size: 15px;
  color: var(--ink-ghost);
  text-align: right;
  transition: color 0.2s, transform 0.25s;
}
.entry:hover .entry__arrow {
  color: var(--accent);
  transform: translateX(4px);
}

/* 紧凑版：首页「最新收录」 */
.entries--compact .entry {
  grid-template-columns: 36px 64px minmax(0, 1fr) auto;
  gap: 16px;
  padding: 12px 4px;
}
.entries--compact .entry__thumb {
  width: 64px;
  height: 44px;
}
.entries--compact .entry__title {
  font-size: 1.02rem;
}
.entries--compact .entry__stats {
  display: none;
}

@media (max-width: 900px) {
  .entry {
    grid-template-columns: 30px 72px minmax(0, 1fr) 24px;
    gap: 12px;
  }
  .entry__stats {
    display: none;
  }
  .entry__thumb {
    width: 72px;
    height: 52px;
  }
}

@media (max-width: 560px) {
  .entry {
    grid-template-columns: 26px minmax(0, 1fr) 18px;
    gap: 10px;
    padding: 13px 2px;
  }
  .entry__thumb {
    display: none;
  }
  .entry__title {
    white-space: normal;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .entries--compact .entry {
    grid-template-columns: 26px minmax(0, 1fr) 18px;
  }
  .entries--compact .entry__thumb {
    display: none;
  }
}
</style>
