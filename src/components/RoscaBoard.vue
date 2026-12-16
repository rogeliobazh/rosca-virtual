<template>
  <!-- Narrow screens: a numbered grid the guest can actually tap. -->
  <div v-if="compact" class="compact-board mx-auto px-4 mb-10">
    <button
      v-for="piece in pieces"
      :key="piece.index"
      type="button"
      class="compact-piece"
      :class="{ cut: piece.cut }"
      :disabled="piece.cut || disabled"
      :style="piece.cut ? { backgroundImage: piece.style.backgroundImage } : null"
      @click="$emit('cut', piece.index)"
    >
      <span v-if="!piece.cut">{{ piece.index + 1 }}</span>
    </button>
  </div>

  <div v-else class="rosca-mesa mx-auto shadow-lg mt-6 mb-16" :class="layout.key">
    <div class="rosca-container">
      <div class="grid-container" :style="{ '--cols': layout.cols, '--rows': layout.rows }">
        <button
          v-for="piece in pieces"
          :key="piece.index"
          type="button"
          class="rosca-piece"
          :class="['side-' + piece.side, { cut: piece.cut }]"
          :style="piece.style"
          :disabled="piece.cut || disabled"
          :aria-label="'Pieza ' + (piece.index + 1)"
          @click="$emit('cut', piece.index)"
        >
          <span class="piece-number">{{ piece.index + 1 }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { ringPosition } from '../data/sizes'

const props = defineProps({
  layout: { type: Object, required: true },
  // piece index -> crumb number (1-3) for pieces already cut
  crumbs: { type: Object, default: () => ({}) },
  disabled: { type: Boolean, default: false },
  compact: { type: Boolean, default: false },
})
defineEmits(['cut'])

const imageUrl = (name) => `url(/assets/img/${props.layout.folder}/${name}.png)`

const pieces = computed(() =>
  props.layout.images.map((image, index) => {
    const { row, col, side } = ringPosition(index, props.layout.cols, props.layout.rows)
    const crumb = props.crumbs[index]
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
</script>
