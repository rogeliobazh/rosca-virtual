<template>
  <RoscaBoard v-if="game.layout" />
</template>

<script setup>
import RoscaBoard from '../components/RoscaBoard.vue'
import { useGameStore } from '../stores/game'

const game = useGameStore()
</script>
