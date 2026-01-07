<template>
  <div
    @click="handleClick"
    :style="{ animationDelay: `${animationDelay}ms` }"
    class="group relative bg-white rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 shadow-sm hover:shadow-xl border border-slate-100 hover:border-primary-200 animate-scale-in"
  >
    <!-- Icon Area -->
    <div
      class="aspect-square bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center group-hover:from-primary-50 group-hover:to-primary-100 transition-all duration-300"
    >
      <Icon
        :icon="icon"
        class="text-7xl text-slate-400 group-hover:text-primary-600 transition-all duration-300 group-hover:scale-110"
      />
    </div>

    <!-- Info -->
    <div class="p-5">
      <h3 class="font-bold text-slate-900 text-lg text-center group-hover:text-primary-700 transition-colors mb-1">
        {{ title }}
      </h3>
      <p v-if="description" class="text-sm text-slate-500 text-center leading-snug">
        {{ description }}
      </p>
    </div>

    <!-- Badge (opcional) -->
    <div
      v-if="badge"
      class="absolute top-3 right-3 px-2 py-1 text-xs font-semibold rounded-full"
      :class="badgeClass"
    >
      {{ badge }}
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Icon } from '@iconify/vue'

const props = defineProps({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  icon: {
    type: String,
    default: 'mdi:apps'
  },
  badge: {
    type: String,
    default: ''
  },
  badgeVariant: {
    type: String,
    default: 'default' // 'default', 'success', 'warning', 'soon'
  },
  animationDelay: {
    type: Number,
    default: 0
  },
  disabled: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['click'])

const badgeClass = computed(() => {
  const variants = {
    default: 'bg-slate-100 text-slate-600',
    success: 'bg-green-100 text-green-700',
    warning: 'bg-amber-100 text-amber-700',
    soon: 'bg-purple-100 text-purple-700'
  }
  return variants[props.badgeVariant] || variants.default
})

function handleClick() {
  if (!props.disabled) {
    emit('click')
  }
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

.animate-scale-in {
  animation: scale-in 0.5s ease-out both;
}
</style>
