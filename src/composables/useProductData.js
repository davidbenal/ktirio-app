/**
 * Composable para buscar dados do produto via API
 * Quando a API estiver pronta, basta trocar a URL do endpoint
 */

import { ref, computed } from 'vue'

// URL da API (trocar quando estiver em producao)
const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://api.metakosmos.com'

// Dados mock para desenvolvimento
const MOCK_PRODUCTS = {
  'VEST-001-AZUL': {
    sku: 'VEST-001-AZUL',
    name: 'Vestido Gregory Azul',
    price: 699.00,
    priceFormatted: 'R$ 699,00',
    imageUrl: '/images/clothes/vestido-azul.jpg',
    sizes: ['PP', 'P', 'M', 'G', 'GG'],
    productUrl: 'https://gregory.com.br/vestido-azul'
  },
  'VEST-002-PRETO': {
    sku: 'VEST-002-PRETO',
    name: 'Vestido Elegante Preto',
    price: 899.00,
    priceFormatted: 'R$ 899,00',
    imageUrl: '/images/clothes/vestido-preto.jpg',
    sizes: ['P', 'M', 'G'],
    productUrl: 'https://gregory.com.br/vestido-preto'
  },
  'BLUSA-001': {
    sku: 'BLUSA-001',
    name: 'Blusa Floral',
    price: 199.00,
    priceFormatted: 'R$ 199,00',
    imageUrl: '/images/clothes/blusa-floral.jpg',
    sizes: ['PP', 'P', 'M', 'G', 'GG', 'XGG'],
    productUrl: 'https://gregory.com.br/blusa-floral'
  }
}

// Produto padrao quando nao encontra o SKU
const DEFAULT_PRODUCT = {
  sku: 'DEFAULT',
  name: 'Produto',
  price: 0,
  priceFormatted: 'R$ 0,00',
  imageUrl: '',
  sizes: ['P', 'M', 'G'],
  productUrl: ''
}

export function useProductData() {
  const product = ref(null)
  const loading = ref(false)
  const error = ref(null)

  /**
   * Busca dados do produto pela SKU
   * @param {string} companySlug - Slug da empresa
   * @param {string} sku - SKU do produto
   */
  async function fetchProduct(companySlug, sku) {
    if (!sku) {
      console.warn('[useProductData] SKU nao fornecida')
      product.value = DEFAULT_PRODUCT
      return
    }

    loading.value = true
    error.value = null

    try {
      // Em desenvolvimento, usa dados mock
      if (import.meta.env.DEV || !API_BASE_URL.includes('metakosmos.com')) {
        console.log('[useProductData] Usando dados mock para SKU:', sku)

        // Simula delay de rede
        await new Promise(resolve => setTimeout(resolve, 300))

        const mockProduct = MOCK_PRODUCTS[sku]
        if (mockProduct) {
          product.value = mockProduct
        } else {
          // Gera produto generico com a SKU fornecida
          product.value = {
            ...DEFAULT_PRODUCT,
            sku: sku,
            name: `Produto ${sku}`,
          }
        }
        return
      }

      // Em producao, busca da API real
      const response = await fetch(`${API_BASE_URL}/products/${companySlug}/${sku}`)

      if (!response.ok) {
        throw new Error(`Erro ao buscar produto: ${response.status}`)
      }

      const data = await response.json()
      product.value = {
        sku: data.sku,
        name: data.name,
        price: data.price,
        priceFormatted: formatPrice(data.price),
        imageUrl: data.imageUrl,
        sizes: data.sizes || ['P', 'M', 'G'],
        productUrl: data.productUrl || ''
      }

    } catch (err) {
      console.error('[useProductData] Erro:', err)
      error.value = err.message
      product.value = DEFAULT_PRODUCT
    } finally {
      loading.value = false
    }
  }

  /**
   * Formata preco para BRL
   */
  function formatPrice(value) {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  // Computed helpers
  const productName = computed(() => product.value?.name || '')
  const productPrice = computed(() => product.value?.priceFormatted || '')
  const productSizes = computed(() => product.value?.sizes || [])
  const productImage = computed(() => product.value?.imageUrl || '')

  return {
    product,
    loading,
    error,
    fetchProduct,
    // Helpers
    productName,
    productPrice,
    productSizes,
    productImage
  }
}
