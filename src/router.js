import { createRouter, createWebHistory } from 'vue-router'
import Instructions from './views/Instructions.vue'
import Settings from './views/Settings.vue'
import Rosca from './views/Rosca.vue'
import { useGameStore } from './stores/game'
import { isMobile } from './composables/useMobile'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'instructions', component: Instructions },
    { path: '/settings', name: 'settings', component: Settings },
    { path: '/rosca', name: 'rosca', component: Rosca },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to) => {
  if (to.name === 'instructions') return true
  if (isMobile()) return { name: 'instructions' }
  if (to.name === 'rosca') {
    const game = useGameStore()
    if (!game.game) return { name: 'settings' }
  }
  return true
})

export default router
