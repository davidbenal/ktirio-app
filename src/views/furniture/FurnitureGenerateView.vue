<template>
  <!-- Wrapper que centraliza no desktop e limita largura -->
  <div class="min-h-screen bg-gray-100 flex items-center justify-center">
    <div class="h-screen-safe bg-white flex flex-col overflow-hidden relative phone-container">

      <!-- Tela de loading -->
      <LoadingScreen v-if="showLoading" @close="startOver" :messages="loadingMessages" />

      <!-- Conteudo principal (Resultados) -->
      <div v-else class="relative w-full h-full bg-white">

        <!-- Botao fechar -->
        <CloseButton variant="simple" position="top-right" size="base" icon="mdi:close" @click="startOver" class="z-30 text-gray-800" />

        <!-- Area da Imagem com Panzoom -->
        <!-- Definimos uma area segura para a imagem que termina ANTES do card inferior (bottom-0 ate bottom-[180px]) -->
        <div class="absolute top-0 left-0 right-0 bottom-[180px] bg-gray-50 overflow-hidden flex items-center justify-center p-6">
          
          <!-- Container de zoom -->
          <div ref="panzoomContainer" class="w-full h-full flex items-center justify-center outline-none cursor-move overflow-hidden rounded-2xl shadow-sm border border-black/5 bg-white">
            <!-- Imagem -->
            <img 
              v-if="currentResult" 
              ref="panzoomImage"
              :src="currentResult.imageUrl" 
              class="max-w-full max-h-full object-contain block rounded-2xl"
              style="transform-origin: center center;"
              @error="handleImageError" 
            />
          </div>

          <!-- Zoom hint -->
          <div class="absolute top-4 left-1/2 -translate-x-1/2 bg-white/70 backdrop-blur-sm text-gray-800 text-[10px] px-3 py-1 rounded-full z-20 pointer-events-none fade-out-delayed border border-gray-200 shadow-sm">
            Pince para zoom / Arraste para mover
          </div>
        </div>

        <!-- Botoes de acao flutuantes (posicionados logo acima do card) -->
        <div class="absolute right-4 flex flex-col gap-2 z-30 items-end bottom-[200px]">
          <!-- Botao baixar -->
          <button @click="downloadCurrent"
            class="backdrop-blur-[6.3px] bg-white rounded-[24px] px-3 py-1 flex items-center gap-1 hover:bg-white/90 transition-all shadow-lg active:scale-95">
            <Icon icon="mynaui:download" class="w-3.5 h-3.5 text-[#1C1D1D]" />
            <span class="text-[10px] font-normal text-[#1C1D1D]">Baixar</span>
          </button>

          <!-- Botao testar de novo -->
          <button @click="goBackToInstructions"
            class="backdrop-blur-[6.3px] bg-white rounded-[24px] px-3 py-1 flex items-center gap-1 hover:bg-white/90 transition-all shadow-lg active:scale-95">
            <Icon icon="tabler:photo-up" class="w-3.5 h-3.5 text-[#1C1D1D]" />
            <span class="text-[10px] font-normal text-[#1C1D1D]">Testar de novo</span>
          </button>
        </div>

        <!-- Card de detalhes do produto -->
        <div
          class="absolute bottom-0 left-0 right-0 rounded-t-[22px] p-4 flex flex-col gap-4 z-30"
          style="background: rgba(255, 255, 255, 0.85); backdrop-filter: blur(10px) saturate(180%); -webkit-backdrop-filter: blur(10px) saturate(180%); border-top: 1px solid rgba(255, 255, 255, 0.3); box-shadow: 0 -4px 32px rgba(0, 0, 0, 0.1);">

          <!-- Titulo -->
          <div class="flex justify-between items-center w-full gap-3">
            <h1
              class="text-base font-normal text-black leading-normal overflow-hidden text-ellipsis whitespace-nowrap flex-1 min-w-0">
              {{ currentResult?.furnitureName || 'Movel' }}
            </h1>
            <span class="bg-gray-100 text-black text-[10px] px-2 py-1 rounded-full font-bold uppercase tracking-wide border border-gray-200">Móveis</span>
          </div>

          <!-- Botao baixar (Principal) -->
          <button @click="downloadCurrent"
            class="w-full font-bold text-xs h-[42px] leading-[13px] rounded-[40px] flex items-center justify-center gap-[6px] px-4 py-2 transition-all bg-black text-white active:scale-95 shadow-lg hover:bg-gray-800">
            <Icon icon="mynaui:download" class="w-4 h-4" />
            BAIXAR IMAGEM
          </button>

          <!-- Footer -->
          <div class="relative flex items-center justify-center pb-1">
            <div class="backdrop-blur-sm bg-white/40 rounded-full px-3 py-1">
              <PoweredByKtirio size="sm" />
            </div>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Icon } from '@iconify/vue'
