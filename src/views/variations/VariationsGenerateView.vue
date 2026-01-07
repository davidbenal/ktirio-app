<template>
  <div class="min-h-screen bg-gray-100 flex items-center justify-center">
    <div class="h-screen-safe bg-white flex flex-col overflow-hidden relative phone-container w-full max-w-md mx-auto shadow-2xl">
      
      <!-- MODE: UPLOAD -->
      <div v-if="!hasImage" class="flex-1 flex flex-col h-full">
         <CloseButton variant="simple" position="top-right" size="base" icon="mdi:close" @click="goBack" />
         
         <div class="flex-1 flex flex-col px-6 min-h-0 overflow-y-auto pt-8">
            <h1 class="text-base font-bold text-black uppercase mb-1">Gerador de Variações</h1>
            <p class="text-gray-500 text-sm font-light mb-8">Crie novas versões a partir de uma foto.</p>
            
            <div class="w-[200px] h-[200px] mx-auto relative mb-8">
               <div class="w-full h-full bg-gray-50 rounded-2xl flex items-center justify-center border border-gray-100">
                  <Icon icon="mdi:image-multiple-outline" class="text-gray-400 text-[80px]" />
               </div>
            </div>

             <div class="flex flex-col gap-4 px-2 mb-6">
               <div class="flex gap-3 items-start">
                 <div class="flex-shrink-0 w-7 h-7 bg-black text-white rounded-full flex items-center justify-center"><IconImage :size="16" color="white" class="w-4 h-4" /></div>
                 <p class="text-black text-sm font-light"><span class="font-bold">Selecione uma foto</span> do ambiente.</p>
               </div>
               <div class="flex gap-3 items-start">
                 <div class="flex-shrink-0 w-7 h-7 bg-black text-white rounded-full flex items-center justify-center"><IconMagic :size="16" color="white" class="w-4 h-4" /></div>
                 <p class="text-black text-sm font-light"><span class="font-bold">Descreva</span> a mudança e gere variações.</p>
               </div>
            </div>
         </div>

         <div class="flex-none space-y-2 px-4 pt-2 pb-4 bg-white/95 backdrop-blur-sm z-10 w-full mb-6">
            <button @click="selectPhoto" class="w-full h-[42px] font-bold rounded-[40px] flex items-center justify-center gap-2 text-sm bg-black text-white hover:bg-gray-800 active:scale-95 shadow-md transition-all">
               <IconImage :size="16" color="white" class="w-4 h-4" /> Selecionar Foto
            </button>
            <button @click="takePhoto" class="w-full h-[42px] font-normal rounded-[40px] flex items-center justify-center gap-2 text-sm border bg-white text-black border-gray-200 hover:bg-gray-50 active:scale-95 transition-all">
               <IconCamera :size="16" color="#1E1E1E" class="w-4 h-4" /> Tirar Foto
            </button>
            <div class="pt-1 flex justify-center"><PoweredByKtirio size="sm" /></div>
         </div>
      </div>

       <!-- MODE: EDITOR / RESULTS -->
       <div v-else class="flex-1 flex flex-col h-full relative bg-gray-50">
           
           <!-- LOADING OVERLAY -->
           <div v-if="isGenerating" class="absolute inset-0 z-50 bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center">
               <Icon icon="eos-icons:loading" class="w-12 h-12 text-black mb-4 animate-spin" />
               <p class="text-gray-600 font-medium animate-pulse">{{ currentStatus }}</p>
           </div>
           
           <!-- CONFIRMATION MODAL -->
       <div v-if="showConfirmation" class="absolute inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
           <div class="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl space-y-4">
               <div class="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto text-black mb-2">
                   <Icon icon="mdi:alert-circle-outline" class="w-7 h-7" />
               </div>
               <h3 class="text-lg font-bold text-center text-black">Confirmar Quantidade?</h3>
               <p class="text-sm text-gray-500 text-center">
                   Você pediu <strong>{{ detectedQty }} variações</strong> no texto, mas selecionou apenas <strong>{{ config.count }}</strong>.
               </p>
               <div class="flex flex-col gap-2 pt-2">
                   <button @click="confirmQty(true)" class="w-full py-3 bg-black text-white rounded-xl font-bold text-sm active:scale-95 transition-transform hover:bg-gray-900 shadow-lg">
                       Gerar {{ detectedQty }} Imagens
                   </button>
                   <button @click="confirmQty(false)" class="w-full py-3 bg-gray-50 text-gray-700 rounded-xl font-medium text-sm hover:bg-gray-100 active:scale-95 transition-transform border border-gray-100">
                       Manter {{ config.count }} Imagem(s)
                   </button>
               </div>
           </div>
       </div>
           <!-- TOP: HEADER -->
           <div class="h-14 flex items-center justify-between px-4 bg-white border-b border-gray-100 z-20 shadow-sm shrink-0">
               <button @click="resetFlow" class="p-2 -ml-2 text-gray-400 hover:text-black transition-colors"><Icon icon="mdi:arrow-left" class="w-6 h-6" /></button>
               <span class="font-bold text-sm text-black">EDITOR</span>
               <div class="w-8"></div>
           </div>

           <!-- TOP: HISTORY SLIDER -->
           <div class="h-24 bg-white border-b border-gray-100 flex items-center px-4 gap-3 z-10 shrink-0">
               <!-- Fixed Original Image -->
               <div 
                   v-if="originalHistoryItem"
                   @click="selectResult(originalHistoryIndex)"
                   :class="['w-16 h-16 rounded-lg overflow-hidden border-2 transition-all flex-none relative cursor-pointer', selectedIndex === originalHistoryIndex ? 'border-black ring-2 ring-gray-100 scale-105' : 'border-gray-100 opacity-60 hover:opacity-100']"
               >
                   <img :src="originalHistoryItem.imageUrl" class="w-full h-full object-cover" />
                   <div class="absolute bottom-0 left-0 right-0 bg-black/60 text-[8px] text-white text-center py-0.5 font-medium">Original</div>
               </div>
               
               <!-- Separator -->
               <div class="w-px h-10 bg-gray-200 flex-none mx-1"></div>

               <!-- Scrollable Generated Results -->
               <div class="flex-1 overflow-x-auto flex gap-3 h-full items-center hide-scrollbar pr-2">
                   <div 
                       v-for="(item, idx) in generatedResults" 
                       :key="item.id || idx"
                       @click="selectResultByItem(item)"
                       :class="['w-16 h-16 rounded-lg overflow-hidden border-2 transition-all flex-none relative cursor-pointer', selectedIndex === results.indexOf(item) ? 'border-black ring-2 ring-gray-100 scale-105' : 'border-gray-100 opacity-60 hover:opacity-100']"
                   >
                       <img :src="item.imageUrl" class="w-full h-full object-cover" />
                   </div>
               </div>
           </div>

           <!-- CENTER: MAIN IMAGE -->
           <div class="flex-1 relative bg-gray-100 overflow-hidden flex items-center justify-center">
               <img v-if="currentImage" :src="currentImage" class="max-w-full max-h-full object-contain shadow-sm" />
               
               <!-- FLOATING ACTIONS -->
               <!-- Donwload -->
                <button 
                  v-if="!currentIsOriginal" 
                  @click="downloadCurrent"
                  class="absolute top-4 right-4 bg-white/90 backdrop-blur rounded-full p-2.5 shadow-md active:scale-95 text-gray-700 hover:text-black border border-gray-100 transition-all"
                >
                  <Icon icon="mdi:download" class="w-5 h-5" />
                </button>
           </div>

           <!-- BOTTOM: CONTROLS -->
           <div class="bg-white p-4 pb-6 rounded-t-3xl shadow-[0_-4px_30px_rgba(0,0,0,0.03)] z-20 shrink-0">
               
               <div class="flex items-center gap-3 mb-4">
                   <!-- COUNT SELECTOR -->
                   <div class="flex items-center bg-gray-100 rounded-full p-1 h-10 border border-gray-100">
                       <button 
                         v-for="n in [1, 2, 3, 4]" :key="n"
                         @click="config.count = n"
                         :class="['w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all', config.count === n ? 'bg-white text-black shadow-sm ring-1 ring-black/5' : 'text-gray-400 hover:text-gray-600']"
                       >{{ n }}</button>
                   </div>
                   
                   <!-- ENHANCE TOGGLE -->
                   <button 
                     @click="config.autoEnhance = !config.autoEnhance"
                     :class="['h-10 px-4 rounded-full flex items-center gap-1.5 text-xs font-bold transition-all border', config.autoEnhance ? 'bg-black text-white border-black shadow-md' : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300']"
                   >
                     <Icon icon="mdi:magic-staff" :class="['w-4 h-4', config.autoEnhance ? 'text-white' : 'text-gray-400']" />
                     {{ config.autoEnhance ? 'Auto Enhance ON' : 'Enhance' }}
                   </button>
               </div>

               <!-- INPUT ROW -->
               <div class="flex gap-2 relative">
                   <div class="flex-1 relative">
                       <textarea 
                         v-model="promptInput" 
                         placeholder="O que você quer mudar?" 
                         class="w-full bg-gray-50 border border-gray-200 rounded-[24px] pl-5 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-gray-300 resize-none h-[50px] leading-tight flex items-center pt-3.5 transition-all placeholder:text-gray-400"
                         @keyup.enter.prevent="handleGenerate"
                       ></textarea>
                   </div>
                   
                   <button 
                     @click="handleGenerate" 
                     :disabled="isGenerating || !promptInput.trim()"
                     class="w-[50px] h-[50px] bg-black text-white rounded-full flex items-center justify-center hover:bg-gray-800 disabled:bg-gray-100 disabled:text-gray-300 shadow-lg active:scale-95 transition-all"
                   >
                       <Icon icon="mdi:send" class="w-5 h-5 ml-0.5" />
                   </button>
               </div>

           </div>

       </div>

      <!-- UTILS -->
      <input type="file" ref="fileInput" class="hidden" accept="image/*" @change="handleFileSelect" />
      <CameraModal :isOpen="isCameraModalOpen" @close="isCameraModalOpen = false" @capture="handleCameraCapture" />

    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Icon } from '@iconify/vue'
