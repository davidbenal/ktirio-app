// Valida variaveis de ambiente
const USE_GEMINI = import.meta.env.VITE_GEMINI_API_KEY
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY
const MAX_RETRIES = 5
const RETRY_DELAY_MS = 2000

// Configuracoes de compressao
const MAX_IMAGE_WIDTH = 896
const MAX_IMAGE_HEIGHT = 896
const IMAGE_QUALITY = 0.95

// Comprime imagem base64
export async function compressBase64Image(base64String, maxWidth = 1024, maxHeight = 1024, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const img = new Image()

    img.onload = () => {
      let width = img.width
      let height = img.height

      // Redimensiona mantendo proporcao
      if (width > maxWidth || height > maxHeight) {
        const aspectRatio = width / height

        if (width > height) {
          width = maxWidth
          height = width / aspectRatio
        } else {
          height = maxHeight
          width = height * aspectRatio
        }
      }

      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height

      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0, width, height)

      const compressedBase64 = canvas.toDataURL('image/jpeg', quality)
      resolve(compressedBase64)
    }

    img.onerror = (error) => {
      reject(new Error('Erro ao comprimir imagem: ' + error))
    }

    img.src = base64String
  })
}

// Converte base64 para Blob
function base64ToBlob(base64String) {
  const base64Data = base64String.replace(/^data:image\/\w+;base64,/, '')
  const byteCharacters = atob(base64Data)
  const byteNumbers = new Array(byteCharacters.length)

  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i)
  }

  const byteArray = new Uint8Array(byteNumbers)
  const mimeType = base64String.match(/data:(image\/[a-z]+);base64,/)?.[1] || 'image/jpeg'

  return new Blob([byteArray], { type: mimeType })
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

// Verifica se erro permite retry
function isRetryableError(errorText) {
  return errorText.includes('sensitive') ||
    errorText.includes('E005') ||
    errorText.includes('flagged') ||
    errorText.includes('E004') ||
    errorText.includes('temporarily unavailable') ||
    errorText.includes('No image content found in response') ||
    errorText.includes('Prediction failed') ||
    errorText.includes('Falha ao processar com Nano-Banana')
}

// Gera imagem via Nano-Banana API
export async function generateWithNanoBanana(payload) {
  let lastError = null

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const formData = new FormData()
      formData.append('prompt', payload.prompt)

      if (payload.image_input && Array.isArray(payload.image_input)) {
        let imagesToSend

        // Se skip_compression = true, usa imagens ja pre-comprimidas
        if (payload.skip_compression) {
          imagesToSend = payload.image_input
        } else {
          // Compressao padrao
          imagesToSend = await Promise.all(
            payload.image_input.map(base64Image =>
              compressBase64Image(base64Image, MAX_IMAGE_WIDTH, MAX_IMAGE_HEIGHT, IMAGE_QUALITY)
            )
          )
        }

        imagesToSend.forEach((base64Image, index) => {
          const blob = base64ToBlob(base64Image)
          formData.append('images', blob, `image-${index + 1}.jpg`)
        })
      }

      if (payload.aspect_ratio) {
        formData.append('aspect_ratio', payload.aspect_ratio)
      }
      if (payload.output_format) {
        formData.append('output_format', payload.output_format)
      }
      if (payload.quality) {
        formData.append('quality', payload.quality)
      }
      if (payload.strength) {
        formData.append('strength', payload.strength)
      }
      if (payload.strength) {
        formData.append('strength', payload.strength)
      }

      const response = await fetch(`${API_BASE_URL}/nano-banana-pro`, {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        let errorDetails = response.statusText
        try {
          const errorData = await response.json()
          errorDetails = errorData.error || errorData.message || JSON.stringify(errorData)
        } catch (e) {
          const errorText = await response.text()
          if (errorText) errorDetails = errorText
        }

        if (isRetryableError(errorDetails) && attempt < MAX_RETRIES) {
          lastError = new Error(`Erro na API (${response.status}): ${errorDetails}`)
          await sleep(RETRY_DELAY_MS)
          continue
        }

        throw new Error(`Erro na API (${response.status}): ${errorDetails}`)
      }

      const data = await response.json()

      if (!data.success) {
        const errorMessage = data.error || 'Erro ao gerar imagem'

        if (isRetryableError(errorMessage) && attempt < MAX_RETRIES) {
          lastError = new Error(errorMessage)
          await sleep(RETRY_DELAY_MS)
          continue
        }

        throw new Error(errorMessage)
      }

      return {
        output: data.data.output,
        prompt: data.data.prompt,
        aspect_ratio: data.data.aspect_ratio,
        output_format: data.data.output_format
      }

    } catch (error) {
      if (attempt === MAX_RETRIES) {
        console.error(`[API] Falha apos ${MAX_RETRIES} tentativas`)
        throw lastError || error
      }

      if (!isRetryableError(error.message)) {
        throw error
      }

      lastError = error
      await sleep(RETRY_DELAY_MS)
    }
  }

  throw lastError || new Error('Erro desconhecido apos multiplas tentativas')
}

// Converte base64 para formato esperado pelo Gemini
function base64ToGeminiFormat(base64String) {
  const base64Data = base64String.replace(/^data:image\/\w+;base64,/, '')
  const mimeType = base64String.match(/data:(image\/[a-z]+);base64,/)?.[1] || 'image/jpeg'

  return {
    inlineData: {
      mimeType: mimeType,
      data: base64Data
    }
  }
}

