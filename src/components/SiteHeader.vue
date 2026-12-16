<template>
  <header class="bg-white shadow-md mb-10">
    <div class="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-center py-4 px-4">
      <router-link to="/">
        <img src="/assets/img/Full_Logo.png" alt="Rosca Virtual" class="max-w-xs w-full mx-auto block mb-4 md:mb-0">
      </router-link>
      <button type="button" class="text-base cursor-pointer leading-relaxed text-orange-custom" @click="showCredits">
        Créditos
      </button>
    </div>
  </header>
</template>

<script setup>
import Swal from 'sweetalert2'
import { CREDITS, SOCIAL_LINKS } from '../data/credits'

const person = (p) => `
  <div class="flex flex-row justify-start items-center mb-2">
    <div class="mr-4"><img src="/assets/img/${p.photo}" alt="${p.name}" style="max-width: 50px; border-radius: 50px"></div>
    <div>
      <a href="https://x.com/${p.handle}" target="_blank" rel="noopener" style="font-style: italic;">@${p.handle}</a>
      <p class="text-left">${p.role}</p>
    </div>
  </div>`

function showCredits() {
  Swal.fire({
    title: 'Nos Presentamos',
    html: `<div>${CREDITS.map(person).join('')}</div>
      <p class="mt-4">Déjanos un comentario en las redes sociales ${SOCIAL_LINKS}</p>`,
  })
}
</script>