import CloseButton from '@/components/ui/CloseButton.vue'
import PoweredByKtirio from '@/components/ui/PoweredByKtirio.vue'
import CameraModal from '@/components/ui/CameraModal.vue'
import { IconImage, IconCamera, IconMagic } from '@/components/icons'
import { useVariationsGeneration } from '@/composables/useVariationsGeneration'

const router = useRouter()
const { isGenerating, currentStatus, results, generateVariations, addOriginalToHistory, downloadBatch } = useVariationsGeneration()

// State
const hasImage = ref(false)
const fileInput = ref(null)
const isCameraModalOpen = ref(false)
const selectedIndex = ref(0)
const promptInput = ref('')

const config = ref({
    count: 1,
    autoEnhance: false
})

const originalHistoryItem = computed(() => results.value.find(r => r.isOriginal))
const originalHistoryIndex = computed(() => results.value.findIndex(r => r.isOriginal))
const generatedResults = computed(() => results.value.filter(r => !r.isOriginal))
// Since we display original separately, we need to map the generated index back to the main results array
// But wait, the main results array order is changing (unshift). 
// Actually, `results` has everything. 
// If we filter, `generatedResults` indices don't match `results` indices.
// We need to find the correct index in `results` when clicking a generated item.
// A simpler way: The generated items are just `results` excluding the one with `isOriginal`.
// The `generatedStartIndex` logic in template implies we know the offset. 
// BUT `unshift` puts new items at 0. Original moves down?
// `addOriginalToHistory` unshifts. So original is at 0 initially.
// New generations also `unshift`. So original gets pushed to the end or middle?
// Actually `results.value.unshift(res)` means new items go to 0. Original goes to index 1, 2...
// So Original is NOT always at a specific place if we mix them.
// Let's look at `addOriginalToHistory`: `results.value.unshift`. 
// If we generate, we `unshift`.
// So original is likely at the END if we added it once and then kept unshifting new ones? 
// No, we add original first. Then we unshift 1, 2. Original is at 2.
// The user wants original fixed.
// So: `originalHistoryItem` finds it wherever it is.
// `generatedResults` are the rest.
// For the `selectResult` logic, we need the actual index in `results`.
// So in the v-for, we can iterate over `results` but filter in template? No v-for with v-if is bad practice.
// Better: computed `displayList` which is tuples?
// Or just iterate `results` and if it's original skip it?
// The Template change I made assumes `generatedResults` calculation.
// Let's implement `generatedStartIndex` helper or similar.
// Actually, using the ID to find the index is safer than relying on mismatched array indices.

