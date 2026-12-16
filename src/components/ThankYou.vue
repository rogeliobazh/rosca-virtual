<template>
  <div class="thank-you max-w-2xl mx-auto text-center py-4 px-6">
    <p class="text-xl font-bold leading-relaxed mb-4">¡Gracias por tu preferencia!</p>
    <p class="text-left text-base leading-6 mb-2">Esperamos que hayan disfrutado de nuestra rosca.</p>
    <p class="text-left text-base leading-6 mb-2">Te agradeceríamos mucho tus comentarios en nuestras páginas de <span v-html="SOCIAL_LINKS"></span></p>
    <p class="text-center text-base leading-6 mb-2">¿Quieres volver a empezar?</p>
    <p class="text-left text-sm leading-6 mb-4">No te preocupes, puedes pedir las roscas que quieras: son libres de gluten, no engordan y el envío va por nuestra cuenta ;)</p>
    <button class="btn-primary" type="button" @click="restart">Empezar de nuevo</button>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useGameStore } from '../stores/game'
import { SOCIAL_LINKS } from '../data/credits'

const game = useGameStore()
const router = useRouter()

function restart() {
  game.endGame()
  router.push({ name: 'settings' })
}
</script>
