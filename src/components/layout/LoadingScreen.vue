<template>
  <div class="fixed inset-0 z-50 bg-white flex items-center justify-center">
    <!-- Close Button -->
    <CloseButton variant="simple" position="top-right" size="base" icon="mdi:close" @click="handleClose" />

    <!-- Loading Content (Centered) -->
    <div class="text-center px-6">
      <div :class="[
        'border-slate-200 border-t-slate-900 rounded-full animate-spin mx-auto',
        spinnerSizeClass,
        'mb-6'
      ]">
      </div>
      <h2 class="text-[#6C6C6C] text-base font-light mb-1">{{ title }}</h2>
      <p class="text-[#6C6C6C] text-base font-bold">{{ subtitle }}</p>
    </div>

    <!-- Bottom Content -->
    <div class="absolute bottom-0 left-0 right-0 pb-6 px-6 space-y-4">
      <!-- Status Message -->
      <p v-if="currentStatusMessage" class="text-center text-[#6C6C6C] text-base font-medium mb-24">
        <transition name="fade" mode="out-in">
          <span :key="currentStatusMessage" class="inline-flex">
            <span v-for="(char, index) in currentStatusMessage.split('')" :key="index" class="bounce-letter"
              :style="{ animationDelay: `${index * 0.05}s` }">{{ char === ' ' ? '&nbsp;' : char }}</span>
          </span>
        </transition>
      </p>
    </div>

    <div class="absolute bottom-8 left-0 right-0 flex justify-center z-20">
      <PoweredByKtirio size="sm" variant="glass" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import CloseButton from '@/components/ui/CloseButton.vue'
import { Icon } from '@iconify/vue'
import PoweredByKtirio from '@/components/ui/PoweredByKtirio.vue'

const props = defineProps({
  title: {
    type: String,
    default: 'Aguarde só um momento'
  },
  subtitle: {
    type: String,
    default: 'Nossa IA está gerando seu look.'
  },
  statusMessage: {
    type: String,
    default: ''
  },
  messages: {
    type: Array,
    default: () => [
      'Buscando as roupas...',
      'Vestindo em você...',
      'Fazendo uma pose... :-)',
      'Tirando a foto...',
      'Quase lá...',
      'WooW!'
    ]
  },
  spinnerSize: {
    type: String,
    default: 'md',
    validator: (value) => ['sm', 'md', 'lg'].includes(value)
  }
})

const emit = defineEmits(['close'])

const currentMessageIndex = ref(0)
let messageInterval = null

const currentStatusMessage = computed(() => {
  // Se foi passado um statusMessage fixo, usa ele
  if (props.statusMessage) return props.statusMessage
  return props.messages[currentMessageIndex.value]
})

onMounted(() => {
  // Troca mensagem a cada 2.5 segundos (aleatório)
  messageInterval = setInterval(() => {
    let newIndex
    do {
      newIndex = Math.floor(Math.random() * props.messages.length)
    } while (newIndex === currentMessageIndex.value && props.messages.length > 1)
    currentMessageIndex.value = newIndex
  }, 2500)
})

onUnmounted(() => {
  if (messageInterval) {
    clearInterval(messageInterval)
  }
})

const handleClose = () => {
  emit('close')
}

const spinnerSizeClass = computed(() => {
  switch (props.spinnerSize) {
    case 'sm':
      return 'w-5 h-5 border-2'
    case 'md':
      return 'w-7 h-7 border-4'
    case 'lg':
      return 'w-10 h-10 border-4'
    default:
      return 'w-7 h-7 border-4'
  }
})
</script>

<style scoped>
/* Animacao de transicao do texto */
.fade-enter-active,
.fade-leave-active {
  transition: all 0.3s ease;
}

.fade-enter-from {
  opacity: 0;
}

.fade-leave-to {
  opacity: 0;
}

/* Animacao de bounce nas letras */
.bounce-letter {
  display: inline-block;
  animation: bounce 0.6s ease both;
}

@keyframes bounce {
  0% {
    opacity: 0;
    transform: translateY(15px);
  }

  50% {
    opacity: 1;
    transform: translateY(-5px);
  }

  70% {
    transform: translateY(2px);
  }

  100% {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
