import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './routers/index.js'
import './styles/site.css'

// 1. 创建app实例
const app = createApp(App)
// 2. 先挂载pinia！必须在useStore之前
app.use(createPinia())
// 3. 挂载router
app.use(router)
// 4. 最后挂载页面
app.mount('#app')
