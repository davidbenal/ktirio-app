import { ref, computed } from 'vue'
import { generateImage, compressBase64Image } from '@/utils/api'
import { getFurniturePrompt } from '@/utils/prompts'
import { useAnalytics } from '@/composables/useAnalytics'

// Configuracoes de qualidade ALTA para moveis (precisamos de mais detalhe no ambiente)
const FURNITURE_MAX_WIDTH = 2048
const FURNITURE_MAX_HEIGHT = 2048
const FURNITURE_IMAGE_QUALITY = 0.92

export function useFurnitureGeneration() {
  const analytics = useAnalytics('furniture')

  const isGenerating = ref(false)
  const currentStatus = ref('')
  const currentFurnitureName = ref('')
  const results = ref([])
  const completedCount = ref(0)
  const totalCount = ref(0)

  const progress = computed(() => {
    if (totalCount.value === 0) return 0
    return Math.round((completedCount.value / totalCount.value) * 100)
  })

  // Carrega imagem como base64
  async function loadImageAsBase64(imagePath) {
    const fullUrl = new URL(imagePath, window.location.href)

    const pathsToTry = [
      imagePath,
      fullUrl.href,
      imagePath.startsWith('/') ? imagePath : `/${imagePath}`,
      `${import.meta.env.BASE_URL}${imagePath.replace(/^\//, '')}`,
    ]

    const uniquePaths = [...new Set(pathsToTry)]

    for (let i = 0; i < uniquePaths.length; i++) {
      const currentPath = uniquePaths[i]

      try {
        const result = await new Promise((resolve, reject) => {
          const img = new Image()

          const imgUrl = new URL(currentPath, window.location.href)
          if (imgUrl.origin !== window.location.origin) {
            img.crossOrigin = 'anonymous'
          }

          const timeout = setTimeout(() => {
            reject(new Error('Timeout ao carregar imagem'))
          }, 10000)

          img.onload = () => {
            clearTimeout(timeout)
            try {
              const canvas = document.createElement('canvas')
              canvas.width = img.width
              canvas.height = img.height

              const ctx = canvas.getContext('2d')
              ctx.drawImage(img, 0, 0)

              const base64 = canvas.toDataURL('image/png')
              resolve(base64)
            } catch (error) {
              console.error('[FurnitureGeneration] Erro ao converter canvas:', error)
              reject(error)
            }
          }

          img.onerror = (error) => {
            clearTimeout(timeout)
            reject(new Error(`Erro ao carregar: ${error.type || 'network error'}`))
          }

          img.src = currentPath
        })

        return result

      } catch (error) {
        if (i < uniquePaths.length - 1) {
          continue
        }

        throw new Error(`Nao foi possivel carregar a imagem: ${imagePath}`)
      }
    }
  }

  // Gera imagem com movel individual
  async function generateFurnitureLook(roomPhoto, furniturePhoto, furnitureName, dimensions) {
    try {
      const promptsArray = getFurniturePrompt(dimensions)
      const prompt = promptsArray[0]

      // Pre-comprime imagens com qualidade ALTA (antes da API aplicar sua compressao)
      const [highQualityRoomPhoto, highQualityFurniturePhoto] = await Promise.all([
        compressBase64Image(roomPhoto, FURNITURE_MAX_WIDTH, FURNITURE_MAX_HEIGHT, FURNITURE_IMAGE_QUALITY),
        compressBase64Image(furniturePhoto, FURNITURE_MAX_WIDTH, FURNITURE_MAX_HEIGHT, FURNITURE_IMAGE_QUALITY)
      ])

      // 3x foto do ambiente + 1x foto do movel
      const imageInput = [highQualityRoomPhoto, highQualityRoomPhoto, highQualityRoomPhoto, highQualityFurniturePhoto]

      const payload = {
        prompt,
        image_input: imageInput,
        aspect_ratio: '4:3', // Paisagem para ambientes
        output_format: 'png',
        skip_compression: true // Flag para pular compressao adicional na API
      }

      const result = await generateImage(payload)

      let imageUrl = null

      if (result.output && typeof result.output === 'string') {
        imageUrl = result.output
      } else if (result.output && Array.isArray(result.output) && result.output.length > 0) {
        imageUrl = result.output[0]
      }

      if (!imageUrl) {
        throw new Error('URL da imagem nao encontrada na resposta da API')
      }

      return {
        imageUrl: imageUrl,
        error: null
      }

    } catch (error) {
      console.error(`[FurnitureGeneration] Erro ao gerar ${furnitureName}:`, error.message)
      return {
        imageUrl: null,
        error: error.message || 'Erro desconhecido'
      }
    }
  }

  // Gera todos os looks com moveis selecionados
  async function generateAllFurnitureLooks(generationData) {
    isGenerating.value = true
    results.value = []
    completedCount.value = 0

    const { userPhoto, selectedFurniture } = generationData
    const startTime = Date.now()

    currentStatus.value = 'Processando foto do ambiente...'

    // Para moveis, usamos a foto original do ambiente
    let processedRoomPhoto
    try {
      processedRoomPhoto = await loadImageAsBase64(userPhoto)
    } catch (error) {
      // Se ja for base64, usa direto
      if (userPhoto.startsWith('data:')) {
        processedRoomPhoto = userPhoto
      } else {
        console.error('[FurnitureGeneration] Erro ao processar foto:', error.message)
        isGenerating.value = false
        throw error
      }
    }

    totalCount.value = selectedFurniture.length

    for (let i = 0; i < selectedFurniture.length; i++) {
      const furniture = selectedFurniture[i]
      currentFurnitureName.value = furniture.name
      currentStatus.value = `Posicionando movel ${i + 1}/${selectedFurniture.length}...`

      analytics.trackTryOn('started', {
        cloth_name: furniture.name,
        clothes_count: selectedFurniture.length,
        type: 'furniture'
      })

      try {
        const processedFurnitureImage = await loadImageAsBase64(furniture.aiImage || furniture.displayImage)

        const result = await generateFurnitureLook(
          processedRoomPhoto,
          processedFurnitureImage,
          furniture.name,
          furniture.dimensions // { width, height, depth } em cm
        )

        results.value.push({
          furnitureName: furniture.name,
          imageUrl: result.imageUrl,
          error: result.error
        })

        if (result.error) {
          analytics.trackTryOn('failed', {
            cloth_name: furniture.name,
            error_type: result.error,
            type: 'furniture'
          })
        }

      } catch (error) {
        console.error(`[FurnitureGeneration] Erro com ${furniture.name}:`, error.message)
        results.value.push({
          furnitureName: furniture.name,
          imageUrl: null,
          error: error.message || 'Erro desconhecido'
        })

        analytics.trackTryOn('failed', {
          cloth_name: furniture.name,
          error_type: error.message,
          type: 'furniture'
        })
      }

      completedCount.value++
    }

    isGenerating.value = false
    currentStatus.value = 'Concluido!'

    const successCount = results.value.filter(r => r.imageUrl).length
    const failureCount = results.value.filter(r => r.error).length
    const totalTime = (Date.now() - startTime) / 1000
    analytics.trackTryOn('completed', {
      success_count: successCount,
      failure_count: failureCount,
      time_seconds: Math.round(totalTime),
      type: 'furniture'
    })

    return results.value
  }

  // Baixa imagem gerada
  async function downloadImage(imageUrl, furnitureName) {
    try {
      const response = await fetch(imageUrl)
      const blob = await response.blob()

      const blobUrl = window.URL.createObjectURL(blob)

      const link = document.createElement('a')
      link.href = blobUrl
      link.download = `movel-${furnitureName.replace(/\s+/g, '-').toLowerCase()}.png`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      window.URL.revokeObjectURL(blobUrl)
    } catch (error) {
      console.error('[FurnitureGeneration] Erro ao baixar:', error.message)
      throw error
    }
  }

  return {
    isGenerating,
    currentStatus,
    currentFurnitureName,
    results,
    completedCount,
    totalCount,
    progress,
    generateAllFurnitureLooks,
    downloadImage
  }
}
