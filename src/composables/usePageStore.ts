import { reactive } from 'vue'

export interface PageBlock {
  id: number
  type: 'text' | 'heading' | 'image'
  content: string
  props?: Record<string, any>
}

export const usePageStore = () => {
  // Реактивное состояние приложения
  const state = reactive({
    blocks: [] as PageBlock[],
    currentBlockId: null as number | null
  })

  // Действия (actions)
  const addBlock = (type: PageBlock['type']) => {
    const newBlock: PageBlock = {
      id: Date.now(),
      type,
      content: '',
      props: {}
    }

    // Задаем начальный контент в зависимости от типа
    if (type === 'text') newBlock.content = 'Новый текстовый блок...'
    if (type === 'heading') newBlock.content = 'Новый заголовок'
    if (type === 'image') {
			newBlock.content = 'Изображение'
			newBlock.props = { 
				src: '' 
			}
		}

    state.blocks.push(newBlock)
    console.log('Добавлен блок:', newBlock)
  }

  const removeBlock = (id: number) => {
    const index = state.blocks.findIndex(block => block.id === id)
    if (index !== -1) {
      state.blocks.splice(index, 1)
    }
  }

	const updateBlockContent = (id: number, content: string) => {
    const block = state.blocks.find(b => b.id === id)
    if (block) {
      block.content = content
      console.log('Обновлен контент блока', id, content)
    }
  }

  const updateBlockProps = (id: number, props: Record<string, any>) => {
    const block = state.blocks.find(b => b.id === id)
    if (block) {
      block.props = { ...block.props, ...props }
      console.log('Обновлены пропсы блока', id, props)
    }
  }


  // Позже здесь появятся saveToLocalStorage, exportToHTML и т.д.
  return {
    state,
    addBlock,
    removeBlock,
		updateBlockContent,
    updateBlockProps
  }
}