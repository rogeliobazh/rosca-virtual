<template>
  <div class="max-w-7xl mx-auto px-4">
    <!-- Not found / loading -->
    <div v-if="phase === 'missing'" class="step-container bg-white shadow-md max-w-xl mx-auto p-9 text-center">
      <h1 class="text-2xl font-bold mb-4">Sala no encontrada</h1>
      <p class="mb-6">El código <b>{{ code }}</b> no existe o la sala ya expiró. Las salas duran 24 horas.</p>
      <router-link to="/" class="btn-primary">Ir al inicio</router-link>
    </div>
    <div v-else-if="phase === 'loading'" class="text-center py-10">Buscando la sala {{ code }}…</div>

    <template v-else-if="room">
      <!-- Room header -->
      <div class="bg-white shadow-md rounded-lg px-6 py-4 mb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p class="text-sm text-gray-500">Sala</p>
          <p class="text-3xl font-bold tracking-widest text-orange-custom">{{ code }}</p>
          <p class="text-sm mt-1">
            <span class="status-dot" :class="live.state.status"></span>
            {{ statusLabel }} · {{ room.size }} piezas · {{ room.babies }} {{ room.babies === 1 ? 'bebé' : 'bebés' }} · quedan {{ piecesLeft }}
          </p>
        </div>
        <div class="flex flex-col sm:flex-row gap-2 items-start sm:items-center">
          <button type="button" class="btn-secondary text-sm" @click="copyLink">{{ copied ? '¡Copiado!' : 'Copiar link' }}</button>
          <button type="button" class="btn-secondary text-sm" @click="changeName">Cambiar nombre</button>
          <button v-if="you?.isHost" type="button" class="btn-secondary text-sm" @click="showQr = !showQr">{{ showQr ? 'Ocultar QR' : 'Mostrar QR' }}</button>
        </div>
      </div>

      <div v-if="showQr && qr" class="bg-white shadow-md rounded-lg p-6 mb-4 flex flex-col md:flex-row items-center gap-6">
        <img :src="qr" alt="QR de la sala" class="w-56 h-56">
        <div>
          <p class="text-xl font-bold mb-2">Invita a tu gente</p>
          <p class="mb-2">Que escaneen el QR o abran este link en su celular o computadora:</p>
          <p class="font-mono text-orange-custom break-all">{{ link }}</p>
          <p class="text-sm mt-3">Cada quien escribe su nombre y elige qué pieza partir. Todos ven lo que sale.</p>
        </div>
      </div>

      <!-- Players -->
      <div class="flex flex-wrap gap-2 mb-4 justify-center">
        <span v-for="p in room.players" :key="p.id" class="player-chip" :class="{ offline: !p.online, me: p.id === you?.id }">
          <span class="status-dot" :class="p.online ? 'open' : 'closed'"></span>
          {{ p.name }}<span v-if="p.isHost" class="text-xs ml-1">(anfitrión)</span>
        </span>
      </div>

      <!-- Board -->
      <RoscaBoard
        v-if="!room.finished"
        :layout="layout"
        :crumbs="crumbs"
        :compact="compact"
        :disabled="live.state.status !== 'open'"
        @cut="cut"
      />

      <!-- Finished -->
      <div v-else class="step-container bg-white shadow-md max-w-2xl mx-auto p-9 text-center mb-10">
        <h2 class="text-2xl font-bold mb-4">¡Se acabó la rosca!</h2>
        <ul class="text-left mb-6 max-w-md mx-auto">
          <li v-for="u in babiesFound" :key="u.piece" class="mb-2">
            <b>{{ u.name }}</b> encontró un bebé en la pieza {{ u.piece + 1 }}:
            <span :class="u.result.type === 'premio' ? 'text-green-600' : 'text-orange-custom'">{{ u.result.text }}</span>
          </li>
        </ul>
        <p class="mb-6">Gracias por compartir la rosca. ¡Hasta el próximo año!</p>
        <router-link to="/" class="btn-primary">Volver al inicio</router-link>
      </div>

      <!-- History -->
      <div v-if="room.used.length && !room.finished" class="max-w-2xl mx-auto mb-10 text-sm">
        <p class="font-bold mb-2">Últimos cortes</p>
        <ul>
          <li v-for="u in recentCuts" :key="u.piece">
            <b>{{ u.name }}</b> partió la pieza {{ u.piece + 1 }}
            <span v-if="u.result">· {{ u.result.type === 'premio' ? '🎁' : '🫓' }} {{ u.result.text }}</span>
            <span v-else>· sin bebé</span>
          </li>
        </ul>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import Swal from 'sweetalert2'
