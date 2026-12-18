// stores/pageState.js
import { defineStore } from "pinia";

export const usePageStateStore = defineStore("pageState", {
  state: () => ({
    /**
     * key：路由path
     * value：{ page: 页码, size: 页大小 }
     */
    pageMap: new Map(),
  }),
  actions: {
    setPage(path, page, size = 10) {
      this.pageMap.set(path, { page, size });
    },
    getPage(path) {
      return this.pageMap.get(path) ?? { page: 1, size: 10 };
    },
    removePage(path) {
      this.pageMap.delete(path);
    },
    clearAll() {
      this.pageMap.clear();
    },
  },
});
