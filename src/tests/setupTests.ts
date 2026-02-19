// Простейший полифилл для matchMedia, который может понадобиться UI-библиотекам
if (typeof window !== 'undefined' && !window.matchMedia) {
  // @ts-expect-error упрощённая заглушка для тестовой среды
  window.matchMedia = () => ({
    matches: false,
    media: '',
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })
}

