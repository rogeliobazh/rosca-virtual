<template>
  <div v-if="game.layout" class="rosca-mesa-wrap">
    <transition name="fade" mode="out-in">
      <RoscaBoard v-if="game.piecesLeft > 0" :layout="game.layout" :crumbs="game.game.crumbs" @cut="cut" />
      <div v-else class="rosca-mesa mx-auto shadow-lg mt-6 mb-16" :class="game.layout.key">
        <ThankYou />
      </div>
    </transition>
  </div>
</template>

<script setup>
import RoscaBoard from '../components/RoscaBoard.vue'
import ThankYou from '../components/ThankYou.vue'
import { useGameStore } from '../stores/game'
import { showCutResult } from '../composables/useCutResult'

const game = useGameStore()

function cut(index) {
  const baby = game.cutPiece(index)
  if (baby === undefined) return
  showCutResult({ baby, babyType: game.babyType })
}
</script>
