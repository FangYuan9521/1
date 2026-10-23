<template>
  <div class="home-page">
    <!-- 顶部Hero横幅 -->
    <section class="hero-section">
      <div class="hero-bg-gradient"></div>
      <div class="hero-content">
        <h1 class="hero-title">
          <span class="text-gradient-primary">ResBox</span>
        </h1>
        <p class="hero-subtitle">汇聚免费开源资源 · 分类整理 · 自由探索</p>
        <p class="hero-desc">
          一个面向开发者、爱好者的开源资源分享平台。
          在这里浏览资源、收藏喜欢的内容、参与评论交流，共建开放共享的资源社区。
        </p>
        <div class="hero-action">
          <router-link to="/category" class="start-btn">
            开始探索
            <svg class="arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </router-link>
        </div>
      </div>
      <div class="hero-float-shape shape-1"></div>
      <div class="hero-float-shape shape-2"></div>
      <div class="hero-float-shape shape-3"></div>
    </section>

    <!-- 功能介绍区块 -->
    <section class="feature-section">
      <div class="container">
        <h2 class="section-title">平台能力</h2>
        <div class="feature-grid">
          <div class="feature-card">
            <div class="card-gradient"></div>
            <div class="icon-box">📦</div>
            <h3>开源资源汇集</h3>
            <p>海量免费开源资源统一收纳，结构化分类，方便快速检索查阅。</p>
          </div>
          <div class="feature-card">
            <div class="card-gradient"></div>
            <div class="icon-box">⭐</div>
            <h3>收藏与评论</h3>
            <p>收藏心仪资源，发布评论交流心得，和同好一起讨论。</p>
          </div>
          <div class="feature-card">
            <div class="card-gradient"></div>
            <div class="icon-box">🛡️</div>
            <h3>投诉反馈</h3>
            <p>遇到违规内容一键提交投诉，管理员及时审核处理，维护社区环境。</p>
          </div>
          <div class="feature-card">
            <div class="card-gradient"></div>
            <div class="icon-box">⚙️</div>
            <h3>后台管理</h3>
            <p>管理员上传资源、管理用户行为、跟进投诉工单，维护平台秩序。</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 角色说明 -->
    <section class="role-section">
      <div class="container">
        <h2 class="section-title">角色说明</h2>
        <div class="role-wrap">
          <div class="role-block user-role">
            <h3>普通用户</h3>
            <ul>
              <li>浏览全部公开资源</li>
              <li>对资源发表评论</li>
              <li>收藏资源、查看收藏列表</li>
              <li>提交违规内容投诉</li>
            </ul>
          </div>
          <div class="role-block admin-role">
            <h3>管理员</h3>
            <ul>
              <li>上传与编辑资源</li>
              <li>管理用户行为数据</li>
              <li>接收并处理用户投诉</li>
              <li>管控平台内容安全</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- 底部引导 -->
    <section class="cta-section">
      <div class="cta-inner">
        <h2>准备好开始探索开源资源了吗？</h2>
        <router-link to="/category" class="cta-button">前往资源分类</router-link>
      </div>
    </section>
  </div>
</template>

<script setup>
</script>

<style scoped>
.home-page {
  width: 100%;
  background-color: rgb(34, 40, 49);
  color: #fff;
  overflow-x: hidden;
}
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

