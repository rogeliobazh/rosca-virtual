<template>
  <SiteHeader />
  <ShareBar />
  <main class="main-container">
    <router-view />
  </main>
</template>

<script setup>
import SiteHeader from './components/SiteHeader.vue'
import ShareBar from './components/ShareBar.vue'
</script>
