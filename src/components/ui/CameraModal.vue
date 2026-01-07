<template>
  <Transition name="modal">
    <div v-if="isOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div class="relative w-full max-w-sm lg:max-w-xs bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <!-- Botão Fechar -->
        <button
          @click="closeCamera"
          class="absolute top-3 right-3 z-10 w-7 h-7 flex items-center justify-center rounded-full bg-black text-white hover:bg-gray-800 transition-colors"
        >
          <Icon icon="mdi:close" class="w-4 h-4" />
        </button>

        <!-- Video Stream ou Preview -->
        <div class="relative aspect-[3/4] bg-gray-100 flex-shrink-0 max-h-[60vh] lg:max-h-[50vh] rounded-t-2xl overflow-hidden">
          <!-- Video da câmera (espelhado) -->
          <video
            v-show="!capturedImage"
            ref="videoRef"
            autoplay
            playsinline
            class="w-full h-full object-cover scale-x-[-1]"
          ></video>

          <!-- Preview da foto capturada (espelhada) -->
          <img
            v-if="capturedImage"
            :src="capturedImage"
            alt="Preview"
            class="w-full h-full object-cover scale-x-[-1]"
          />

          <!-- Canvas oculto para captura -->
          <canvas ref="canvasRef" class="hidden"></canvas>
        </div>

        <!-- Controles -->
        <div class="p-4 space-y-2 flex-shrink-0">
          <!-- Botão de Captura (quando está filmando) -->
          <button
            v-if="!capturedImage"
            @click="capturePhoto"
            class="w-full h-[38px] bg-[#1C1D1D] hover:bg-[#2d2e2e] text-white font-bold text-sm rounded-[40px] transition-colors flex items-center justify-center gap-2"
          >
            <Icon icon="mdi:camera" class="w-4 h-4" />
            Tirar Foto
          </button>

          <!-- Botões de Retake/Aceitar (quando há foto capturada) -->
          <div v-else class="space-y-2">
            <button
              @click="acceptPhoto"
              class="w-full h-[38px] bg-[#1C1D1D] hover:bg-[#2d2e2e] text-white font-bold text-sm rounded-[40px] transition-colors flex items-center justify-center gap-2"
            >
              <Icon icon="mdi:check" class="w-4 h-4" />
              Usar esta foto
            </button>
            <button
              @click="retakePhoto"
              class="w-full h-[38px] bg-white hover:bg-gray-50 text-black font-normal text-sm rounded-[40px] border border-black transition-colors flex items-center justify-center gap-2"
            >
              <Icon icon="mdi:camera-retake" class="w-4 h-4" />
              Tirar outra
            </button>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { ref, watch, onUnmounted } from 'vue'
import { Icon } from '@iconify/vue'

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close', 'capture'])

const videoRef = ref(null)
const canvasRef = ref(null)
const capturedImage = ref(null)
let stream = null

// Inicia a câmera quando o modal abre
watch(() => props.isOpen, async (isOpen) => {
  if (isOpen) {
    await startCamera()
  } else {
    stopCamera()
  }
})

async function startCamera() {
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: 'user', // Câmera frontal
        width: { ideal: 1080 },
        height: { ideal: 1440 }, // Aspect ratio 3:4
        aspectRatio: { ideal: 0.75 }
      },
      audio: false
    })

    if (videoRef.value) {
      videoRef.value.srcObject = stream
    }
  } catch (error) {
    console.error('[Camera] Erro ao acessar câmera:', error)
    alert('Não foi possível acessar a câmera. Verifique as permissões.')
    emit('close')
  }
}

function stopCamera() {
  if (stream) {
    stream.getTracks().forEach(track => track.stop())
    stream = null
  }
  capturedImage.value = null
}

function capturePhoto() {
  if (!videoRef.value || !canvasRef.value) return

  const video = videoRef.value
  const canvas = canvasRef.value

  // Verifica se o vídeo está pronto (tem dimensões válidas)
  if (video.videoWidth === 0 || video.videoHeight === 0) {
    console.warn('[Camera] Vídeo ainda não está pronto para captura')
    return
  }

  // Define o tamanho do canvas igual ao vídeo
  canvas.width = video.videoWidth
  canvas.height = video.videoHeight

  // Desenha o frame atual do vídeo no canvas (SEM espelhar)
  // A visualização é espelhada via CSS, mas salvamos a orientação correta
  const ctx = canvas.getContext('2d')
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

  // Converte para data URL
  capturedImage.value = canvas.toDataURL('image/jpeg', 0.9)
}

function retakePhoto() {
  capturedImage.value = null
}

async function acceptPhoto() {
  if (!capturedImage.value) return

  try {
    // Converte data URL para File
    const res = await fetch(capturedImage.value)
    const blob = await res.blob()
    const file = new File([blob], 'camera-photo.jpg', { type: 'image/jpeg' })

    emit('capture', file)
    closeCamera()
  } catch (error) {
    console.error('[Camera] Erro ao processar foto:', error)
    alert('Erro ao processar a foto. Tente novamente.')
  }
}

function closeCamera() {
  stopCamera()
  emit('close')
}

// Cleanup ao desmontar o componente
onUnmounted(() => {
  stopCamera()
})
</script>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active .relative,
.modal-leave-active .relative {
  transition: transform 0.3s ease;
}

.modal-enter-from .relative,
.modal-leave-to .relative {
  transform: scale(0.9);
}
</style>
