import { describe, it, expect } from 'vitest'
import { usePageStore } from './usePageStore'

describe('usePageStore', () => {
  it('добавляет новый блок с корректным типом и порядком', () => {
    const { state, addBlock } = usePageStore()

    const block = addBlock('heading')

    expect(state.blocks.length).toBe(1)
    expect(block.type).toBe('heading')
    expect(block.order).toBe(0)
    expect(state.currentBlockId).toBe(block.id)
  })

  it('перемещает блоки вверх и вниз, обновляя order', () => {
    const { state, addBlock, moveBlock } = usePageStore()

    const first = addBlock('text')
    const second = addBlock('image')

    expect(state.blocks.map(b => b.id)).toEqual([first.id, second.id])

    const moved = moveBlock(1, 0)
    expect(moved).toBe(true)
    expect(state.blocks.map(b => b.id)).toEqual([second.id, first.id])
    expect(state.blocks[0].order).toBe(0)
    expect(state.blocks[1].order).toBe(1)
  })
})

