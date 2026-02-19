import { reactive, watch, toRaw } from 'vue'

export interface PageBlock {
  id: number
  type: 'text' | 'heading' | 'image' | 'quote' | 'divider' | 'video' | 'link' | 'list' | 'grid' | 'table' | 'accordion' | 'card'
  content: string
  props?: Record<string, any>
  order: number
  customCSS?: string
}

export const usePageStore = (projectId?: number) => {
  const projectIdStr = projectId ? `-${projectId}` : ''
  const STORAGE_KEY = `wysiwyg-editor-data${projectIdStr}`
  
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
    } else if (type === 'quote') {
      newBlock.content = 'Новая цитата'
      newBlock.props = { author: '' }
    } else if (type === 'divider') {
      newBlock.content = ''
    } else if (type === 'video') {
      newBlock.content = 'Видео'
      newBlock.props = { src: '', platform: 'youtube' }
    } else if (type === 'link') {
      newBlock.content = 'Текст ссылки'
      newBlock.props = { url: '', target: '_blank' }
    } else if (type === 'list') {
      newBlock.content = 'Элемент 1\nЭлемент 2\nЭлемент 3'
      newBlock.props = { listType: 'ul' }
    } else if (type === 'grid') {
      newBlock.content = 'Ячейка 1\nЯчейка 2\nЯчейка 3\nЯчейка 4\nЯчейка 5\nЯчейка 6'
      newBlock.props = { columns: 3, gap: '16px' }
    } else if (type === 'table') {
      newBlock.content = JSON.stringify([
        ['Заголовок 1', 'Заголовок 2', 'Заголовок 3'],
        ['Ячейка 1', 'Ячейка 2', 'Ячейка 3'],
        ['Ячейка 4', 'Ячейка 5', 'Ячейка 6']
      ])
      newBlock.props = { hasHeader: true }
    } else if (type === 'accordion') {
      newBlock.content = JSON.stringify([
        { title: 'Секция 1', content: 'Содержимое секции 1' },
        { title: 'Секция 2', content: 'Содержимое секции 2' },
        { title: 'Секция 3', content: 'Содержимое секции 3' }
      ])
      newBlock.props = { openFirst: false }
    } else if (type === 'card') {
      newBlock.content = 'Описание карточки'
      newBlock.props = { title: 'Заголовок карточки', image: '', imageAlt: '' }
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

  const updateBlockCustomCSS = (id: number, customCSS: string) => {
    const block = state.blocks.find(b => b.id === id)
    if (block) {
      block.customCSS = customCSS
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

  const exportToHTML = (seo?: { title?: string; description?: string; keywords?: string }): string => {
    const pageTitle = seo?.title || 'Моя страница'
    const pageDescription = seo?.description || ''
    const pageKeywords = seo?.keywords || ''
    
    const blocksHTML = state.blocks.map(block => {
      const customStyle = block.customCSS ? ` style="${escapeHTML(block.customCSS)}"` : ''
      let blockHTML = ''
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
        case 'quote':
          return `
            <blockquote class="quote-block">
              <p>${escapeHTML(block.content)}</p>
              ${
                block.props?.author
                  ? `<cite>${escapeHTML(String(block.props.author))}</cite>`
                  : ''
              }
            </blockquote>
          `
        case 'divider':
          return `<hr class="divider-block" />`
        case 'video':
          const videoSrc = block.props?.src || ''
          const videoId = videoSrc.includes('youtube.com/watch?v=')
            ? videoSrc.split('v=')[1]?.split('&')[0]
            : videoSrc.includes('youtu.be/')
            ? videoSrc.split('youtu.be/')[1]?.split('?')[0]
            : ''
          if (videoId) {
            return `
              <div class="video-block">
                <iframe 
                  width="560" 
                  height="315" 
                  src="https://www.youtube.com/embed/${escapeHTML(videoId)}" 
                  frameborder="0" 
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                  allowfullscreen>
                </iframe>
              </div>
            `
          }
          return `<div class="video-block">${escapeHTML(videoSrc || 'URL видео не указан')}</div>`
        case 'link':
          const linkUrl = block.props?.url || '#'
          const linkTarget = block.props?.target || '_blank'
          return `<a href="${escapeHTML(linkUrl)}" target="${escapeHTML(linkTarget)}" class="link-block">${escapeHTML(block.content)}</a>`
        case 'list':
          const listType = block.props?.listType || 'ul'
          const items = block.content.split('\n').filter(item => item.trim())
          const listItems = items.map(item => `<li>${escapeHTML(item.trim())}</li>`).join('\n')
          return `<${listType} class="list-block">\n${listItems}\n</${listType}>`
        case 'grid':
          const cols = Math.max(1, Number(block.props?.columns) || 3)
          const gap = block.props?.gap || '16px'
          const cells = block.content.split('\n').filter(c => c.trim())
          const gridCells = cells.map(c => `<div class="grid-cell">${escapeHTML(c.trim())}</div>`).join('\n')
          return `
            <div class="grid-block" style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:${escapeHTML(gap)};">
              ${gridCells}
            </div>
          `
        case 'table':
          try {
            const tableData = JSON.parse(block.content || '[]')
            if (!Array.isArray(tableData) || tableData.length === 0) return ''
            const hasHeader = block.props?.hasHeader !== false
            let tableHTML = '<table class="table-block">'
            tableData.forEach((row: any[], rowIndex: number) => {
              const tag = hasHeader && rowIndex === 0 ? 'th' : 'td'
              tableHTML += '<tr>'
              row.forEach(cell => {
                tableHTML += `<${tag}>${escapeHTML(String(cell || ''))}</${tag}>`
              })
              tableHTML += '</tr>'
            })
            tableHTML += '</table>'
            return tableHTML
          } catch {
            return '<table class="table-block"><tr><td>Ошибка данных таблицы</td></tr></table>'
          }
        case 'accordion':
          try {
            const accordionData = JSON.parse(block.content || '[]')
            if (!Array.isArray(accordionData)) return ''
            const openFirst = block.props?.openFirst === true
            let accordionHTML = '<div class="accordion-block">'
            accordionData.forEach((item: any, index: number) => {
              const isOpen = openFirst && index === 0 ? 'open' : ''
              accordionHTML += `
                <details ${isOpen} class="accordion-item">
                  <summary>${escapeHTML(item.title || 'Секция')}</summary>
                  <div class="accordion-content">${escapeHTML(item.content || '')}</div>
                </details>
              `
            })
            accordionHTML += '</div>'
            return accordionHTML
          } catch {
            return '<div class="accordion-block">Ошибка данных аккордеона</div>'
          }
        case 'card':
          const cardTitle = block.props?.title || ''
          const cardImage = block.props?.image || ''
          const cardImageAlt = block.props?.imageAlt || ''
          const cardContent = block.content || ''
          return `
            <div class="card-block">
              ${cardImage ? `<img src="${escapeHTML(cardImage)}" alt="${escapeHTML(cardImageAlt)}" class="card-image" />` : ''}
              ${cardTitle ? `<h3 class="card-title">${escapeHTML(cardTitle)}</h3>` : ''}
              ${cardContent ? `<div class="card-content">${escapeHTML(cardContent)}</div>` : ''}
            </div>
          `
        default:
          return ''
      }
      // Добавляем кастомный CSS если есть
      if (customStyle && blockHTML) {
        // Вставляем style в первый тег блока
        blockHTML = blockHTML.replace(/^<(\w+)/, `<$1${customStyle}`)
      }
      return blockHTML
    }).join('\n')

    const fullHTML = `
<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHTML(pageTitle)}</title>
    ${pageDescription ? `<meta name="description" content="${escapeHTML(pageDescription)}">` : ''}
    ${pageKeywords ? `<meta name="keywords" content="${escapeHTML(pageKeywords)}">` : ''}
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
        .quote-block {
            margin: 24px 0;
            padding-left: 16px;
            border-left: 4px solid #ddd;
            color: #555;
            font-style: italic;
        }
        .quote-block cite {
            display: block;
            margin-top: 8px;
            font-style: normal;
            font-weight: bold;
            color: #333;
        }
        .divider-block {
            margin: 24px 0;
            border: none;
            border-top: 1px solid #e0e0e0;
        }
        .video-block {
            margin: 24px 0;
            text-align: center;
        }
        .video-block iframe {
            max-width: 100%;
            height: auto;
            aspect-ratio: 16 / 9;
        }
        .link-block {
            display: inline-block;
            padding: 8px 16px;
            background-color: #409eff;
            color: white;
            text-decoration: none;
            border-radius: 4px;
            margin: 12px 0;
        }
        .link-block:hover {
            background-color: #66b1ff;
        }
        .list-block {
            margin: 20px 0;
            padding-left: 30px;
        }
        .list-block li {
            margin: 6px 0;
        }
        .grid-block {
            margin: 24px 0;
        }
        .grid-cell {
            padding: 16px;
            background: #f9f9f9;
            border: 1px solid #e0e0e0;
            border-radius: 6px;
        }
        .table-block {
            width: 100%;
            border-collapse: collapse;
            margin: 24px 0;
        }
        .table-block th,
        .table-block td {
            padding: 12px;
            border: 1px solid #e0e0e0;
            text-align: left;
        }
        .table-block th {
            background-color: #f5f5f5;
            font-weight: bold;
        }
        .accordion-block {
            margin: 24px 0;
        }
        .accordion-item {
            margin-bottom: 8px;
            border: 1px solid #e0e0e0;
            border-radius: 4px;
        }
        .accordion-item summary {
            padding: 12px;
            cursor: pointer;
            font-weight: 500;
            background-color: #f9f9f9;
        }
        .accordion-item summary:hover {
            background-color: #f0f0f0;
        }
        .accordion-content {
            padding: 12px;
        }
        .card-block {
            border: 1px solid #e0e0e0;
            border-radius: 8px;
            overflow: hidden;
            margin: 24px 0;
            background: white;
        }
        .card-image {
            width: 100%;
            height: auto;
            display: block;
        }
        .card-title {
            margin: 16px 16px 8px;
            color: #333;
        }
        .card-content {
            margin: 0 16px 16px;
            color: #666;
            line-height: 1.6;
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
    updateBlockCustomCSS,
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