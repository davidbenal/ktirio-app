<template>
  <!-- Wrapper que centraliza no desktop e limita largura -->
  <div class="min-h-screen bg-gray-100 flex items-center justify-center">
    <div class="h-screen-safe bg-white flex flex-col overflow-hidden phone-container relative">

      <!-- Botao voltar -->
      <button @click="goBack"
        class="absolute top-[10px] left-[15px] z-50 bg-white p-2 rounded-[40px] shadow-[0px_0px_10.1px_0px_rgba(0,0,0,0.1)] hover:bg-gray-50 transition-all">
        <Icon icon="mdi-light:arrow-left" class="w-4 h-4" />
      </button>

      <!-- Conteudo principal -->
      <main class="flex-1 flex flex-col min-h-0">
        <!-- Titulo e filtros -->
        <div class="flex-none px-6 pt-14 pb-4 bg-white">
          <h1 class="text-xl font-medium text-slate-900 mb-2">Selecione o Movel</h1>
          <p class="text-sm text-gray-600 mb-5">Escolha o movel para visualizar no seu ambiente</p>

          <!-- Filtro de categoria -->
          <div
            v-if="shouldShowCategoryFilter"
            ref="filterContainer"
            class="flex gap-2 overflow-x-auto pb-2 scrollbar-thin cursor-grab active:cursor-grabbing"
            @wheel="handleFilterWheel"
            @mousedown="startDrag"
            @mousemove="onDrag"
            @mouseup="endDrag"
            @mouseleave="endDrag"
          >
            <button v-for="filter in visibleCategoryFilters" :key="filter.value" @click="handleFilterClick(filter.value)" :class="[
              'px-4 py-2 rounded-full font-medium text-xs transition-all flex items-center gap-2 whitespace-nowrap flex-shrink-0',
              selectedCategory === filter.value
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-white text-slate-600 active:scale-95 border border-slate-200'
            ]">
              <Icon :icon="filter.icon" class="w-4 h-4" />
              <span>{{ filter.label }}</span>
              <span v-if="selectedCategory === filter.value" class="bg-white/20 px-2 py-0.5 rounded-full text-xs">
                {{ getCountByCategory(filter.value) }}
              </span>
            </button>
          </div>
        </div>

        <!-- Loading -->
        <div v-if="loading" class="flex-1 flex items-center justify-center px-6 py-20">
          <div class="text-center">
            <div class="w-12 h-12 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-3"></div>
            <p class="text-slate-600 text-sm">Carregando catalogo...</p>
          </div>
        </div>

        <!-- Erro -->
        <div v-else-if="error" class="flex-1 flex items-center justify-center px-6 py-20">
          <div class="text-center max-w-xs animate-fade-in">
            <div class="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Icon icon="mdi:alert-circle" class="w-8 h-8 text-red-600" />
            </div>
            <p class="text-red-700 font-semibold text-base mb-4">{{ error }}</p>
            <button @click="loadFurniture"
              class="bg-blue-600 text-white px-6 py-3 rounded-full font-medium text-sm active:scale-95 transition-transform">
              Tentar Novamente
            </button>
          </div>
        </div>

        <!-- Grid de Moveis -->
        <div v-else class="flex-1 overflow-y-auto no-scrollbar px-6 pb-4">
          <div class="grid grid-cols-2 gap-4 animate-fade-in">
            <div
              v-for="(item, index) in furniture"
              :key="item.id"
              @click="toggleFurniture(item)"
              :style="{ animationDelay: `${index * 50}ms` }"
              :class="[
                'relative bg-white rounded-2xl overflow-hidden cursor-pointer transition-all transform hover:scale-[1.02] animate-fade-in',
                isSelected(item.id)
                  ? 'ring-2 ring-blue-500 shadow-lg'
                  : 'shadow-sm hover:shadow-md border border-slate-100'
              ]"
            >
              <!-- Badge de selecao -->
              <div
                v-if="isSelected(item.id)"
                class="absolute top-2 right-2 z-10 bg-blue-500 rounded-full p-1"
              >
                <Icon icon="mdi:check" class="w-3 h-3 text-white" />
              </div>

              <!-- Imagem -->
              <div class="aspect-[4/3] bg-slate-50 relative overflow-hidden">
                <img
                  :src="item.displayImage"
                  :alt="item.name"
                  class="w-full h-full object-cover"
                  @error="handleImageError"
                />
              </div>

              <!-- Info -->
              <div class="p-3">
                <h3 class="font-medium text-sm text-slate-900 truncate">{{ item.name }}</h3>
                <p v-if="item.brand" class="text-xs text-slate-500 truncate">{{ item.brand }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Botao continuar -->
        <div class="flex-none p-4 bg-white border-t border-slate-200">
          <button @click="goToUpload" :disabled="selectedFurniture.length === 0" :class="[
            'w-full py-4 rounded-full font-medium text-sm transition-all flex items-center justify-center gap-2',
            selectedFurniture.length > 0
              ? 'bg-blue-600 text-white active:scale-95 shadow-lg'
              : 'bg-slate-100 text-slate-400 cursor-not-allowed'
          ]">
            <span>{{ selectedFurniture.length > 0 ? `Continuar (${selectedFurniture.length})` : 'Selecione um movel' }}</span>
            <Icon v-if="selectedFurniture.length > 0" icon="mdi:arrow-right" class="w-5 h-5" />
          </button>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Icon } from '@iconify/vue'
import { useCompanyStore } from '@/stores/companyStore'

const router = useRouter()
const route = useRoute()
const companyStore = useCompanyStore()

function goBack() {
  router.push({ name: 'furniture-company-selection' })
}

const allFurniture = ref([])
const selectedFurniture = ref([])
const loading = ref(true)
const error = ref(null)
const selectedCategory = ref('todos')