function selectResult(idx) {
    selectedIndex.value = idx
}

// Helper to find actual index for generated items
const generatedStartIndex = computed(() => 0) // Placeholder if we need offsets, but better to use method below

function selectResultByItem(item) {
   const idx = results.value.indexOf(item)
   if (idx !== -1) selectedIndex.value = idx
}

const currentImage = computed(() => results.value[selectedIndex.value]?.imageUrl)
const currentIsOriginal = computed(() => results.value[selectedIndex.value]?.isOriginal)

// Actions
function selectPhoto() { fileInput.value?.click() }
function takePhoto() { 
    if (window.innerWidth < 1024) fileInput.value?.click(); 
    else isCameraModalOpen.value = true; 
}
function handleFileSelect(e) { if(e.target.files[0]) processFile(e.target.files[0]) }
function handleCameraCapture(f) { if(f) processFile(f); isCameraModalOpen.value = false }

function processFile(file) {
    const reader = new FileReader()
    reader.onload = (e) => {
        results.value = [] // clear previous
        addOriginalToHistory(e.target.result)
        hasImage.value = true
        selectedIndex.value = 0
    }
    reader.readAsDataURL(file)
}

// Updated Select Result to handle the split view
function selectResultFromGenerated(item) {
    const idx = results.value.indexOf(item)
    if (idx !== -1) selectedIndex.value = idx
}


