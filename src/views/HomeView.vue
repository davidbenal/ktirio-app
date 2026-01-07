<template>
  <!-- Wrapper que centraliza no desktop e limita largura -->
  <div class="min-h-screen bg-gray-100 flex items-center justify-center">
    <div class="h-screen-safe bg-white flex flex-col overflow-hidden phone-container">

      <!-- Conteudo principal -->
      <main class="flex-1 flex flex-col px-6 min-h-0">
        <div class="flex-1 flex flex-col min-h-0">

          <!-- Secao titulo -->
          <div class="flex-none text-center py-8">
            <div class="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Icon icon="mdi:magic-staff" class="text-3xl text-primary-600" />
            </div>
            <h1 class="text-2xl font-bold text-slate-900 mb-2">Ktirio AI Lab</h1>
            <p class="text-sm text-gray-500 leading-snug max-w-xs mx-auto">
              Experimente virtualmente com inteligência artificial
            </p>
          </div>

          <!-- Grid de fluxos -->
          <div class="flex-1 min-h-0 overflow-y-auto no-scrollbar animate-fade-in">
            <div class="grid grid-cols-2 gap-4 pb-4">


              <!-- Teste de Moveis -->
              <FlowCard
                title="Moveis"
                description="Visualize no ambiente"
                icon="mdi:sofa"
                :animation-delay="0"
                @click="goToFurniture"
              />

              <!-- Variações de Imóveis -->
              <FlowCard
                title="Variações"
                description="Crie novos estilos"
                icon="mdi:image-multiple"
                :animation-delay="0.1"
                @click="goToVariations"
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
import { useRouter } from 'vue-router'
import { Icon } from '@iconify/vue'
import FlowCard from '@/components/cards/FlowCard.vue'
import PoweredByKtirio from '@/components/ui/PoweredByKtirio.vue'

const router = useRouter()



function goToFurniture() {
  router.push({ name: 'furniture-company-selection' })
}

function goToVariations() {
  router.push({ name: 'variations' })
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
