<template>
  <div class="step-container bg-white shadow-md max-w-5xl mx-auto">
    <div class="py-8 px-5 md:px-9">
      <p class="text-xl font-bold leading-relaxed mb-1">¿Con cuántas personas compartirás tu rosca?</p>
      <p v-if="mobile" class="text-sm text-gray-500 mb-2">Toca una rosca para elegirla.</p>
      <SizePicker :model-value="game.size" selectable @update:model-value="game.setSize" />

      <transition name="fade">
        <div v-if="game.size" class="mb-6">
          <p class="text-xl font-bold leading-relaxed mb-1">¿Qué modelo de bebé te gustaría encontrar?</p>
          <div class="flex flex-col md:flex-row justify-start gap-4 my-4">
            <div v-for="baby in BABY_TYPES" :key="baby.value">
              <input type="radio" :id="'baby-' + baby.value" name="babyType" :value="baby.value" v-model="game.babyType" class="hide-radio">
              <label :for="'baby-' + baby.value" class="block border border-gray-200 relative cursor-pointer w-full md:w-[300px]" style="height: 200px;">
                <img :src="'/assets/img/' + baby.image" style="max-height: 200px" :alt="baby.label" class="mx-auto">
                <div class="absolute text-helper bg-white text-orange-custom top-0 right-0 rounded-bl-lg px-2 font-bold text-sm text-center">{{ baby.label }}</div>
              </label>
            </div>
          </div>
        </div>
      </transition>

      <transition name="fade">
        <div v-if="game.babyType" class="custom-number-input my-4 mb-6">
          <p class="text-xl font-bold leading-relaxed mb-1">¿Cuántos bebés quieres esconder en tu rosca?</p>
          <div class="flex flex-col md:flex-row justify-start items-start md:items-center gap-3" style="max-width: 700px">
            <div class="flex flex-row h-10 w-full rounded-lg mt-1" style="max-width: 300px">
              <button type="button" class="bg-orange-custom text-white hover:bg-gray-400 h-full w-20 rounded-l cursor-pointer" @click="game.decrement()" aria-label="Menos bebés">
                <span class="m-auto text-2xl font-thin text-white">−</span>
              </button>
              <input type="number" class="border border-gray-300 text-center w-full bg-white text-base text-gray-700" :value="game.babies" readonly>
              <button type="button" class="bg-orange-custom text-white hover:bg-gray-400 h-full w-20 rounded-r cursor-pointer" @click="game.increment()" aria-label="Más bebés">
                <span class="m-auto text-2xl font-thin text-white">+</span>
              </button>
            </div>
            <p class="text-sm leading-6">
              * Tienes <span class="text-orange-custom text-base leading-6 font-bold">{{ game.babiesLeft }}</span> bebés disponibles
            </p>
          </div>
        </div>
      </transition>

      <transition name="fade">
        <div v-show="game.babies > 0">
          <input type="checkbox" v-model="game.edit" id="edit" style="height: 1rem; width: 1rem;">
          <label for="edit" class="text-xl font-bold leading-relaxed mb-1 ml-2">Personalizar premios y castigos</label>
          <p class="text-base leading-relaxed mb-6" style="max-width: 800px">Por el momento solo cuentas con el castigo "{{ DEFAULT_CASTIGO }}", pero puedes cambiarlo por el premio o castigo que desees.</p>
          <transition name="fade">
            <div v-if="game.edit" style="max-width: 600px" class="mx-auto">
              <div v-for="(baby, index) in game.customBabies" :key="index" class="mb-3 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 pt-2 pb-4">
                <input type="text" v-model="baby.text" maxlength="120" class="border border-gray-600 px-2 py-1 text-left bg-white text-sm text-gray-700 w-full max-w-md rounded">
                <div class="whitespace-nowrap">
                  <input type="radio" :name="'type-' + index" value="castigo" v-model="baby.type" :id="'castigo-' + index" class="hide-radio" @change="game.setBabyDefault(index, 'castigo')">
                  <label :for="'castigo-' + index" class="text-sm text-gray-700 border border-gray-200 label-button rounded p-1 cursor-pointer">Castigo</label>
                  <input type="radio" :name="'type-' + index" value="premio" v-model="baby.type" :id="'premio-' + index" class="hide-radio" @change="game.setBabyDefault(index, 'premio')">
                  <label :for="'premio-' + index" class="text-sm text-gray-700 border border-gray-200 label-button rounded p-1 cursor-pointer">Premio</label>
                </div>
              </div>
            </div>
          </transition>
        </div>
      </transition>

      <div class="flex flex-col-reverse sm:flex-row sm:justify-between gap-4 pb-4 mt-8">
        <router-link to="/" class="btn-secondary text-center">¿Cómo jugar?</router-link>
        <transition name="fade">
          <div v-show="game.babies > 0" class="flex flex-col sm:flex-row gap-3 sm:items-center">
            <button :class="mobile ? 'btn-primary' : 'btn-secondary'" type="button" :disabled="creating" @click="createOnlineRoom">
              {{ creating ? 'Creando sala…' : 'Crear sala con invitados' }}
            </button>
            <button v-if="!mobile" class="btn-primary" type="button" @click="startGame">Jugar en mi pantalla</button>
          </div>
        </transition>
      </div>
      <p v-if="mobile && game.babies > 0" class="text-xs text-gray-500 pb-4">Para partirla tú solo compartiendo pantalla, entra desde una computadora.</p>
    </div>
  </div>
</template>

<script setup>
import Swal from 'sweetalert2'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import SizePicker from '../components/SizePicker.vue'
import { useGameStore, DEFAULT_CASTIGO } from '../stores/game'
import { createRoom } from '../api/room'
import { isMobile } from '../composables/useMobile'

const BABY_TYPES = [
  { value: 'bebe', label: 'Bebé Jesús', image: 'HappyBebe.png' },
  { value: 'grogu', label: 'Bebé Yoda', image: 'HappyGrogu.png' },
]

const game = useGameStore()
const router = useRouter()
const creating = ref(false)
const mobile = isMobile()

// Online room: guests join from their own devices with a link or QR.
async function createOnlineRoom() {
  creating.value = true
  try {
    const code = await createRoom({ size: game.size, babyType: game.babyType, prizes: game.prizeList() })
    router.push({ name: 'room', params: { code } })
  } catch (error) {
    Swal.fire({ icon: 'error', title: 'No se pudo crear la sala', text: error.message })
  } finally {
    creating.value = false
  }
}

// Solo mode: the host cuts every slice while sharing the screen.
async function startGame() {
  game.startGame()
  // Usage counter only; no data about the game is sent.
  fetch('/api/events', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"type":"solo"}', keepalive: true }).catch(() => {})
  await Swal.fire({
    title: '¡Cocinando!',
    html: '<p class="text-center text-base leading-6 mb-2">Ve preparando tu cafecito.</p>' +
      '<p class="text-center text-base leading-6 mb-2">¡No olvides compartir tu pantalla!</p>',
    timer: 3000,
    timerProgressBar: true,
    allowOutsideClick: false,
    showConfirmButton: false,
    didOpen: () => Swal.showLoading(),
  })
  router.push({ name: 'rosca' })
}
</script>

<style>
input[type='number']::-webkit-inner-spin-button,
input[type='number']::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
.custom-number-input input:focus,
.custom-number-input button:focus {
  outline: none;
}
</style>
