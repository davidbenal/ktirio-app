/**
 * Composable para comunicacao entre a app e a SDK
 * Envia mensagens via postMessage para o parent window (SDK)
 */

// Verifica se esta rodando dentro de um iframe (modo SDK)
export function isRunningInSdk() {
  try {
    return window.self !== window.top
  } catch (e) {
    return true
  }
}

// Envia mensagem para a SDK
function sendToSdk(action, data = {}) {
  if (!isRunningInSdk()) {
    console.log('[SdkBridge] Nao esta em modo SDK, ignorando:', action)
    return
  }

  const message = {
    source: 'mkfashion-app',
    action,
    data
  }

  window.parent.postMessage(message, '*')
  console.log('[SdkBridge] Mensagem enviada:', action, data)
}

// Funcoes especificas
export function useSdkBridge() {
  // Pede para a SDK fechar o modal
  const requestClose = () => {
    sendToSdk('close_request')
  }

  // Pede para a SDK reiniciar
  const requestRestart = () => {
    sendToSdk('restart_request')
  }

  // Notifica que a app esta pronta
  const notifyReady = () => {
    sendToSdk('ready', { version: '1.0.0' })
  }

  // Notifica que a foto foi capturada
  const notifyPhotoCaptured = () => {
    sendToSdk('photo_captured')
  }

  // Notifica que a geracao comecou
  const notifyGenerationStart = () => {
    sendToSdk('generation_start')
  }

  // Notifica que a geracao terminou
  const notifyGenerationComplete = (imageUrl, gender) => {
    sendToSdk('generation_complete', { imageUrl, gender })
  }

  // Notifica erro na geracao
  const notifyGenerationError = (error) => {
    sendToSdk('generation_error', { error })
  }

  // Notifica adicionar ao carrinho
  const notifyAddToCart = (size) => {
    sendToSdk('add_to_cart', { size })
  }

  return {
    isRunningInSdk,
    requestClose,
    requestRestart,
    notifyReady,
    notifyPhotoCaptured,
    notifyGenerationStart,
    notifyGenerationComplete,
    notifyGenerationError,
    notifyAddToCart
  }
}
