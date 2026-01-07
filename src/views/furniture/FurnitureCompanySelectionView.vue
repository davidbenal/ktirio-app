<template>
  <!-- Wrapper que centraliza no desktop e limita largura -->
  <div class="min-h-screen bg-gray-100 flex items-center justify-center">
    <div class="h-screen-safe bg-white flex flex-col overflow-hidden phone-container">

      <!-- Header com botao voltar -->
      <header class="flex-none flex items-center px-4 py-3 bg-white">
        <button
          @click="goBack"
          class="p-2 -ml-2 rounded-full hover:bg-slate-100 transition-colors"
          aria-label="Voltar"
        >
          <Icon icon="mdi:arrow-left" class="w-5 h-5 text-slate-600" />
        </button>
      </header>

      <!-- Conteudo principal -->
      <main class="flex-1 flex flex-col px-6 min-h-0">
        <!-- Container -->
        <div class="flex-1 flex flex-col min-h-0">

          <!-- Secao titulo -->
          <div class="flex-none text-center py-4">
            <h1 class="text-xl font-medium text-slate-900 mb-2">Provador de Moveis</h1>
            <p class="text-sm text-gray-600 leading-snug">
              Visualize moveis no seu ambiente com IA
            </p>
          </div>

          <!-- Loading -->
          <div v-if="loading" class="flex-1 flex items-center justify-center">
            <div class="text-center">
              <div class="w-12 h-12 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin mx-auto mb-3"></div>
              <p class="text-slate-600 text-sm">Detectando lojas...</p>
            </div>
          </div>

          <!-- Estado vazio -->
          <div v-else-if="companies.length === 0" class="flex-1 flex items-center justify-center">
            <div class="text-center max-w-xs animate-fade-in">
              <div class="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Icon icon="mdi:alert" class="w-8 h-8 text-amber-500" />
              </div>
              <p class="text-slate-800 font-semibold text-lg mb-2">Nenhuma loja encontrada</p>
              <p class="text-slate-500 text-xs leading-snug">
                Crie uma pasta em <code class="bg-slate-100 px-2 py-0.5 rounded text-slate-700 font-mono text-xs break-all">public/private/furniture/NomeLoja/</code>
                com um arquivo <code class="bg-slate-100 px-2 py-0.5 rounded text-slate-700 font-mono text-xs break-all">catalog.json</code>.
              </p>
            </div>
          </div>

          <!-- Grid de lojas -->
          <div v-else class="flex-1 min-h-0 overflow-y-auto no-scrollbar animate-fade-in">
            <div class="grid grid-cols-2 gap-4 pb-4">
              <CompanyCard
                v-for="(company, index) in companies"
                :key="company.id"
                :company="company"
                :logo="company.logo"
                icon="mdi:sofa"
                :animation-delay="index * 100"
                @click="selectCompany(company.id)"
              />
            </div>
          </div>

        </div>
      </main>

      <!-- Footer -->
      <footer class="flex-none py-4 flex justify-center bg-white">
        <PoweredByKtirio size="sm" />
      </footer>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Icon } from '@iconify/vue'
import CompanyCard from '@/components/cards/CompanyCard.vue'
import { useCompanyStore } from '@/stores/companyStore'
import PoweredByKtirio from '@/components/ui/PoweredByKtirio.vue'

const router = useRouter()
const companies = ref([])
const logos = ref({})
const loading = ref(true)

function goBack() {
  router.push({ name: 'home' })
}

// Detecta lojas pelas pastas em public/private/furniture/
onMounted(async () => {
  try {
    // Usa Vite glob para encontrar todos os catalog.json
    const modules = import.meta.glob('/public/private/furniture/*/catalog.json', { eager: false })

    // Detecta logos disponíveis
    const normalizeName = (name) => name.toLowerCase().replace(/[& ]/g, '-').replace(/--+/g, '-')

    const logoModules = import.meta.glob('/public/private/logos/*.png', { eager: false })
    Object.keys(logoModules).forEach(path => {
      const match = path.match(/\/public\/private\/logos\/([^/]+)\.png/)
      if (match) {
        const companyId = decodeURIComponent(match[1])
        const logoPath = `${import.meta.env.BASE_URL}private/logos/${encodeURIComponent(companyId)}.png`
        logos.value[normalizeName(companyId)] = logoPath
      }
    })

    // Extrai nomes das lojas dos caminhos
    const detectedCompanies = Object.keys(modules).map(path => {
      // Ex: /public/private/furniture/Demos/catalog.json
      const match = path.match(/\/public\/private\/furniture\/([^/]+)\/catalog\.json/)
      if (match) {
        const companyId = decodeURIComponent(match[1])
        return {
          id: companyId,
          name: companyId,
          description: `Catalogo de ${companyId}`,
          logo: logos.value[normalizeName(companyId)] || ''
        }
      }
      return null
    }).filter(Boolean)

    companies.value = detectedCompanies
  } catch (error) {
    console.error('Erro ao detectar lojas:', error.message)
  } finally {
    loading.value = false
  }
})

function selectCompany(companyId) {
  router.push({
    name: 'furniture-selection',
    params: { company: companyId }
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
</style>
