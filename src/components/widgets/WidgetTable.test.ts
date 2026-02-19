import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import WidgetTable from './WidgetTable.vue'

describe('WidgetTable', () => {
  const factory = (blockOverrides: any = {}) =>
    mount(WidgetTable, {
      props: {
        block: {
          id: 1,
          content: JSON.stringify([
            ['Заголовок 1', 'Заголовок 2'],
            ['Ячейка 1', 'Ячейка 2']
          ]),
          props: { hasHeader: true },
          ...blockOverrides,
        },
      },
    })

  it('отображает таблицу с заголовками', () => {
    const wrapper = factory()
    expect(wrapper.find('table').exists()).toBe(true)
    expect(wrapper.findAll('th').length).toBe(2)
  })

  it('переходит в режим редактирования по даблклику', async () => {
    const wrapper = factory()
    await wrapper.find('.table-preview').trigger('dblclick')
    expect(wrapper.find('.table-edit-form').exists()).toBe(true)
  })
})