// Refs e estado para drag scroll do filtro
const filterContainer = ref(null)
const isDragging = ref(false)
const startX = ref(0)
const scrollLeft = ref(0)

// Scroll horizontal com mouse wheel
function handleFilterWheel(e) {
  if (filterContainer.value) {
    e.preventDefault()
    filterContainer.value.scrollLeft += e.deltaY
  }
}

// Drag para scroll no PC
function startDrag(e) {
  isDragging.value = true
  startX.value = e.pageX - filterContainer.value.offsetLeft
  scrollLeft.value = filterContainer.value.scrollLeft
}

function onDrag(e) {
  if (!isDragging.value) return
  e.preventDefault()
  const x = e.pageX - filterContainer.value.offsetLeft
  const walk = (x - startX.value) * 1.5
  filterContainer.value.scrollLeft = scrollLeft.value - walk
}

function endDrag() {
  isDragging.value = false
}

// Evita selecionar filtro durante drag
function handleFilterClick(value) {
  if (!isDragging.value) {
    selectedCategory.value = value
  }
}

// Opcoes de filtro de categoria (por comodo)
const categoryFilters = [
  { value: 'todos', label: 'Todos', icon: 'mdi:home' },
  { value: 'living', label: 'Sala', icon: 'mdi:sofa' },
  { value: 'kitchen', label: 'Cozinha', icon: 'mdi:fridge' },
  { value: 'bedroom', label: 'Quarto', icon: 'mdi:bed' },
  { value: 'office', label: 'Escritorio', icon: 'mdi:desk' },
  { value: 'bathroom', label: 'Banheiro', icon: 'mdi:shower' }
]

// Moveis filtrados por categoria
const furniture = computed(() => {
  if (selectedCategory.value === 'todos') {
    return allFurniture.value
  }
  return allFurniture.value.filter(item => item.category === selectedCategory.value)
})

// Verifica quantas categorias tem moveis
const availableCategories = computed(() => {
  const categories = categoryFilters.filter(filter => {
    if (filter.value === 'todos') return false
    return getCountByCategory(filter.value) > 0
  })
  return categories
})

// Categorias visiveis no filtro (todos + apenas as que tem itens)
const visibleCategoryFilters = computed(() => {
  const todos = categoryFilters.find(f => f.value === 'todos')
  return [todos, ...availableCategories.value]
})

// Verifica se deve mostrar filtro de categorias
const shouldShowCategoryFilter = computed(() => {
  return availableCategories.value.length > 1
})

// Conta moveis por categoria
function getCountByCategory(category) {
  if (category === 'todos') {
    return allFurniture.value.length
  }
  return allFurniture.value.filter(item => item.category === category).length
}

onMounted(() => {
  // Seta a empresa no store
  companyStore.setCompany(route.params.company)
  loadFurniture()
})

async function loadFurniture() {
  loading.value = true
  error.value = null

  try {
    // Usa caminho dinamico para catalog.json
    const furnitureJsonPath = `${import.meta.env.BASE_URL}private/furniture/${companyStore.companyName}/catalog.json`
    const response = await fetch(furnitureJsonPath)
    if (!response.ok) {
      throw new Error('Erro ao carregar lista de moveis')
    }
    const furnitureData = await response.json()

    // Atualiza caminhos das imagens
    allFurniture.value = furnitureData.map(item => {
      const imagePath = `${import.meta.env.BASE_URL}private/furniture/${companyStore.companyName}/${item.displayImage}`
      return {
        ...item,
        displayImage: imagePath,
        aiImage: imagePath
      }
    })

    // Seleciona automaticamente se houver apenas uma categoria
    if (availableCategories.value.length === 1) {
      selectedCategory.value = availableCategories.value[0].value
    }
  } catch (err) {
    console.error('Erro ao carregar moveis:', err)
    error.value = `Nao foi possivel carregar os moveis da loja ${companyStore.companyName}. Verifique se as imagens estao na pasta public/private/furniture/${companyStore.companyName}/`
  } finally {
    loading.value = false
  }
}

function isSelected(furnitureId) {
  return selectedFurniture.value.some(f => f.id === furnitureId)
}

function toggleFurniture(item) {
  const index = selectedFurniture.value.findIndex(f => f.id === item.id)

  if (index > -1) {
    selectedFurniture.value.splice(index, 1)
  } else {
    selectedFurniture.value.push(item)
  }
}

function handleImageError(event) {
  event.target.style.display = 'none'
}

function goToUpload() {
  if (selectedFurniture.value.length === 0) {
    return
  }

  // Salva moveis selecionados no localStorage
  localStorage.setItem('selectedFurniture', JSON.stringify(selectedFurniture.value))

  // Navega para pagina de instrucoes
  router.push({
    name: 'furniture-instructions',
    params: { company: route.params.company }
  })
}
</script>

<style scoped>
@keyframes fade-in {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

.animate-fade-in {
  animation: fade-in 0.6s ease-out;
}

/* Esconde scrollbar Chrome, Safari e Opera */
.no-scrollbar::-webkit-scrollbar {
  display: none;
}

/* Esconde scrollbar IE, Edge e Firefox */
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

/* Scrollbar fina para filtros */
.scrollbar-thin {
  scrollbar-width: thin;
  scrollbar-color: #cbd5e1 transparent;
}

.scrollbar-thin::-webkit-scrollbar {
  height: 4px;
}

.scrollbar-thin::-webkit-scrollbar-track {
  background: transparent;
}

.scrollbar-thin::-webkit-scrollbar-thumb {
  background-color: #cbd5e1;
  border-radius: 2px;
}

.scrollbar-thin::-webkit-scrollbar-thumb:hover {
  background-color: #94a3b8;
}
</style>
