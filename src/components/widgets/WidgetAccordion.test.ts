import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import WidgetAccordion from './WidgetAccordion.vue'

describe('WidgetAccordion', () => {
  const factory = (blockOverrides: any = {}) =>
    mount(WidgetAccordion, {
      props: {
        block: {
          id: 1,
          content: JSON.stringify([
            { title: 'Секция 1', content: 'Контент 1' },
            { title: 'Секция 2', content: 'Контент 2' }
          ]),
          props: {},
          ...blockOverrides,
        },
      },
    })

  it('отображает секции аккордеона', () => {
    const wrapper = factory()
    expect(wrapper.findAll('details').length).toBe(2)
    expect(wrapper.text()).toContain('Секция 1')
  })

  it('переходит в режим редактирования по даблклику', async () => {
    const wrapper = factory()
    await wrapper.find('.accordion-preview').trigger('dblclick')
    expect(wrapper.find('.accordion-edit-form').exists()).toBe(true)
  })
})
