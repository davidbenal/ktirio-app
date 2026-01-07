// Carrega imagem a partir de URL
export function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = url
  })
}

/**
 * Comprime uma imagem para reduzir o tamanho do base64
 * @param {File|Blob} file - Arquivo de imagem
 * @param {Object} options - Opções de compressão
 * @param {number} options.maxWidth - Largura máxima (default: 1024)
 * @param {number} options.maxHeight - Altura máxima (default: 1024)
 * @param {number} options.quality - Qualidade JPEG 0-1 (default: 0.8)
 * @returns {Promise<string>} - Base64 da imagem comprimida
 */
export function compressImage(file, options = {}) {
  const {
    maxWidth = 1024,
    maxHeight = 1024,
    quality = 0.8
  } = options

  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      const img = new Image()

      img.onload = () => {
        // Calcula novas dimensões mantendo proporção
        let { width, height } = img

        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height)
          width = Math.round(width * ratio)
          height = Math.round(height * ratio)
        }

        // Cria canvas e desenha imagem redimensionada
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height

        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, width, height)

        // Converte para JPEG com compressão
        const compressedBase64 = canvas.toDataURL('image/jpeg', quality)

        resolve(compressedBase64)
      }

      img.onerror = () => reject(new Error('Erro ao carregar imagem'))
      img.src = e.target.result
    }

    reader.onerror = () => reject(new Error('Erro ao ler arquivo'))
    reader.readAsDataURL(file)
  })
}
