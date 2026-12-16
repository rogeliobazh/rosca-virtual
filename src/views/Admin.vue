<template>
  <div class="step-container bg-white shadow-md max-w-3xl mx-auto p-6 md:p-9">
    <h1 class="text-2xl font-bold mb-1">Uso de Rosca Virtual</h1>
    <p class="text-sm text-gray-500 mb-6">Solo conteos. No se guardan nombres, códigos ni direcciones.</p>

    <form v-if="!stats" class="flex flex-col sm:flex-row gap-2 max-w-md" @submit.prevent="load">
      <input v-model="password" type="password" placeholder="Contraseña" autocomplete="current-password" class="border border-gray-300 rounded-lg px-3 py-2 flex-1 bg-white">
      <button type="submit" class="btn-primary" :disabled="loading || !password">{{ loading ? 'Entrando…' : 'Entrar' }}</button>
    </form>
    <p v-if="error" class="text-sm text-red-600 mt-3">{{ error }}</p>

    <template v-if="stats">
      <div class="grid grid-cols-2 md:grid-cols-5 gap-3 mb-8">
        <div v-for="c in cards" :key="c.key" class="stat-card">
          <p class="text-3xl font-bold text-orange-custom">{{ stats.totals[c.key] }}</p>
          <p class="text-xs text-gray-500">{{ c.label }}</p>
        </div>
      </div>

      <p v-if="!stats.days.length" class="text-gray-500">Todavía no hay actividad.</p>
      <table v-else class="w-full text-sm">
        <thead>
          <tr class="text-left text-gray-500 border-b border-gray-200">
            <th class="py-2">Día</th>
            <th v-for="c in cards" :key="c.key" class="py-2 text-right">{{ c.short }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="d in stats.days" :key="d.day" class="border-b border-gray-100" :class="{ 'font-bold': d.day === stats.today }">
            <td class="py-2">{{ d.day }}</td>
            <td v-for="c in cards" :key="c.key" class="py-2 text-right">{{ d[c.key] }}</td>
          </tr>
        </tbody>
      </table>

      <div class="flex gap-3 mt-6">
        <button type="button" class="btn-secondary text-sm" @click="load">Actualizar</button>
        <button type="button" class="btn-secondary text-sm" @click="logout">Salir</button>
      </div>
    </template>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'

const KEY = 'rosca:admin'
const cards = [
  { key: 'rooms', label: 'Salas creadas', short: 'Salas' },
  { key: 'players', label: 'Jugadores que entraron', short: 'Jugadores' },
  { key: 'cuts', label: 'Piezas partidas', short: 'Piezas' },
  { key: 'finished', label: 'Roscas terminadas', short: 'Terminadas' },
  { key: 'solo', label: 'Partidas en mi pantalla', short: 'Solo' },
]

const password = ref(sessionStorage.getItem(KEY) || '')
const stats = ref(null)
const error = ref('')
const loading = ref(false)

async function load() {
  loading.value = true
  error.value = ''
  try {
    const res = await fetch('/api/stats', { headers: { Authorization: `Bearer ${password.value}` } })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(data.error || `Error ${res.status}`)
    stats.value = data
    sessionStorage.setItem(KEY, password.value)
  } catch (e) {
    stats.value = null
    error.value = e.message
    sessionStorage.removeItem(KEY)
  } finally {
    loading.value = false
  }
}

function logout() {
  sessionStorage.removeItem(KEY)
  password.value = ''
  stats.value = null
}

onMounted(() => {
  if (password.value) load()
})
</script>
