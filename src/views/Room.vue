<template>
  <div class="max-w-7xl mx-auto px-4">
    <!-- Not found / loading -->
    <div v-if="phase === 'missing'" class="step-container bg-white shadow-md max-w-xl mx-auto p-9 text-center">
      <h1 class="text-2xl font-bold mb-4">Sala no encontrada</h1>
      <p class="mb-6">El código <b>{{ code }}</b> no existe o la sala ya expiró. Las salas duran 24 horas.</p>
      <router-link to="/" class="btn-primary">Ir al inicio</router-link>
    </div>
    <div v-else-if="phase === 'loading' || !room" class="text-center py-10">Buscando la sala {{ code }}…</div>

    <template v-else>
      <!-- Room header -->
      <div class="bg-white shadow-md rounded-lg px-6 py-4 mb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p class="text-sm text-gray-500">Sala</p>
          <p class="text-3xl font-bold tracking-widest text-orange-custom">{{ code }}</p>
          <p class="text-sm mt-1">
            <span class="status-dot" :class="live.state.status"></span>
            {{ statusLabel }} · {{ room.size }} piezas · {{ room.babies }} {{ room.babies === 1 ? 'bebé' : 'bebés' }}
            <span v-if="room.status !== 'lobby'"> · quedan {{ piecesLeft }}</span>
          </p>
        </div>
        <div class="flex flex-wrap gap-2 items-center">
          <button type="button" class="btn-secondary text-sm" @click="copyLink">{{ copied ? '¡Copiado!' : 'Copiar link' }}</button>
          <button v-if="isHost" type="button" class="btn-secondary text-sm" @click="showQr = !showQr">{{ showQr ? 'Ocultar QR' : 'Mostrar QR' }}</button>
          <button type="button" class="btn-secondary text-sm" @click="changeName">Cambiar nombre</button>
        </div>
      </div>

      <div v-if="showQr && qr" class="bg-white shadow-md rounded-lg p-6 mb-4 flex flex-col md:flex-row items-center gap-6">
        <img :src="qr" alt="QR de la sala" class="w-56 h-56">
        <div>
          <p class="text-xl font-bold mb-2">Invita a tu gente</p>
          <p class="mb-2">Que escaneen el QR o abran este link en su celular o computadora:</p>
          <p class="font-mono text-orange-custom break-all">{{ link }}</p>
          <p class="text-sm mt-3">Cada quien escribe su nombre y espera su turno para partir. Todos ven lo que sale.</p>
        </div>
      </div>

      <!-- ===== Lobby ===== -->
      <div v-if="room.status === 'lobby'" class="step-container bg-white shadow-md max-w-2xl mx-auto p-6 md:p-9 mb-10">
        <h2 class="text-2xl font-bold mb-1 text-center">Sala de espera</h2>
        <p class="text-center mb-6">
          <template v-if="isHost">Cuando estén todos, elige el orden y empieza.</template>
          <template v-else>Esperando a que <b>{{ hostName }}</b> empiece la rosca…</template>
        </p>

        <p class="font-bold mb-2">Orden para partir ({{ room.players.length }})</p>
        <ol class="mb-6">
          <li v-for="(p, i) in room.players" :key="p.id" class="flex items-center gap-2 py-1 border-b border-gray-100">
            <span class="w-6 text-right text-gray-400">{{ i + 1 }}.</span>
            <span class="status-dot" :class="p.online ? 'open' : 'closed'"></span>
            <span :class="{ 'font-bold': p.id === you.id }">{{ p.name }}</span>
            <span v-if="p.isHost" class="text-xs text-gray-500">(anfitrión)</span>
            <span v-if="p.id === you.id" class="text-xs text-orange-custom">(tú)</span>
          </li>
        </ol>

        <template v-if="isHost">
          <div class="mb-6">
            <p class="font-bold mb-2">¿Cómo se parte?</p>
            <label class="flex items-start gap-3 mb-3 cursor-pointer">
              <input type="radio" value="turns" :checked="room.mode === 'turns'" class="mode-radio" @change="live.setMode('turns')">
              <span><b>Por turnos</b> · uno a la vez siguiendo el orden, y se le da la vuelta hasta que se acabe la rosca.</span>
            </label>
            <label class="flex items-start gap-3 cursor-pointer">
              <input type="radio" value="free" :checked="room.mode === 'free'" class="mode-radio" @change="live.setMode('free')">
              <span><b>Todos a la vez</b> · cada quien parte cuando quiera. Caos garantizado.</span>
            </label>
          </div>
          <div class="flex flex-col sm:flex-row gap-3 justify-center">
            <button type="button" class="btn-secondary" @click="live.shuffle()">Revolver orden</button>
            <button type="button" class="btn-primary" :disabled="!room.players.length" @click="live.start()">¡Empezar a partir!</button>
          </div>
        </template>
        <p v-else class="text-center text-sm text-gray-500">
          Se parte {{ room.mode === 'turns' ? 'por turnos, en este orden' : 'todos a la vez' }}.
        </p>
      </div>

      <!-- ===== Playing ===== -->
      <template v-else-if="room.status === 'playing'">
        <div v-if="room.mode === 'turns'" class="turn-banner" :class="{ mine: isMyTurn }">
          <template v-if="isMyTurn">¡Te toca a ti! Elige una pieza.</template>
          <template v-else>Le toca a <b>{{ currentPlayer?.name || '…' }}</b><span v-if="currentPlayer && !currentPlayer.online"> (desconectado)</span></template>
        </div>

        <div class="flex flex-wrap gap-2 mb-4 justify-center">
          <span
            v-for="p in room.players"
            :key="p.id"
            class="player-chip"
            :class="{ offline: !p.online, me: p.id === you.id, turn: p.id === room.currentPlayerId }"
          >
            <span class="status-dot" :class="p.online ? 'open' : 'closed'"></span>
            {{ p.name }}<span v-if="p.isHost" class="text-xs ml-1">(anfitrión)</span>
          </span>
        </div>

        <RoscaBoard :layout="layout" :crumbs="crumbs" :compact="compact" :disabled="!canCut" @cut="cut" />

        <div v-if="isHost" class="flex flex-wrap gap-3 justify-center mb-6">
          <button v-if="room.mode === 'turns'" type="button" class="btn-secondary text-sm" @click="live.skip()">Saltar turno</button>
          <button type="button" class="btn-secondary text-sm" @click="endRoom">Terminar rosca</button>
        </div>

        <div v-if="room.used.length" class="max-w-2xl mx-auto mb-10 text-sm">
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

      <!-- ===== Finished ===== -->
      <div v-else class="step-container bg-white shadow-md max-w-2xl mx-auto p-6 md:p-9 text-center mb-10">
        <h2 class="text-2xl font-bold mb-4">¡Se acabó la rosca!</h2>
        <p v-if="!babiesFound.length" class="mb-4">Nadie encontró un bebé. ¡Qué suerte tienen todos!</p>
        <ul v-else class="text-left mb-4 max-w-md mx-auto">
          <li v-for="u in babiesFound" :key="u.piece" class="mb-2">
            <b>{{ u.name }}</b> encontró un bebé en la pieza {{ u.piece + 1 }}:
            <span :class="u.result.type === 'premio' ? 'text-green-600' : 'text-orange-custom'">{{ u.result.text }}</span>
          </li>
        </ul>
        <div v-if="room.reveal.length" class="mb-6 text-left max-w-md mx-auto">
          <p class="font-bold mb-1">Bebés que nadie encontró</p>
          <ul>
            <li v-for="r in room.reveal" :key="r.piece">Pieza {{ r.piece + 1 }}: <span class="text-gray-500">{{ r.text }}</span></li>
          </ul>
        </div>
        <p class="mb-6">Gracias por compartir la rosca. ¡Hasta el próximo año!</p>
        <router-link to="/" class="btn-primary">Volver al inicio</router-link>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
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
const you = computed(() => live.value?.state.you || {})
const isHost = computed(() => Boolean(you.value.isHost))
const hostName = computed(() => room.value?.players.find((p) => p.isHost)?.name || 'el anfitrión')
const layout = computed(() => SIZES[room.value?.size])
const crumbs = computed(() => Object.fromEntries((room.value?.used || []).map((u) => [u.piece, u.crumb])))
const piecesLeft = computed(() => (room.value ? room.value.size - room.value.used.length : 0))
const recentCuts = computed(() => room.value.used.slice(-5).reverse())
const babiesFound = computed(() => room.value.used.filter((u) => u.result))
const currentPlayer = computed(() => room.value?.players.find((p) => p.id === room.value.currentPlayerId))
const isMyTurn = computed(() => room.value?.mode === 'turns' && room.value.currentPlayerId === you.value.id)
const canCut = computed(() => live.value?.state.status === 'open' && (room.value?.mode === 'free' || isMyTurn.value))
const statusLabel = computed(() => ({ connecting: 'Conectando', open: 'En vivo', reconnecting: 'Reconectando…' })[live.value?.state.status] || '')

// A little nudge on phones when the turn comes around.
watch(isMyTurn, (mine) => {
  if (mine && room.value?.status === 'playing') navigator.vibrate?.([120, 60, 120])
})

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

async function endRoom() {
  const { isConfirmed } = await Swal.fire({
    title: '¿Terminar la rosca?',
    text: `Quedan ${piecesLeft.value} piezas sin partir. Se revelará dónde estaban los bebés.`,
    showCancelButton: true,
    confirmButtonText: 'Sí, terminar',
    cancelButtonText: 'Seguir jugando',
  })
  if (isConfirmed) live.value?.end()
}

async function changeName() {
  const name = await askName(you.value.name)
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
