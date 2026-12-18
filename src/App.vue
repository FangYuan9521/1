<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import Footer from './components/Footer.vue';
import Navbar from './components/Navbar.vue';

const showTopBtn = ref(false)
const scrollHandle = () => {
  showTopBtn.value = window.scrollY > 320
}
const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  window.addEventListener('scroll', scrollHandle, { passive: true })
})
onUnmounted(() => {
  window.removeEventListener('scroll', scrollHandle)
})
</script>

<template>
  <Navbar />
  <router-view></router-view>
  <Footer />

  <button
    v-if="showTopBtn"
    class="back-top"
    type="button"
    aria-label="回到顶部"
    @click="scrollToTop"
  >
    <span class="back-top__arrow">↑</span>
    <span class="back-top__label">TOP</span>
  </button>
</template>

<style scoped>
.back-top {
  position: fixed;
  right: clamp(14px, 2vw, 28px);
  bottom: clamp(20px, 3vw, 32px);
  z-index: 45;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 11px;
  border: 1px solid var(--ink);
  background: var(--paper-raised);
  color: var(--ink);
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}
.back-top:hover {
  background: var(--ink);
  color: var(--paper);
}
.back-top__arrow {
  font-family: var(--mono);
  font-size: 13px;
  line-height: 1;
}
.back-top__label {
  font-family: var(--mono);
  font-size: 9px;
  letter-spacing: 0.14em;
}
@media (max-width: 720px) {
  .back-top {
    bottom: calc(72px + env(safe-area-inset-bottom));
    padding: 8px 9px;
  }
  .back-top__label {
    display: none;
  }
}
</style>
