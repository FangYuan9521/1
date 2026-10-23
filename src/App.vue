<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import Footer from './components/Footer.vue';
import Navber from './components/Navber.vue';

const showTopBtn = ref(false)
const scrollHandle = () => {
  showTopBtn.value = window.scrollY > 300
}
const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  window.addEventListener('scroll', scrollHandle)
})
onUnmounted(() => {
  window.removeEventListener('scroll', scrollHandle)
})
</script>

<template>
  <Navber />
  <router-view></router-view>
  <Footer />

  <button
    v-if="showTopBtn"
    class="back-top-btn"
    @click="scrollToTop"
  >
    ↑
  </button>
</template>

<style scoped>
.back-top-btn {
  display: none;
  position: fixed;
  right: 20px;
  bottom: 100px;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: none;
  background: linear-gradient(135deg, #00adb5, #008a8f);
  color: #222831;
  font-weight: bold;
  font-size: 18px;
  box-shadow: 0 4px 14px rgba(0,173,181,0.35);
  z-index: 999;
  cursor: pointer;
  transition: all 0.25s ease;
}
.back-top-btn:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 20px rgba(0,173,181,0.45);
}

@media (max-width: 768px) {
  .back-top-btn {
    display: block;
  }
}
</style>
