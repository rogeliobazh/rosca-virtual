<template>
  <div class="flex flex-row justify-center gap-3 mb-4">
    <a :href="facebookShare" target="_blank" rel="noopener" class="share-btn bg-[#1877f2]">Compartir</a>
    <a :href="xShare" target="_blank" rel="noopener" class="share-btn bg-black">Postear</a>
  </div>
</template>

<script setup>
import { SITE_URL } from '../data/credits'

const facebookShare = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(SITE_URL)}`
const xShare = `https://x.com/intent/post?text=${encodeURIComponent('Visita nuestra Rosca Virtual')}&url=${encodeURIComponent(SITE_URL)}&via=roscavirtual`
</script>

<style scoped>
.share-btn {
  color: white;
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
  padding: 6px 10px;
  border-radius: 4px;
}
</style>
