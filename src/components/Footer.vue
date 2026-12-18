<template>
  <footer class="colophon">
    <div class="shell">
      <div class="colophon__main">
        <div class="colophon__brand">
          <p class="colophon__word">Res<span class="colophon__dot">·</span>Box</p>
          <p class="colophon__claim">把散落的开源资源，收进一只盒子。</p>
          <p class="eyebrow colophon__est">OPEN SOURCE ARCHIVE — EST. 2026</p>
        </div>

        <nav class="colophon__cols" aria-label="页脚导航">
          <div class="colophon__col">
            <p class="eyebrow">索引 / Index</p>
            <router-link to="/" class="colophon__link">首页</router-link>
            <router-link to="/category" class="colophon__link">资源目录</router-link>
            <router-link to="/search" class="colophon__link">全文检索</router-link>
          </div>
          <div class="colophon__col">
            <p class="eyebrow">读者 / Reader</p>
            <router-link to="/collection" class="colophon__link">我的收藏</router-link>
            <router-link to="/history" class="colophon__link">浏览足迹</router-link>
            <router-link to="/profile" class="colophon__link">读者证</router-link>
          </div>
          <div class="colophon__col">
            <p class="eyebrow">联系 / Contact</p>
            <a href="mailto:1696794368@qq.com" class="colophon__link">1696794368@qq.com</a>
            <span class="colophon__link colophon__link--muted">桂ICP备2025069474号-3</span>
            <router-link to="/login" class="colophon__link">登录 / 注册</router-link>
          </div>
        </nav>
      </div>

      <hr class="rule" />

      <div class="colophon__bottom">
        <span class="eyebrow">© 2026 RESBOX</span>
        <span class="eyebrow">以开放的方式收录，以克制的方式呈现</span>
        <span class="eyebrow colophon__set">SET IN SITKA · SIMSUN · CASCADIA</span>
      </div>
    </div>
  </footer>
</template>

<script setup></script>

<style scoped>
.colophon {
  margin-top: clamp(60px, 8vw, 110px);
  padding: clamp(38px, 5vw, 64px) 0 26px;
  border-top: 1px solid var(--ink);
  background: var(--paper-deep);
}
.colophon__main {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
  gap: clamp(28px, 5vw, 80px);
  padding-bottom: clamp(28px, 4vw, 48px);
}
.colophon__word {
  font-family: var(--serif);
  font-size: clamp(2.2rem, 4vw, 3.1rem);
  letter-spacing: -0.025em;
  line-height: 1;
}
.colophon__dot {
  color: var(--accent);
}
.colophon__claim {
  margin-top: 12px;
  font-family: var(--serif);
  font-size: 1.05rem;
  color: var(--ink-soft);
}
.colophon__est {
  margin-top: 18px;
  color: var(--ink-ghost);
}

.colophon__cols {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
}
.colophon__col {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.colophon__col .eyebrow {
  margin-bottom: 6px;
  color: var(--ink);
}
.colophon__link {
  width: fit-content;
  font-size: 13.5px;
  color: var(--ink-soft);
  border-bottom: 1px solid transparent;
  transition: color 0.2s, border-color 0.2s;
  overflow-wrap: anywhere;
}
.colophon__link:hover {
  color: var(--accent);
  border-color: var(--accent);
}
.colophon__link--muted {
  color: var(--ink-faint);
  font-size: 12px;
}

.colophon__bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding-top: 18px;
  flex-wrap: wrap;
}
.colophon__set {
  color: var(--ink-ghost);
}

@media (max-width: 880px) {
  .colophon__main {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 720px) {
  .colophon {
    padding-bottom: calc(56px + 22px + env(safe-area-inset-bottom));
    margin-bottom: 0;
  }
  .colophon__cols {
    grid-template-columns: 1fr 1fr;
    gap: 22px;
  }
  .colophon__col:last-child {
    grid-column: 1 / -1;
  }
  .colophon__bottom {
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
  }
}
</style>
