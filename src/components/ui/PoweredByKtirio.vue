<template>
  <p
    :class="[
      'text-center font-medium flex items-center justify-center gap-1.5 rounded-full px-2 py-1 transition-all',
      sizeClass,
      colorClass,
      variant === 'glass' ? 'bg-black/20 backdrop-blur-sm border border-white/10' : 'bg-white shadow-sm border border-gray-100'
    ]">
    <span class="opacity-70 font-sans tracking-wide text-[10px] uppercase">Powered by</span>
    <img 
      :src="logoSrc" 
      :alt="'Ktirio AI'"
      :class="[logoHeight]"
      class="object-contain"
    />
  </p>
</template>

<script setup>
import { computed } from 'vue'
import logoBlack from '@/assets/logo/KTIRIO_BLACK.svg'
import logoWhite from '@/assets/logo/KTIRIO_WHITE.svg'

const props = defineProps({
  size: {
    type: String,
    default: 'sm',
    validator: (value) => ['sm', 'md'].includes(value)
  },
  variant: {
    type: String,
    default: 'light',
    validator: (value) => ['light', 'glass', 'dark'].includes(value)
  }
})

const sizeClass = computed(() => {
  return props.size === 'sm' ? 'text-[10px]' : 'text-xs'
})

const colorClass = computed(() => {
  return props.variant === 'light' ? 'text-gray-500' : 'text-white'
})

const logoHeight = computed(() => {
  return props.size === 'sm' ? 'h-3' : 'h-4'
})

const logoSrc = computed(() => {
  return props.variant === 'light' ? logoBlack : logoWhite
})
</script>
