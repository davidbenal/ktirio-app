<template>
  <button @click="handleClick" :class="[
    'inline-flex justify-center items-center transition-all',
    variantClasses,
    positionClasses
  ]">
    <div v-if="variant === 'floating'"
      class="bg-[#1C1D1D] rounded-[24px] px-1.5 py-0.5 flex items-center justify-center">
      <Icon :icon="icon" :class="iconSizeClass" class="text-white" />
    </div>
    <Icon v-else :icon="icon" :class="iconSizeClass" />
  </button>
</template>

<script setup>
import { computed } from 'vue'
import { Icon } from '@iconify/vue'

const props = defineProps({
  variant: {
    type: String,
    default: 'floating',
    validator: (value) => ['floating', 'simple', 'dark'].includes(value)
  },
  size: {
    type: String,
    default: 'md',
    validator: (value) => ['sm', 'md', 'base', 'lg'].includes(value)
  },
  position: {
    type: String,
    default: 'none',
    validator: (value) => ['none', 'top-right', 'top-left'].includes(value)
  },
  icon: {
    type: String,
    default: 'material-symbols-light:close-rounded'
  }
})

const emit = defineEmits(['click'])

const handleClick = () => {
  emit('click')
}

const variantClasses = computed(() => {
  switch (props.variant) {
    case 'floating':
      return 'backdrop-blur-sm bg-white/60 rounded-[31px] p-1 hover:bg-white/80'
    case 'simple':
      return 'rounded-[31px] px-1.5 py-0 gap-1 bg-black text-white hover:bg-gray-800'
    case 'dark':
      return 'backdrop-blur-sm bg-black/60 rounded-[31px] p-1 hover:bg-black/80'
    default:
      return ''
  }
})

const positionClasses = computed(() => {
  const basePosition = props.position !== 'none' ? 'absolute z-30' : ''
  switch (props.position) {
    case 'top-right':
      return `${basePosition} top-3 right-3`
    case 'top-left':
      return `${basePosition} top-3 left-3`
    default:
      return basePosition
  }
})

const iconSizeClass = computed(() => {
  switch (props.size) {
    case 'sm':
      return 'w-2 h-2'
    case 'md':
      return 'w-2.5 h-2.5'
    case 'base':
      return 'w-[10px] h-[14px]'
    case 'lg':
      return 'w-4 h-4'
    default:
      return 'w-3 h-3'
  }
})
</script>
