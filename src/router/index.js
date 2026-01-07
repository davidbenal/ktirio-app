import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import { useCompanyStore } from '@/stores/companyStore'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // Pagina inicial (hub de fluxos)
    {
      path: '/',
      name: 'home',
      component: HomeView
    },

    // ========================================
    // Fluxo: Virtual Try-on de Moveis
    // ========================================
    {
      path: '/furniture',
      name: 'furniture-company-selection',
      component: () => import('@/views/furniture/FurnitureCompanySelectionView.vue')
    },
    {
      path: '/furniture/:company',
      name: 'furniture-selection',
      component: () => import('@/views/furniture/FurnitureSelectionView.vue')
    },
    {
      path: '/furniture/:company/instructions',
      name: 'furniture-instructions',
      component: () => import('@/views/furniture/FurnitureInstructionsView.vue')
    },
    {
      path: '/furniture/:company/generate',
      name: 'furniture-generate',
      component: () => import('@/views/furniture/FurnitureGenerateView.vue')
    },
    // ========================================
    // Fluxo: Variações de Imóveis
    // ========================================
    {
      path: '/variations',
      name: 'variations',
      component: () => import('@/views/variations/VariationsGenerateView.vue')
    }
  ]
})

// Guard para atualizar a store com o nome da empresa da URL
router.beforeEach(async (to, from, next) => {
  const companyStore = useCompanyStore()

  // Atualiza store com empresa da URL
  if (to.params.company) {
    companyStore.setCompany(to.params.company)
  }

  next()
})

export default router
