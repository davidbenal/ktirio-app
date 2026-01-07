import { ref, computed } from 'vue'
import { generateImage, compressBase64Image } from '@/utils/api'
import { useAnalytics } from '@/composables/useAnalytics'

const MAX_WIDTH = 2048
const MAX_HEIGHT = 2048
const IMAGE_QUALITY = 0.92

export function useVariationsGeneration() {
    const analytics = useAnalytics('variations')

    const isGenerating = ref(false)
    const currentStatus = ref('')
    const results = ref([])
    const completedCount = ref(0)
    const totalCount = ref(0)

    // Load image as base64
    async function loadImageAsBase64(imagePath) {
        if (imagePath.startsWith('data:')) return imagePath

        // Check if it is a url
        if (imagePath.startsWith('http') || imagePath.startsWith('blob:')) {
            return new Promise((resolve, reject) => {
                const img = new Image()
                img.crossOrigin = 'anonymous'
                img.onload = () => {
                    const canvas = document.createElement('canvas')
                    canvas.width = img.width
                    canvas.height = img.height
                    const ctx = canvas.getContext('2d')
                    ctx.drawImage(img, 0, 0)
                    resolve(canvas.toDataURL('image/png'))
                }
                img.onerror = reject
                img.src = imagePath
            })
        }
        return imagePath
    }

    async function generateSingleVariation(originalImageBase64, planItem, options, index, enhancementPrompt = "") {
        try {
            // Destructure plan item
            const specificPrompt = typeof planItem === 'object' ? planItem.prompt : planItem
            const strength = typeof planItem === 'object' ? planItem.strength : 0.75

            // Construct prompt
            let fullPrompt = ""

            // Use the specific planned prompt - purely state based now
            if (specificPrompt) {
                fullPrompt += `${specificPrompt}. `
            } else {
                fullPrompt += "High quality real estate photography. "
            }

            // STRICT Structural Constraints
            fullPrompt += `Maintain the exact camera angle, perspective, and room structure. Do not zoom in or out. `
            fullPrompt += `Keep all structural elements unchanged unless explicitly asked to modify them. `
            fullPrompt += `Output a SINGLE view. Do not create a split screen. Do not create a collage. Do not show multiple options in one image. `

            if (options.autoEnhance) {
                fullPrompt += "Professional interior design photography, 4k, architectural digest style. "
                if (enhancementPrompt) {
                    fullPrompt += `Visual improvements: ${enhancementPrompt}. `
                }
            }

            // Force "No Zoom" constraint always since zoom option is removed
            fullPrompt += "Do not crop. Do not zoom. Keep the original field of view. "

            // Prepare Payload
            const compressedImage = await compressBase64Image(originalImageBase64, MAX_WIDTH, MAX_HEIGHT, IMAGE_QUALITY)

            const payload = {
                prompt: fullPrompt,
                image_input: [compressedImage],
                output_format: 'png',
                skip_compression: true,
                strength: strength // Dynamic strength from planner
            }

            if (options.autoEnhance) {
                payload.quality = '4k'
            }

            const result = await generateImage(payload)

            let imageUrl = null
            if (result.output && typeof result.output === 'string') {
                imageUrl = result.output
            } else if (result.output && Array.isArray(result.output) && result.output.length > 0) {
                imageUrl = result.output[0]
            }

            if (!imageUrl) throw new Error('No image returned')

            return {
                id: Date.now() + index,
                imageUrl: imageUrl,
                promptUsed: fullPrompt,
                userPrompt: specificPrompt, // Store the specific planned prompt
                error: null
            }

        } catch (error) {
            console.error("Variation generation error:", error)
            return {
                id: Date.now() + index,
                imageUrl: null,
                promptUsed: '',
                userPrompt: typeof planItem === 'string' ? planItem : planItem?.prompt,
                error: error.message || 'Unknown error'
            }
        }
    }

    // Modified to accept a specific base image (sourceImage) and a specific prompt
    async function generateVariations(sourceImage, promptText, options) {
        isGenerating.value = true
        const count = options.count || 1
        totalCount.value = count
        completedCount.value = 0

        currentStatus.value = 'Using AI to plan variations...'
        let plannedItems = []

        try {
            const base64Image = await loadImageAsBase64(sourceImage)

            // Step 1: Plan Prompts
            try {
                plannedItems = await planVariationsWithGemini(promptText, count, base64Image)
            } catch (e) {
                console.warn("Planning failed, using raw prompt", e)
                plannedItems = Array(count).fill({ prompt: promptText, strength: 0.75 })
            }

            // Step 2: Auto Enhance Analysis (Optional)
            let improvements = ""
            if (options.autoEnhance) {
                currentStatus.value = 'Analyzing image for improvements...'
                try {
                    improvements = await analyzeImageWithGemini(base64Image, "Analyze this real estate photo. Identify 3 key specific areas that can be improved to make it look like a 4k professional magazine photo (e.g. lighting, texture, clarity). Output ONLY the 3 improvements as a comma separated list.")
                } catch (e) {
                    console.warn("Analysis failed, skipping", e)
                }
            }

            // We run them in parallel
            const promises = []
            for (let i = 0; i < count; i++) {
                const globalIndex = results.value.length + i
                const item = plannedItems[i] || { prompt: promptText, strength: 0.75 }

                promises.push(generateSingleVariation(base64Image, item, options, globalIndex, improvements).then(res => {
                    completedCount.value++
                    results.value.unshift(res) // Add to START
                }))
            }

            currentStatus.value = `Generating ${count} variations...`
            await Promise.all(promises)

        } catch (error) {
            console.error("Global generation error:", error)
        } finally {
            isGenerating.value = false
            currentStatus.value = 'Done'
        }
    }

    function addOriginalToHistory(image) {
        results.value.unshift({
            id: Date.now(),
            imageUrl: image,
            isOriginal: true,
            promptUsed: 'Original'
        })
    }

    async function downloadBatch(indices) {
        for (const index of indices) {
            const item = results.value[index]
            if (item && item.imageUrl) {
                const link = document.createElement('a')
                link.href = item.imageUrl
                link.download = `variation-${index + 1}.png`
                document.body.appendChild(link)
                link.click()
                document.body.removeChild(link)
                await new Promise(r => setTimeout(r, 200))
            }
        }
    }

    return {
        isGenerating,
        currentStatus,
        results,
        generateVariations,
        addOriginalToHistory,
        downloadBatch
    }
}
