import { createRouter, createWebHistory } from 'vue-router'
import Instructions from './views/Instructions.vue'
import Settings from './views/Settings.vue'
import Rosca from './views/Rosca.vue'
import Room from './views/Room.vue'
import { useGameStore } from './stores/game'
import { isMobile } from './composables/useMobile'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'instructions', component: Instructions },
    { path: '/settings', name: 'settings', component: Settings },
    { path: '/rosca', name: 'rosca', component: Rosca },
    { path: '/r/:code([A-Za-z0-9]{4,6})', name: 'room', component: Room },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to) => {
  // Guests join rooms from any device; the solo (screen-share) flow is desktop only.
  if (to.name === 'instructions' || to.name === 'room') return true
  if (isMobile()) return { name: 'instructions' }
  if (to.name === 'rosca') {
    const game = useGameStore()
    if (!game.game) return { name: 'settings' }
  }
  return true
})

export default router
