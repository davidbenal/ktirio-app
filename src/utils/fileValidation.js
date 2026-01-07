// Validacao de arquivos de imagem

// Valida arquivo antes do upload
export function validateImageFile(file) {
  const errors = []

  if (!file || !(file instanceof File)) {
    errors.push('Nenhum arquivo selecionado')
    return { valid: false, errors }
  }

  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
  if (!allowedTypes.includes(file.type.toLowerCase())) {
    errors.push('Formato nao suportado. Use JPG, PNG ou WebP')
  }

  const maxSize = 20 * 1024 * 1024
  if (file.size > maxSize) {
    const sizeMB = (file.size / (1024 * 1024)).toFixed(1)
    errors.push(`Imagem muito grande (${sizeMB}MB). Maximo: 20MB`)
  }

  const minSize = 512
  if (file.size < minSize) {
    errors.push('Arquivo muito pequeno. Pode estar corrompido')
  }

  return {
    valid: errors.length === 0,
    errors
  }
}

// Valida dimensoes da imagem
export async function validateImageDimensions(file) {
  return new Promise((resolve) => {
    const img = new Image()
    const url = URL.createObjectURL(file)

    img.onload = () => {
      URL.revokeObjectURL(url)

      const errors = []

      if (img.width < 150 || img.height < 150) {
        errors.push('Imagem muito pequena. Minimo: 150x150 pixels')
      }

      if (img.width > 8000 || img.height > 8000) {
        console.warn('[Validacao] Imagem muito grande, pode demorar para processar')
      }

      resolve({
        valid: errors.length === 0,
        errors,
        width: img.width,
        height: img.height
      })
    }

    img.onerror = () => {
      URL.revokeObjectURL(url)
      resolve({
        valid: false,
        errors: ['Nao foi possivel ler a imagem. Arquivo corrompido?'],
        width: 0,
        height: 0
      })
    }

    img.src = url
  })
}

// Validacao completa de imagem
export async function validateImage(file) {
  const fileValidation = validateImageFile(file)
  if (!fileValidation.valid) {
    return fileValidation
  }

  const dimensionsValidation = await validateImageDimensions(file)
  return dimensionsValidation
}

// Formata erros para exibicao
export function formatValidationErrors(errors) {
  if (!errors || errors.length === 0) {
    return ''
  }

  if (errors.length === 1) {
    return errors[0]
  }

  return errors.join('\n• ')
}