/* Hero区域 */
.hero-section {
  position: relative;
  min-height: 80vh;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  padding: 60px 20px;
}
.hero-bg-gradient {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, rgba(0,173,181,0.18) 0%, rgba(34,40,49,0.95) 65%, rgb(34,40,49) 100%);
}
.hero-float-shape {
  position: absolute;
  border-radius: 50%;
  filter: blur(70px);
  opacity: 0.35;
}
.shape-1 {
  width: 320px;
  height: 320px;
  background: linear-gradient(45deg, #00adb5, #00c9d2);
  top: 10%;
  left: 8%;
}
.shape-2 {
  width: 260px;
  height: 260px;
  background: linear-gradient(45deg, #007c82, #00adb5);
  bottom: 15%;
  right: 12%;
}
.shape-3 {
  width: 200px;
  height: 200px;
  background: linear-gradient(45deg, #00adb5, #4fd1d9);
  top: 45%;
  right: 30%;
}
.hero-content {
  position: relative;
  z-index: 2;
  text-align: center;
}
.hero-title {
  font-size: clamp(3.5rem, 8vw, 6rem);
  margin: 0 0 16px;
  font-family: "Segoe UI", sans-serif;
  letter-spacing: 6px;
}
.text-gradient-primary {
  background: linear-gradient(90deg, #00adb5, #4fd1d9, #00adb5);
  background-size: 200% auto;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: shimmer 4s linear infinite;
}
@keyframes shimmer {
  0% { background-position: 0 center; }
  100% { background-position: 200% center; }
}
.hero-subtitle {
  font-size: clamp(1.3rem, 2.5vw, 1.8rem);
  color: #b9c2cc;
  margin: 0 0 24px;
  font-family: Georgia, serif;
}
.hero-desc {
  max-width: 720px;
  margin: 0 auto 40px;
  color: #89949f;
  font-size: 1.05rem;
  line-height: 1.8;
}
.start-btn {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 16px 36px;
  font-size: 1.15rem;
  font-weight: 600;
  border-radius: 999px;
  background: linear-gradient(135deg, #00adb5, #00c9d2);
  color: rgb(34, 40, 49);
  box-shadow: 0 8px 28px rgba(0,173,181,0.32);
  transition: all 0.3s ease;
}
.start-btn:hover {
  transform: translateY(-5px);
  box-shadow: 0 12px 36px rgba(0,173,181,0.45);
}
.arrow-icon {
  width: 20px;
  height: 20px;
  transition: transform 0.25s ease;
}
.start-btn:hover .arrow-icon {
  transform: translateX(6px);
}

/* 功能区块 */
.feature-section {
  padding: 80px 0;
}
.section-title {
  text-align: center;
  font-size: clamp(2rem,4vw,2.8rem);
  margin: 0 0 48px;
  background: linear-gradient(90deg, #00adb5, #4fd1d9);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  font-family: Georgia, serif;
}
.feature-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}
.feature-card {
  position: relative;
  overflow: hidden;
  padding: 32px 24px;
  border-radius: 16px;
  border: 1px solid rgba(0,173,181,0.15);
  background: rgba(42, 49, 59, 0.75);
  backdrop-filter: blur(8px);
  transition: transform 0.3s ease, border-color 0.3s;
}
.feature-card:hover {
  transform: translateY(-8px);
  border-color: rgba(0,173,181,0.4);
}
.card-gradient {
  position: absolute;
  inset: 0;
  background: linear-gradient(145deg, rgba(0,173,181,0.08), transparent 60%);
  pointer-events: none;
}
.icon-box {
  font-size: 2.4rem;
  margin-bottom: 16px;
}
.feature-card h3 {
  font-size: 1.3rem;
  margin: 0 0 12px;
  color: #fff;
}
.feature-card p {
  color: #89949f;
  line-height: 1.7;
  margin:0;
}

/* 角色区块 */
.role-section {
  padding: 80px 0;
  background: linear-gradient(180deg, rgb(34,40,49), rgba(0,173,181,0.07), rgb(34,40,49));
}
.role-wrap {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 30px;
  max-width: 900px;
  margin: 0 auto;
}
.role-block {
  padding: 32px;
  border-radius: 16px;
  border: 1px solid rgba(0,173,181,0.18);
  background-color: rgba(42, 49, 59, 0.8);
}
.role-block h3 {
  font-size: 1.6rem;
  margin-top:0;
  color: #00adb5;
}
.role-block ul {
  padding-left: 20px;
  margin:0;
}
.role-block li {
  padding: 8px 0;
  color: #b9c2cc;
}

/* CTA */
.cta-section {
  padding: 90px 20px;
  text-align: center;
}
.cta-inner h2 {
  font-size: clamp(1.8rem, 4vw, 2.4rem);
  margin: 0 0 32px;
  color: #ffffff;
}
.cta-button {
  padding: 14px 32px;
  border-radius: 999px;
  background: linear-gradient(135deg, #00adb5, #008a8f);
  color: rgb(34, 40, 49);
  font-weight: 600;
  font-size: 1.1rem;
  box-shadow: 0 6px 20px rgba(0,173,181,0.28);
  transition: all 0.3s;
}
.cta-button:hover {
  transform: scale(1.04);
  box-shadow: 0 10px 30px rgba(0,173,181,0.4);
}

@media(max-width:992px) {
  .feature-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media(max-width:640px) {
  .feature-grid, .role-wrap {
    grid-template-columns: 1fr;
  }
}
</style>
