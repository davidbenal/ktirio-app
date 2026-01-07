<template>
  <!-- Wrapper que centraliza no desktop e limita largura -->
  <div class="min-h-screen bg-gray-100 flex items-center justify-center">
    <div class="h-screen-safe bg-white flex flex-col overflow-hidden relative phone-container">
      <!-- Botao fechar -->
      <CloseButton variant="simple" position="top-right" size="base" icon="mdi:close" @click="goBack" />

      <!-- Container principal -->
      <div class="flex-1 flex flex-col px-6 min-h-0">

        <!-- Titulo -->
        <div class="pt-[26px]">
          <h1 class="text-base font-bold text-black">PROVADOR DE MOVEIS</h1>
          <p class="text-black text-sm leading-normal font-light mb-[26px]">
            Visualize como o movel ficara no seu ambiente.
          </p>
        </div>

        <!-- Imagem exemplo -->
        <div class="w-[200px] h-[200px] mx-auto relative [@media(max-height:700px)]:mb-3.5 [@media(min-height:900px)]:mb-8">
          <div class="relative w-full h-full">
            <!-- Icone ilustrativo -->
            <div class="w-full h-full bg-blue-50 rounded-2xl flex items-center justify-center">
              <Icon icon="mdi:floor-plan" class="text-blue-600 text-[80px]" />
            </div>
          </div>
        </div>

        <!-- Passos -->
        <div class="flex flex-col gap-4 [@media(max-height:700px)]:gap-2 px-8 pt-6 pb-6 my-auto">
          <div class="flex gap-3 [@media(max-height:700px)]:gap-2 items-start">
            <div
              class="flex-shrink-0 w-7 h-7 [@media(max-height:700px)]:w-6 [@media(max-height:700px)]:h-6 bg-blue-600 text-white rounded-full flex items-center justify-center">
              <IconImage :size="16" color="white" class="w-4 h-4 [@media(max-height:700px)]:w-3 [@media(max-height:700px)]:h-3" />
            </div>
            <p class="text-black text-sm [@media(max-height:700px)]:text-[13px] leading-normal font-light">
              <span class="font-bold">Selecione uma foto</span> do seu ambiente, ou
              <span class="font-bold">tire uma foto</span>.
            </p>
          </div>
          <div class="flex gap-3 [@media(max-height:700px)]:gap-2 items-start">
            <div
              class="flex-shrink-0 w-7 h-7 [@media(max-height:700px)]:w-6 [@media(max-height:700px)]:h-6 bg-blue-600 text-white rounded-full flex items-center justify-center">
              <IconPerson :size="16" color="white" class="w-4 h-4 [@media(max-height:700px)]:w-3 [@media(max-height:700px)]:h-3" />
            </div>
            <p class="text-black text-sm [@media(max-height:700px)]:text-[13px] leading-normal font-light">
              Priorize fotos do <span class="font-bold">comodo onde deseja colocar o movel</span>, com <span class="font-bold">boa iluminacao</span>
              e <span class="font-bold">espaco visivel</span>.
            </p>
          </div>
          <div class="flex gap-3 [@media(max-height:700px)]:gap-2 items-start">
            <div
              class="flex-shrink-0 w-7 h-7 [@media(max-height:700px)]:w-6 [@media(max-height:700px)]:h-6 bg-blue-600 text-white rounded-full flex items-center justify-center">
              <IconMagic :size="16" color="white" class="w-4 h-4 [@media(max-height:700px)]:w-3 [@media(max-height:700px)]:h-3" />
            </div>
            <p class="text-black text-sm [@media(max-height:700px)]:text-[13px] leading-normal font-light">
              <span class="font-bold">Envie</span> e veja como o movel fica no seu espaco!
            </p>
          </div>
        </div>
      </div>

      <!-- Botoes fixos -->
      <div class="flex-none space-y-2 px-4 pt-2 pb-2">
        <button @click="selectPhoto"
          class="w-full max-w-[346px] h-[35px] font-bold py-2 px-4 rounded-[40px] flex flex-row items-center justify-center gap-2 text-sm mx-auto transition-all bg-blue-600 text-white">
          <IconImage :size="16" color="white" class="w-4 h-4" />
          Selecione uma foto
        </button>

        <button @click="takePhoto"
          class="w-full max-w-[346px] h-[35px] font-normal py-2 px-4 rounded-[40px] flex flex-row items-center justify-center gap-2 text-sm border mx-auto transition-all bg-white text-black border-black">
          <IconCamera :size="16" color="#1E1E1E" class="w-4 h-4" />
          Tirar uma foto
        </button>

        <p class="text-[10px] text-center text-[#6C6C6C] italic font-normal leading-[13px] pt-2 pr-2 pl-2">
          A imagem enviada e utilizada exclusivamente para a visualizacao virtual do movel com IA e nao e
          armazenada, compartilhada ou vinculada a qualquer dado pessoal.
        </p>

        <!-- Powered by Ktirio -->
        <div class="pt-1">
          <PoweredByKtirio size="sm" />
        </div>
      </div>

      <!-- Input oculto para selecao de arquivo -->
      <input type="file" ref="fileInput" accept="image/*" @change="handlePhotoSelect" class="hidden" />

      <!-- Modal da camera -->
      <CameraModal :isOpen="isCameraModalOpen" @close="isCameraModalOpen = false"
        @capture="handleCameraCapture" />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Icon } from '@iconify/vue'
