import { reactive, watch, toRaw } from 'vue'

export interface PageBlock {
  id: number
  type: 'text' | 'heading' | 'image'
  content: string
  props?: Record<string, any>
  order: number
}

export const usePageStore = () => {
  const STORAGE_KEY = 'wysiwyg-editor-data'
  
  const state = reactive({
    blocks: [] as PageBlock[],
    currentBlockId: null as number | null,
    lastSaved: null as number | null,
    isLoading: false,
    isDragging: false,
    dragSourceId: null as number | null,
    dragTargetId: null as number | null,
		clipboard: null as PageBlock | null,
    selectedBlocks: [] as number[],
  })

  let saveTimeout: number | null = null

  // === ФУНКЦИИ ===

  const addBlock = (type: PageBlock['type']) => {
    const newBlock: PageBlock = {
      id: Date.now(),
      type,
      content: '',
      props: {},
      order: state.blocks.length
    }

    if (type === 'text') {
      newBlock.content = 'Новый текстовый блок...'
    } else if (type === 'heading') {
      newBlock.content = 'Новый заголовок'
    } else if (type === 'image') {
      newBlock.content = 'Изображение'
      newBlock.props = { src: '' }
    }

    state.blocks.push(newBlock)
    state.currentBlockId = newBlock.id
    
    return newBlock
  }

	const copyBlock = (id: number) => {
    const block = state.blocks.find(b => b.id === id)
    if (block) {
      state.clipboard = {
        ...JSON.parse(JSON.stringify(block)),
        id: Date.now()
      }
      console.log('📋 Блок скопирован:', block.type)
      return true
    }
    return false
  }

	const pasteBlock = (position?: number) => {
    if (!state.clipboard) {
      console.log('📋 Буфер обмена пуст')
      return null
    }

    const newBlock = {
      ...state.clipboard,
      id: Date.now(), // Всегда новый ID
      order: position !== undefined ? position : state.blocks.length
    }

    if (position !== undefined && position >= 0 && position <= state.blocks.length) {
      state.blocks.splice(position, 0, newBlock)
    } else {
      state.blocks.push(newBlock)
    }

    // Обновляем порядок всех блоков
    state.blocks = state.blocks.map((block, idx) => ({
      ...block,
      order: idx
    }))

    state.currentBlockId = newBlock.id
    console.log('📋 Блок вставлен:', newBlock.type)
    return newBlock
  }

	  const copyBlocksByIds = (ids: number[]) => {
    const blocksToCopy = state.blocks.filter(b => ids.includes(b.id))
    if (blocksToCopy.length > 0) {
      // Сохраняем массив блоков
      localStorage.setItem('wysiwyg-clipboard', JSON.stringify(blocksToCopy))
      console.log('📋 Скопировано блоков:', blocksToCopy.length)
      return true
    }
    return false
  }

  // Вставка нескольких блоков
  const pasteBlocks = () => {
    const saved = localStorage.getItem('wysiwyg-clipboard')
    if (!saved) return []

    try {
      const blocksToPaste: PageBlock[] = JSON.parse(saved)
      const newBlocks = blocksToPaste.map(block => ({
        ...block,
        id: Date.now() + Math.random(), // Новые уникальные ID
        order: state.blocks.length + 1
      }))

      state.blocks.push(...newBlocks)
      
      // Обновляем порядок
      state.blocks = state.blocks.map((block, idx) => ({
        ...block,
        order: idx
      }))

      console.log('📋 Вставлено блоков:', newBlocks.length)
      return newBlocks
    } catch (error) {
      console.error('Ошибка вставки:', error)
      return []
    }
  }

  const removeBlock = (id: number) => {
    const index = state.blocks.findIndex(block => block.id === id)
    if (index !== -1) {
      state.blocks.splice(index, 1)
      
      state.blocks = state.blocks.map((block, idx) => ({
        ...block,
        order: idx
      }))
      
      if (state.currentBlockId === id) {
        state.currentBlockId = null
      }
    }
  }

  const updateBlockContent = (id: number, content: string) => {
    const block = state.blocks.find(b => b.id === id)
    if (block) {
      block.content = content
    }
  }

  const updateBlockProps = (id: number, props: Record<string, any>) => {
    const block = state.blocks.find(b => b.id === id)
    if (block) {
      block.props = { ...block.props, ...props }
    }
  }

  // === ИСПРАВЛЕННАЯ ФУНКЦИЯ moveBlock ===
  const moveBlock = (fromIndex: number, toIndex: number) => {
    // Проверка индексов
    if (fromIndex < 0 || fromIndex >= state.blocks.length) {
      console.error(`Неверный fromIndex: ${fromIndex}`)
      return false
    }
    
    if (toIndex < 0 || toIndex > state.blocks.length) {
      console.error(`Неверный toIndex: ${toIndex}`)
      return false
    }
    
    if (fromIndex === toIndex) return false
    
    // Получаем блок напрямую
    const movedBlock = state.blocks[fromIndex]
    
    // Проверяем существование блока
    if (!movedBlock) {
      console.error(`Блок с индексом ${fromIndex} не найден`)
      return false
    }
    
    // Создаем копию массива
    const blocksCopy = [...state.blocks]
    
    // Удаляем и вставляем блок
    blocksCopy.splice(fromIndex, 1)
    blocksCopy.splice(toIndex, 0, movedBlock)
    
    // Обновляем порядок
    state.blocks = blocksCopy.map((block, index) => ({
      ...block,
      order: index
    }))
    
    console.log(`✅ Перемещен блок ${movedBlock.type} (ID: ${movedBlock.id})`)
    return true
  }

  const setDraggingState = (isDragging: boolean, sourceId?: number, targetId?: number) => {
    state.isDragging = isDragging
    state.dragSourceId = sourceId || null
    state.dragTargetId = targetId || null
  }

  // === ФУНКЦИИ СОХРАНЕНИЯ ===

  const saveToLocalStorage = () => {
    try {
      const data = {
        version: '1.0',
        blocks: toRaw(state.blocks),
        savedAt: Date.now()
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
      state.lastSaved = Date.now()
      state.isLoading = false
      console.log('✅ Данные сохранены')
      return true
    } catch (error) {
      console.error('❌ Ошибка сохранения:', error)
      state.isLoading = false
      return false
    }
  }

  const loadFromLocalStorage = () => {
    try {
      state.isLoading = true
      const saved = localStorage.getItem(STORAGE_KEY)
      
      if (!saved) {
        console.log('📭 Нет сохраненных данных')
        state.isLoading = false
        return false
      }
      
      const data = JSON.parse(saved)
      
      if (data.version === '1.0') {
        state.blocks = (data.blocks || []).map((block: any) => ({
          ...block,
          order: block.order || 0
        }))
        
        state.blocks.sort((a, b) => a.order - b.order)
        state.lastSaved = data.savedAt || null
        state.isLoading = false
        console.log('✅ Данные загружены')
        return true
      }
    } catch (error) {
      console.error('❌ Ошибка загрузки:', error)
    }
    state.isLoading = false
    return false
  }

  const clearLocalStorage = () => {
    localStorage.removeItem(STORAGE_KEY)
    state.blocks = []
    state.currentBlockId = null
    state.lastSaved = null
    console.log('🗑️ Данные очищены')
  }

  // === ФУНКЦИИ ЭКСПОРТА ===

  const exportToHTML = (): string => {
    const pageTitle = 'Моя страница'
    
    const blocksHTML = state.blocks.map(block => {
      switch (block.type) {
        case 'heading':
          return `<h2>${escapeHTML(block.content)}</h2>`
        case 'text':
          return `<div class="text-block">${block.content}</div>`
        case 'image':
          return `
            <figure class="image-block">
              <img src="${escapeHTML(block.props?.src || '')}" 
                   alt="${escapeHTML(block.content)}" 
                   style="max-width: 100%;">
              ${block.content ? `<figcaption>${escapeHTML(block.content)}</figcaption>` : ''}
            </figure>
          `
        default:
          return ''
      }
    }).join('\n')

    const fullHTML = `
<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHTML(pageTitle)}</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            line-height: 1.6;
        }
        .text-block {
            margin: 20px 0;
        }
        .image-block {
            margin: 30px 0;
            text-align: center;
        }
        figcaption {
            margin-top: 10px;
            font-style: italic;
            color: #666;
            font-size: 14px;
        }
        h2 {
            color: #333;
            border-bottom: 2px solid #eee;
            padding-bottom: 10px;
    </style>
</head>
<body>
    ${blocksHTML}
</body>
</html>
    `.trim()

    return fullHTML
  }

  const escapeHTML = (str: string): string => {
    if (!str) return ''
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;')
  }

  const downloadHTML = () => {
    const html = exportToHTML()
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    
    const a = document.createElement('a')
    a.href = url
    a.download = `page-${Date.now()}.html`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    console.log('📥 HTML файл скачан')
  }

  // === АВТОСОХРАНЕНИЕ ===

  watch(
    () => [...state.blocks],
    () => {
      if (saveTimeout !== null) {
        clearTimeout(saveTimeout)
      }
      saveTimeout = setTimeout(() => {
        saveToLocalStorage()
      }, 2000)
    },
    { deep: true }
  )

  // === ВОЗВРАЩАЕМ ВСЕ ФУНКЦИИ ===

  return {
    state,
    addBlock,
    removeBlock,
    updateBlockContent,
    updateBlockProps,
    saveToLocalStorage,
    loadFromLocalStorage,
    clearLocalStorage,
    exportToHTML,
    downloadHTML,
    moveBlock,
    setDraggingState,
		copyBlock,
    pasteBlock,
    copyBlocksByIds,
    pasteBlocks
  }
}