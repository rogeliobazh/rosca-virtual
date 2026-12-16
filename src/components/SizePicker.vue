<template>
  <div class="mx-auto flex flex-col md:flex-row justify-center items-center my-4 mb-6">
    <div v-for="option in SIZE_OPTIONS" :key="option.pieces" class="mb-6 md:mb-0">
      <input
        v-if="selectable"
        type="radio"
        :id="'size-' + option.pieces"
        :value="option.pieces"
        :checked="modelValue === option.pieces"
        class="hide-radio"
        @change="$emit('update:modelValue', option.pieces)"
      >
      <label :for="selectable ? 'size-' + option.pieces : undefined" class="size-label border-2 shadow-md border-gray-200 relative rounded-lg">
        <img :src="'/assets/img/' + option.thumb" class="absolute" :alt="option.label">
        <div class="absolute text-helper bg-white text-orange-custom top-0 right-0 rounded-bl-lg rounded-tr-lg px-2 font-bold text-sm text-center">{{ option.label }}</div>
        <div class="absolute bottom-0 right-1 font-bold text-white text-lg">{{ option.pieces }}pz</div>
      </label>
    </div>
  </div>
</template>

<script setup>
import { SIZE_OPTIONS } from '../data/sizes'

defineProps({
  modelValue: { type: Number, default: 0 },
  selectable: { type: Boolean, default: false },
})
defineEmits(['update:modelValue'])
</script>