const showConfirmation = ref(false)
const detectedQty = ref(0)
const pendingPrompt = ref('')

async function handleGenerate() {
    if (!promptInput.value.trim()) return
    
    // Parse Qty from Text
    const text = promptInput.value.toLowerCase()
    let detected = null
    if (text.includes('duas') || text.includes(' 2 ') || text.includes('dois')) detected = 2
    if (text.includes('tres') || text.includes('três') || text.includes(' 3 ')) detected = 3
    if (text.includes('quatro') || text.includes(' 4 ')) detected = 4
    
    // Validar se usuario pediu mais do que configurado
    if (detected && detected > config.value.count) {
        detectedQty.value = detected
        showConfirmation.value = true
        return
    }

    await executeGeneration()
}

function confirmQty(shouldUpdate) {
    if (shouldUpdate) {
        config.value.count = detectedQty.value
    }
    showConfirmation.value = false
    executeGeneration()
}

async function executeGeneration() {
    const source = results.value[selectedIndex.value]?.imageUrl
    if (!source) return
    
    await generateVariations(source, promptInput.value, config.value)
    // Select the first new result (at index 0)
    selectedIndex.value = 0
    promptInput.value = '' 
}

function downloadCurrent() {
    if (selectedIndex.value >= 0) downloadBatch([selectedIndex.value])
}

function resetFlow() {
    if (confirm('Voltar ao início? Todas as variações serão perdidas.')) {
        hasImage.value = false
        results.value = []
        promptInput.value = ''
    }
}

function goBack() { router.push('/') }
</script>

<style scoped>
.hide-scrollbar::-webkit-scrollbar { display: none; }
.hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
</style>
