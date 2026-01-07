import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useCompanyStore = defineStore('company', () => {
  // Estado: nome da empresa atual
  const companyName = ref('')
  // Estado: categoria atual (padrao furniture)
  const category = ref('furniture')

  // Computed: caminho base da empresa (com categoria)
  const companyBasePath = computed(() => {
    if (!companyName.value) return ''
    return `private/${category.value}/${companyName.value}`
  })

  // Computed: caminho para o JSON de furniture
  const furnitureJsonPath = computed(() => {
    if (!companyName.value) return ''
    return `${import.meta.env.BASE_URL}private/furniture/${companyName.value}/catalog.json`
  })

  // Computed: funcao para obter caminho da imagem (furniture)
  const getFurnitureImagePath = computed(() => {
    return (imagePath) => {
      if (!companyName.value) return imagePath
      // Se o path ja comeca com /, remove
      const cleanPath = imagePath.startsWith('/') ? imagePath.substring(1) : imagePath
      return `${import.meta.env.BASE_URL}private/furniture/${companyName.value}/${cleanPath}`
    }
  })

  // Action: definir a empresa atual
  function setCompany(name) {
    companyName.value = name
  }

  // Action: definir a categoria atual
  function setCategory(cat) {
    category.value = cat
  }

  return {
    companyName,
    category,
    companyBasePath,
    furnitureJsonPath,
    getFurnitureImagePath,
    setCompany,
    setCategory
  }
})
