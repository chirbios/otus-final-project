import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import WidgetCard from './WidgetCard.vue'

describe('WidgetCard', () => {
  const factory = (blockOverrides: any = {}) =>
    mount(WidgetCard, {
      props: {
        block: {
          id: 1,
          content: 'Описание карточки',
          props: {
            title: 'Заголовок',
            image: 'https://example.com/img.jpg',
            imageAlt: 'Alt текст'
          },
          ...blockOverrides,
        },
      },
    })

  it('отображает карточку с заголовком и изображением', () => {
    const wrapper = factory()
    expect(wrapper.text()).toContain('Заголовок')
    expect(wrapper.text()).toContain('Описание карточки')
    expect(wrapper.find('img').exists()).toBe(true)
  })

  it('переходит в режим редактирования по даблклику', async () => {
    const wrapper = factory()
    await wrapper.find('.card-preview').trigger('dblclick')
    expect(wrapper.find('.card-edit-form').exists()).toBe(true)
  })
})