import { useFurnitureGeneration } from '@/composables/useFurnitureGeneration'
import { useAnalytics } from '@/composables/useAnalytics'
import LoadingScreen from '@/components/layout/LoadingScreen.vue'
import CloseButton from '@/components/ui/CloseButton.vue'
import PoweredByKtirio from '@/components/ui/PoweredByKtirio.vue'
import Panzoom from '@panzoom/panzoom'

const router = useRouter()
const route = useRoute()
const analytics = useAnalytics('furniture')

const {
  isGenerating,
  results,
  generateAllFurnitureLooks,
  downloadImage
} = useFurnitureGeneration()

const generationData = ref(null)
const currentIndex = ref(0)
const isPreparingGeneration = ref(true)
const panzoomContainer = ref(null)
const panzoomImage = ref(null)
let panzoomInstance = null

// Mensagens de loading especificas para moveis
const loadingMessages = [
  'Analisando seu ambiente...',
  'Posicionando o movel...',
  'Ajustando perspectiva...',
  'Quase la...',
  'WooW!'
]

const currentResult = computed(() => {
  if (results.value.length === 0) return null
  return results.value[currentIndex.value]
})

// Carrossel: navegacao
const showLeftArrow = computed(() => results.value.length > 1 && currentIndex.value > 0)
const showRightArrow = computed(() => results.value.length > 1 && currentIndex.value < results.value.length - 1)

function nextResult() {
  if (currentIndex.value < results.value.length - 1) {
    currentIndex.value++
    resetZoom()
  }
}

function prevResult() {
  if (currentIndex.value > 0) {
    currentIndex.value--
    resetZoom()
  }
}

function goToResult(index) {
  currentIndex.value = index
  resetZoom()
}

// Inicializa Panzoom
function initPanzoom() {
  if (panzoomImage.value && !panzoomInstance) {
    panzoomInstance = Panzoom(panzoomImage.value, {
      maxScale: 4,
      minScale: 1,
      startScale: 1,
      // Removed 'contain' to allow free movement/zoom and rely on CSS for initial fit
    })

    // Habilita zoom com roda do mouse (desktop)
    panzoomContainer.value.addEventListener('wheel', panzoomInstance.zoomWithWheel)
  }
}

function resetZoom() {
  if (panzoomInstance) {
    panzoomInstance.reset()
  }
}

// Exibe loading durante preparacao ou geracao
const showLoading = computed(() => {
  return isPreparingGeneration.value || isGenerating.value
})

onMounted(async () => {
  try {
    const stored = localStorage.getItem('furnitureGenerationData')
    if (!stored) {
      router.push({ name: 'furniture-selection', params: { company: route.params.company } })
      return
    }

    generationData.value = JSON.parse(stored)

    isPreparingGeneration.value = false
    await generateAllFurnitureLooks(generationData.value)

    // Inicializa Panzoom apos renderizar imagem
    nextTick(() => {
      initPanzoom()
    })

  } catch (error) {
    console.error('Erro na geracao:', error)
    isPreparingGeneration.value = false
    alert('Ocorreu um erro ao processar a imagem. Tente novamente.')
    goBackToInstructions()
  }
})

// Observa mudanca de imagem para reinicializar panzoom se necessario
watch(currentResult, async () => {
  await nextTick()
  if (!panzoomInstance) {
    initPanzoom()
  }
})

onUnmounted(() => {
  if (panzoomInstance) {
    panzoomInstance.dispose()
  }
  if (panzoomContainer.value) {
    panzoomContainer.value.removeEventListener('wheel', panzoomInstance?.zoomWithWheel)
  }
})

function downloadCurrent() {
  if (currentResult.value) {
    analytics.trackImageDownloaded(currentResult.value.furnitureName)
    downloadImage(currentResult.value.imageUrl, currentResult.value.furnitureName)
  }
}

function goBackToInstructions() {
  analytics.trackRetryClicked()
  router.push({ name: 'furniture-instructions', params: { company: route.params.company } })
}

function startOver() {
  router.push({ name: 'furniture-selection', params: { company: route.params.company } })
}

function handleImageError(e) {
  e.target.src = 'https://via.placeholder.com/400x600?text=Erro+na+Imagem'
}
</script>

<style scoped>
.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.scrollbar-hide::-webkit-scrollbar {
  display: none;
}

@keyframes fadeOut {
  0% { opacity: 1; }
  80% { opacity: 1; }
  100% { opacity: 0; }
}

.fade-out-delayed {
  animation: fadeOut 4s forwards;
  animation-delay: 2s;
}
</style>