import QRCode from 'qrcode'
import RoscaBoard from '../components/RoscaBoard.vue'
import { SIZES } from '../data/sizes'
import { connectRoom, fetchRoom, getHostToken, getPlayer, roomUrl, savePlayer } from '../api/room'
import { showCutResult } from '../composables/useCutResult'

const route = useRoute()
const code = String(route.params.code || '').toUpperCase()
const link = roomUrl(code)

const phase = ref('loading') // loading | missing | playing
const live = ref(null)
const copied = ref(false)
const showQr = ref(false)
const qr = ref('')
const compact = ref(window.innerWidth < 900)

const room = computed(() => live.value?.state.room)
const you = computed(() => live.value?.state.you)
const layout = computed(() => SIZES[room.value?.size])
const crumbs = computed(() => Object.fromEntries((room.value?.used || []).map((u) => [u.piece, u.crumb])))
const piecesLeft = computed(() => (room.value ? room.value.size - room.value.used.length : 0))
const recentCuts = computed(() => room.value.used.slice(-5).reverse())
const babiesFound = computed(() => room.value.used.filter((u) => u.result))
const statusLabel = computed(() => ({ connecting: 'Conectando', open: 'En vivo', reconnecting: 'Reconectando…' })[live.value?.state.status] || '')

async function askName(current) {
  const { value } = await Swal.fire({
    title: '¿Cómo te llamas?',
    input: 'text',
    inputValue: current || '',
    inputAttributes: { maxlength: 20, autocapitalize: 'words' },
    confirmButtonText: 'Entrar a la sala',
    allowOutsideClick: false,
    allowEscapeKey: false,
    showCancelButton: Boolean(current),
    cancelButtonText: 'Cancelar',
    inputValidator: (v) => (!v.trim() ? 'Escribe tu nombre' : undefined),
  })
  return value === undefined ? current : value.trim()
}

const onResize = () => (compact.value = window.innerWidth < 900)

onMounted(async () => {
  window.addEventListener('resize', onResize)
  const info = await fetchRoom(code).catch(() => null)
  if (!info) {
    phase.value = 'missing'
    return
  }
  const player = getPlayer()
  const hostToken = getHostToken(code)
  // A saved name skips the prompt so a reload mid-game rejoins at once.
  const name = player.name || (await askName(''))
  const playerId = player.id || crypto.randomUUID()
  savePlayer({ id: playerId, name })

  live.value = connectRoom(code, { name, playerId, hostToken })
  live.value.on('cut', (cut) => showCutResult({ baby: cut.result, babyType: room.value.babyType, by: cut.name, piece: cut.piece }))
  live.value.on('error', (message) => Swal.fire({ icon: 'warning', title: message, timer: 2500, showConfirmButton: false }))
  phase.value = 'playing'

  if (hostToken) {
    showQr.value = true
    qr.value = await QRCode.toDataURL(link, { width: 448, margin: 1, color: { dark: '#504141' } })
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  live.value?.close()
})

function cut(piece) {
  live.value?.cut(piece)
}

async function changeName() {
  const name = await askName(you.value?.name)
  savePlayer({ ...getPlayer(), name })
  window.location.reload()
}

async function copyLink() {
  try {
    await navigator.clipboard.writeText(link)
    copied.value = true
    setTimeout(() => (copied.value = false), 2000)
  } catch {
    Swal.fire({ title: 'Copia este link', text: link })
  }
}
</script>
