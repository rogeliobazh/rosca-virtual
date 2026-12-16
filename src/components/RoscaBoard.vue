<template>
  <div class="rosca-mesa mx-auto shadow-lg mt-6 mb-16" :class="layout.key">
    <transition name="fade" mode="out-in">
      <div v-if="game.piecesLeft > 0" class="rosca-container">
        <div class="grid-container" :style="{ '--cols': layout.cols, '--rows': layout.rows }">
          <button
            v-for="piece in pieces"
            :key="piece.index"
            type="button"
            class="rosca-piece"
            :class="['side-' + piece.side, { cut: piece.cut }]"
            :style="piece.style"
            :disabled="piece.cut"
            :aria-label="'Pieza ' + (piece.index + 1)"
            @click="cut(piece.index)"
          >
            <span class="piece-number">{{ piece.index + 1 }}</span>
          </button>
        </div>
      </div>
      <ThankYou v-else />
    </transition>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import Swal from 'sweetalert2'
import ThankYou from './ThankYou.vue'
import { useGameStore } from '../stores/game'
import { ringPosition } from '../data/sizes'

const game = useGameStore()
const layout = computed(() => game.layout)

const imageUrl = (name) => `url(/assets/img/${layout.value.folder}/${name}.png)`

const pieces = computed(() =>
  layout.value.images.map((image, index) => {
    const { row, col, side } = ringPosition(index, layout.value.cols, layout.value.rows)
    const crumb = game.game?.crumbs[index]
    return {
      index,
      side,
      cut: Boolean(crumb),
      style: {
        gridRow: row,
        gridColumn: col,
        backgroundImage: crumb ? imageUrl(`breadcrumbs_00${crumb}`) : imageUrl(image),
      },
    }
  }),
)

function cut(index) {
  const baby = game.cutPiece(index)
  if (baby === undefined) return
  if (!baby) {
    Swal.fire({ icon: 'info', title: 'UFFFFF', text: 'De la que te salvaste' })
    return
  }
  const name = game.babyType === 'grogu' ? 'Grogu' : 'Bebe'
  const punished = baby.type === 'castigo'
  Swal.fire({
    imageUrl: `/assets/img/${punished ? 'Sad' : 'Happy'}${name}.png`,
    imageHeight: 300,
    imageAlt: name,
    title: punished ? '¡OH-UH!' : '¡YAY!',
    text: baby.text,
    confirmButtonText: 'Seguir jugando',
  })
}
</script>
