<template>
  <div @click="handleClick" :style="{ animationDelay: `${animationDelay}ms` }" :class="[
    'group relative bg-white rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 border-2 shadow-sm animate-scale-in',
    isSelected
      ? 'border-slate-900 shadow-md'
      : 'border-transparent hover:shadow-lg'
  ]">
    <!-- Imagem -->
    <div class="relative aspect-[4/3] bg-slate-100 overflow-hidden">
      <img v-if="furniture.displayImage" :src="furniture.displayImage" :alt="furniture.name"
        class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        @error="handleImageError" />
      <div v-else class="w-full h-full flex items-center justify-center">
        <Icon icon="mdi:sofa" class="text-slate-300 text-6xl" />
      </div>

      <!-- Overlay Gradient -->
      <div
        class="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
      </div>
    </div>
  </div>
</template>

<script setup>
import { Icon } from '@iconify/vue'

const props = defineProps({
  furniture: {
    type: Object,
    required: true
  },
  isSelected: {
    type: Boolean,
    default: false
  },
  animationDelay: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['click', 'image-error'])

function handleClick() {
  emit('click', props.furniture)
}

function handleImageError(event) {
  emit('image-error', event)
}
</script>

<style scoped>
@keyframes scale-in {
  from {
    opacity: 0;
    transform: scale(0.9);
  }

  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes bounce-in {
  0% {
    transform: scale(0);
  }

  50% {
    transform: scale(1.2);
  }

  100% {
    transform: scale(1);
  }
}

@keyframes pulse-ring {

  0%,
  100% {
    opacity: 1;
  }

  50% {
    opacity: 0.5;
  }
}

.animate-scale-in {
  animation: scale-in 0.5s ease-out both;
}

.animate-bounce-in {
  animation: bounce-in 0.5s ease-out;
}

.animate-pulse-ring {
  animation: pulse-ring 2s ease-in-out infinite;
}
</style>
