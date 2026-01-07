// Composable para Google Analytics 4
export function useAnalytics(projectName = null) {
  // Verifica se GA4 esta disponivel
  const isEnabled = () => {
    return typeof window !== 'undefined' && typeof window.gtag === 'function'
  }

  // Retorna nome do projeto (parametro ou extrai da URL)
  const getProjectName = () => {
    if (projectName) return projectName

    if (typeof window === 'undefined') return 'unknown'
    const path = window.location.pathname
    const segments = path.split('/').filter(s => s)

    const knownRoutes = ['instructions', 'generate', 'user-photo', 'clothes-selection', 'company-selection']

    // Busca segmento antes de rota conhecida
    for (let i = 0; i < segments.length; i++) {
      if (knownRoutes.includes(segments[i]) && i > 0) {
        return segments[i - 1]
      }
    }

    // Fallback: ultimo segmento valido
    for (let i = segments.length - 1; i >= 0; i--) {
      if (!knownRoutes.includes(segments[i])) {
        return segments[i]
      }
    }

    return 'unknown'
  }

  // Rastreia upload de foto
  function trackPhotoUpload(sizeKB, uploadMethod) {
    if (!isEnabled()) {
      console.log('[Analytics] GA4 nao disponivel')
      return
    }

    console.log('[Analytics] photo_uploaded:', { project_name: getProjectName(), image_size_kb: Math.round(sizeKB), upload_method: uploadMethod })
    window.gtag('event', 'photo_uploaded', {
      project_name: getProjectName(),
      image_size_kb: Math.round(sizeKB),
      upload_method: uploadMethod
    })
  }

  // Rastreia try-on (status: started, success, failed, completed)
  function trackTryOn(status, params = {}) {
    if (!isEnabled()) return

    const eventData = {
      project_name: getProjectName(),
      status: status,
      ...params
    }

    console.log('[Analytics] tryon:', eventData)
    window.gtag('event', 'tryon', eventData)
  }

  // Rastreia inicio da experiencia
  function trackExperienceStarted() {
    if (!isEnabled()) return

    console.log('[Analytics] experience_started:', { project_name: getProjectName() })
    window.gtag('event', 'experience_started', {
      project_name: getProjectName()
    })
  }

  // Rastreia metodo de upload (camera ou galeria)
  function trackPhotoMethodSelected(method) {
    if (!isEnabled()) return

    console.log('[Analytics] photo_method_selected:', { project_name: getProjectName(), method })
    window.gtag('event', 'photo_method_selected', {
      project_name: getProjectName(),
      method: method
    })
  }

  // Rastreia download da imagem gerada
  function trackImageDownloaded(clothName) {
    if (!isEnabled()) return

    console.log('[Analytics] image_downloaded:', { project_name: getProjectName(), cloth_name: clothName })
    window.gtag('event', 'image_downloaded', {
      project_name: getProjectName(),
      cloth_name: clothName
    })
  }

  // Rastreia clique em "testar de novo"
  function trackRetryClicked() {
    if (!isEnabled()) return

    console.log('[Analytics] retry_clicked:', { project_name: getProjectName() })
    window.gtag('event', 'retry_clicked', {
      project_name: getProjectName()
    })
  }

  // Rastreia selecao de tamanho
  function trackSizeSelected(clothName, size) {
    if (!isEnabled()) return

    console.log('[Analytics] size_selected:', { project_name: getProjectName(), cloth_name: clothName, size })
    window.gtag('event', 'size_selected', {
      project_name: getProjectName(),
      cloth_name: clothName,
      size: size
    })
  }

  // Rastreia adicionar ao carrinho
  function trackAddToCart(clothName, size) {
    if (!isEnabled()) return

    console.log('[Analytics] add_to_cart:', { project_name: getProjectName(), cloth_name: clothName, size })
    window.gtag('event', 'add_to_cart', {
      project_name: getProjectName(),
      cloth_name: clothName,
      size: size
    })
  }

  return {
    trackPhotoUpload,
    trackTryOn,
    trackExperienceStarted,
    trackPhotoMethodSelected,
    trackImageDownloaded,
    trackRetryClicked,
    trackSizeSelected,
    trackAddToCart
  }
}
