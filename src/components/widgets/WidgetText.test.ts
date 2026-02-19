import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import WidgetText from './WidgetText.vue'

vi.mock('@vueup/vue-quill', () => ({
  QuillEditor: {
    name: 'QuillEditor',
    template: '<textarea class="quill-mock"></textarea>',
    props: ['content'],
  },
}))

describe('WidgetText', () => {
  const factory = (content = '<p>Начальный текст</p>') =>
    mount(WidgetText, {
      props: {
        block: {
          id: 1,
          content,
        },
      },
    })

  it('отображает HTML контент в режиме просмотра', () => {
    const wrapper = factory('<p>Привет</p>')
    expect(wrapper.find('.text-content').html()).toContain('Привет')
  })

  it('переходит в режим редактирования по даблклику', async () => {
    const wrapper = factory()
    await wrapper.find('.text-content').trigger('dblclick')

    expect(wrapper.findComponent({ name: 'QuillEditor' }).exists()).toBe(true)
  })
})

