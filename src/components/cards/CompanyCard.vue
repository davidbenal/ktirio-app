<template>
  <div @click="handleClick" :style="{ animationDelay: `${animationDelay}ms` }"
    class="group relative bg-white rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 shadow-sm hover:shadow-xl border border-slate-100 hover:border-primary-200 animate-scale-in">
    <!-- Icon/Logo Area -->
    <div
      class="aspect-[4/3] bg-slate-50 flex items-center justify-center group-hover:bg-primary-50 transition-colors duration-300 p-4">
      <!-- Logo da empresa (se existir e não falhou) -->
      <img
        v-if="logo && !logoFailed"
        :src="logo"
        :alt="company.name"
        class="max-w-full max-h-full object-contain transition-all duration-300 group-hover:scale-105"
        @error="handleLogoError"
      />
      <!-- Fallback: ícone -->
      <Icon
        v-else
        :icon="icon"
        class="text-6xl text-slate-400 group-hover:text-primary-600 transition-all duration-300 group-hover:scale-110"
      />
    </div>

    <!-- Info -->
    <div class="p-4">
      <h3 class="font-bold text-slate-900 text-lg text-center group-hover:text-primary-700 transition-colors">{{ company.name }}</h3>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Icon } from '@iconify/vue'

const props = defineProps({
  company: {
    type: Object,
    required: true
  },
  logo: {
    type: String,
    default: ''
  },
  icon: {
    type: String,
    default: 'mdi:store'
  },
  animationDelay: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['click'])
const logoFailed = ref(false)

function handleClick() {
  emit('click', props.company)
}

function handleLogoError() {
  logoFailed.value = true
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