import { validateImage, formatValidationErrors } from '@/utils/fileValidation'
import { compressImage } from '@/utils/imageProcessing'
import { useAnalytics } from '@/composables/useAnalytics'
import { useSdkBridge, isRunningInSdk } from '@/composables/useSdkBridge'
import { IconImage, IconCamera, IconPerson, IconMagic } from '@/components/icons'
import CameraModal from '@/components/ui/CameraModal.vue'
import CloseButton from '@/components/ui/CloseButton.vue'
import PoweredByKtirio from '@/components/ui/PoweredByKtirio.vue'

const router = useRouter()
const route = useRoute()
const { requestClose } = useSdkBridge()
const fileInput = ref(null)
const isCameraModalOpen = ref(false)
const analytics = useAnalytics('furniture')

onMounted(() => {
  const stored = localStorage.getItem('selectedFurniture')
  if (!stored) {
    router.push({
      name: 'furniture-selection',
      params: { company: route.params.company }
    })
  }

  // Rastreia inicio da experiencia
  analytics.trackExperienceStarted()
})

function goBack() {
  // Se esta em modo SDK, pede para a SDK fechar
  if (isRunningInSdk()) {
    requestClose()
    return
  }
  router.back()
}

function selectPhoto() {
  analytics.trackPhotoMethodSelected('gallery')

  if (fileInput.value) {
    fileInput.value.removeAttribute('capture')
    fileInput.value.value = ''
    fileInput.value.click()
  }
}

function takePhoto() {
  analytics.trackPhotoMethodSelected('camera')

  // Detecta mobile (tela pequena ou touch)
  const isMobile = window.innerWidth < 1024 || ('ontouchstart' in window)

  if (isMobile) {
    // Mobile: camera nativa
    if (fileInput.value) {
      fileInput.value.setAttribute('capture', 'environment') // Usa camera traseira para fotos do ambiente
      fileInput.value.value = ''
      fileInput.value.click()
    }
  } else {
    // Desktop: modal com camera
    isCameraModalOpen.value = true
  }
}

// Processa foto capturada pela camera
async function handleCameraCapture(file) {
  if (!file) return

  // Valida arquivo
  const validation = await validateImage(file)

  if (!validation.valid) {
    const errorMessage = formatValidationErrors(validation.errors)
    alert(`Imagem invalida:\n\n${errorMessage}`)
    return
  }

  console.log(`[Upload] Imagem valida: ${validation.width}x${validation.height}px`)

  // Rastreia upload
  const sizeKB = file.size / 1024
  analytics.trackPhotoUpload(sizeKB, 'camera')

  // Comprime imagem antes de salvar
  const photoData = await compressImage(file, { maxWidth: 1280, maxHeight: 1280, quality: 0.92 })

  // Salva foto e moveis selecionados
  const stored = localStorage.getItem('selectedFurniture')
  const selectedFurniture = stored ? JSON.parse(stored) : []

  const generationData = {
    userPhoto: photoData,
    selectedFurniture: selectedFurniture
  }

  localStorage.setItem('furnitureGenerationData', JSON.stringify(generationData))

  // Navega para tela de geracao
  router.push({
    name: 'furniture-generate',
    params: { company: route.params.company }
  })
}

// Processa foto selecionada da galeria
async function handlePhotoSelect(event) {
  const file = event.target.files[0]
  if (!file) return

  // Valida arquivo
  const validation = await validateImage(file)

  if (!validation.valid) {
    const errorMessage = formatValidationErrors(validation.errors)
    alert(`Imagem invalida:\n\n${errorMessage}`)
    return
  }

  console.log(`[Upload] Imagem valida: ${validation.width}x${validation.height}px`)

  // Rastreia upload
  const sizeKB = file.size / 1024
  const uploadMethod = fileInput.value.hasAttribute('capture') ? 'camera' : 'gallery'
  analytics.trackPhotoUpload(sizeKB, uploadMethod)

  // Comprime imagem antes de salvar
  const photoData = await compressImage(file, { maxWidth: 1280, maxHeight: 1280, quality: 0.92 })

  // Salva foto e moveis selecionados
  const stored = localStorage.getItem('selectedFurniture')
  const selectedFurniture = stored ? JSON.parse(stored) : []

  const generationData = {
    userPhoto: photoData,
    selectedFurniture: selectedFurniture
  }

  localStorage.setItem('furnitureGenerationData', JSON.stringify(generationData))

  // Navega para tela de geracao
  router.push({
    name: 'furniture-generate',
    params: { company: route.params.company }
  })
}
</script>
