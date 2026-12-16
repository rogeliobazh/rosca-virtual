<template>
  <form class="flex flex-row items-stretch gap-2 justify-center" @submit.prevent="join">
    <input
      v-model="code"
      type="text"
      maxlength="6"
      placeholder="Código"
      autocapitalize="characters"
      autocomplete="off"
      spellcheck="false"
      class="border border-gray-300 rounded-lg px-3 py-2 w-32 text-center font-bold tracking-widest uppercase bg-white"
    >
    <button type="submit" class="btn-primary" :disabled="code.trim().length < 4">Unirme</button>
  </form>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const code = ref('')

function join() {
  const value = code.value.trim().toUpperCase()
  if (value.length >= 4) router.push({ name: 'room', params: { code: value } })
}
</script>
