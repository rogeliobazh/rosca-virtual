import { createRouter, createWebHistory } from 'vue-router'
import Instructions from './views/Instructions.vue'
import Settings from './views/Settings.vue'
import Rosca from './views/Rosca.vue'
import Room from './views/Room.vue'
import Admin from './views/Admin.vue'
import { useGameStore } from './stores/game'
import { isMobile } from './composables/useMobile'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'instructions', component: Instructions },
    { path: '/settings', name: 'settings', component: Settings },
    { path: '/rosca', name: 'rosca', component: Rosca },
    { path: '/r/:code([A-Za-z0-9]{4,6})', name: 'room', component: Room },
    { path: '/admin', name: 'admin', component: Admin },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to) => {
  // Rooms are created and joined from any device; the solo (screen-share)
  // flow needs a big screen, so phones are sent back to settings.
  if (to.name === 'rosca') {
    if (isMobile()) return { name: 'settings' }
    const game = useGameStore()
    if (!game.game) return { name: 'settings' }
  }
  return true
})

export default router
