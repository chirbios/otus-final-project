import { describe, it, expect } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import PageEditor from './PageEditor.vue'

describe('PageEditor', () => {
  const mountEditor = () =>
    mount(PageEditor, {
      global: {
        stubs: {
          // Упрощаем drag-and-drop и внешние компоненты.
          // Stub Draggable так, чтобы он реально рендерил элементы из v-model.
          Draggable: {
            props: ['modelValue', 'itemKey'],
            template: `
              <div class="draggable-stub">
                <div
                  v-for="(item, index) in modelValue"
                  :key="item[itemKey]"
                >
                  <slot name="item" :element="item" :index="index" />
                </div>
              </div>
            `,
          },
          PreviewModal: {
            template: '<div />',
          },
          'el-button': {
            template: '<button><slot /></button>',
          },
          'el-input': {
            template: '<input />',
          },
          WidgetText: true,
          WidgetHeading: true,
          WidgetImage: true,
        },
      },
    })

  it('отображает пустое состояние при отсутствии блоков', () => {
    const wrapper = mountEditor()
    expect(wrapper.find('.empty-state').exists()).toBe(true)
  })

  it('добавляет блок при клике по компоненту в левой панели', async () => {
    const wrapper = mountEditor()

    const items = wrapper.findAll('.component-item')
    expect(items.length).toBeGreaterThan(0)

    await items[0]?.trigger('click')
    await nextTick()

    const blocks = wrapper.findAll('.block-wrapper')
    expect(blocks.length).toBe(1)
  })
})