// Analisa imagem com Gemini Vision
export async function analyzeImageWithGemini(base64Image, prompt) {
  try {
    const parts = [
      base64ToGeminiFormat(base64Image),
      { text: prompt + " \n\nAnswer concisely." }
    ]

    const requestBody = {
      contents: [{ parts }]
    }

    // Usando Gemini 1.5 Flash para analise rapida
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      }
    )

    if (!response.ok) throw new Error('Falha na analise da imagem')

    const data = await response.json()
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "Improved lighting and texture"

  } catch (error) {
    console.warn("Analyze error:", error)
    return "Professional 4k quality" // Fallback
  }
}

// Planeja variações com Gemini
export async function planVariationsWithGemini(promptText, count, base64Image) {
  try {
    const fullPrompt = `
        User Request: "${promptText}".
        Target Count: ${count} images.
        
        CRITICAL TASK: Convert the user's request into exactly ${count} distinct generation plans.
        
        You must determine the optimal "Transformation Strength" (0.1 to 1.0) for each image.
        - LOW (0.3 - 0.5): modifying small details (e.g. "add a vase", "change cushion color"). Keeps original structure/lighting perfectly.
        - HIGH (0.75 - 0.95): changing large surfaces (e.g. "change wall color", "different floor", "day to night"). Risk of changing structure but necessary for big changes.
        - EXTREME (1.0): Completely new image (avoid unless asked).
        
        RULES:
        1. OUTPUT FORMAT: JSON Array of objects: { "prompt": "string", "strength": number }
        2. NO ACTIONS in prompt: Use strict State-Based descriptions ("A photo of...").
        3. STRENGTH: Be precise. If the user wants to change a WALL COLOR, use high strength (0.85). If just a style tweak, 0.6.
        
        Example Input: "Paint the walls blue" (Count 1)
        Example Output: [{ "prompt": "A professional photo of a modern room with deep navy blue walls", "strength": 0.85 }]

        Example Input: "Add a plant" (Count 1)
        Example Output: [{ "prompt": "A professional photo of a room with a large indoor pot plant in the corner", "strength": 0.45 }]
        
        Output ONLY the JSON array.
        `

    const parts = [
      { text: fullPrompt }
    ]

    if (base64Image) {
      parts.unshift(base64ToGeminiFormat(base64Image))
    }

    const requestBody = {
      contents: [{ parts }],
      generationConfig: {
        responseMimeType: "application/json"
      }
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      }
    )

    if (!response.ok) throw new Error('Planning failed')

    const data = await response.json()
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text

    if (!text) throw new Error('No plan text returned')

    const plan = JSON.parse(text)
    if (Array.isArray(plan)) {
      // Fill if shorter
      while (plan.length < count) plan.push({ prompt: promptText, strength: 0.75 })
      return plan.slice(0, count)
    }
    return Array(count).fill({ prompt: promptText, strength: 0.75 })

  } catch (e) {
    console.warn('Planning failed, falling back to raw prompt', e)
    return Array(count).fill({ prompt: promptText, strength: 0.75 })
  }
}

// Gera imagem via Gemini 2.0 Flash Image Generation
async function generateWithGemini(payload) {
  try {
    const { prompt, image_input } = payload

    // Monta o conteúdo com prompt e imagens
    const parts = []

    // Adiciona imagens primeiro (para edição/referência)
    if (image_input && Array.isArray(image_input)) {
      image_input.forEach(base64Image => {
        parts.push(base64ToGeminiFormat(base64Image))
      })
    }

    // Adiciona o prompt por último, com instruções de aspecto se houver
    let finalPrompt = prompt
    if (payload.aspect_ratio) {
      finalPrompt += ` \n\nAspect Ratio: ${payload.aspect_ratio}`
    }
    finalPrompt += ` \n\nOutput ONLY the modified image. Do not describe. High resolution, 2k, photorealistic, sharp details.`

    parts.push({ text: finalPrompt })

    const requestBody = {
      contents: [{
        parts: parts
      }],
      generationConfig: {
        responseModalities: ["image", "text"],
        temperature: 1,
        topK: 40,
        topP: 0.95
      }
    }

    console.log('[Gemini] Gerando imagem com Gemini 3 Pro...')

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-image-preview:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      }
    )

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(`Erro Gemini API (${response.status}): ${JSON.stringify(errorData)}`)
    }

    const data = await response.json()
    console.log('[Gemini] Resposta recebida:', data)

    // Extrai imagem da resposta - pode estar em diferentes partes
    const parts_response = data.candidates?.[0]?.content?.parts || []

    for (const part of parts_response) {
      if (part.inlineData?.data) {
        const imageData = part.inlineData.data
        const mimeType = part.inlineData.mimeType || 'image/png'
        const base64Image = `data:${mimeType};base64,${imageData}`

        console.log('[Gemini] Imagem gerada com sucesso!')
        return {
          output: base64Image,
          prompt: prompt
        }
      }
    }

    // Se não encontrou imagem, mostra o texto da resposta para debug
    const textResponse = parts_response.find(p => p.text)?.text
    console.error('[Gemini] Resposta sem imagem:', textResponse)
    throw new Error(textResponse || 'Nenhuma imagem gerada na resposta do Gemini')

  } catch (error) {
    console.error('[Gemini] Erro:', error)
    throw error
  }
}

// Função principal que escolhe entre Gemini ou Nano-Banana
export async function generateImage(payload) {
  if (USE_GEMINI) {
    return await generateWithGemini(payload)
  } else {
    return await generateWithNanoBanana(payload)
  }
}
