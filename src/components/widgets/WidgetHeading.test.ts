import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import WidgetHeading from './WidgetHeading.vue'

describe('WidgetHeading', () => {
  const factory = (content = 'Заголовок') =>
    mount(WidgetHeading, {
      props: {
        block: {
          id: 1,
          content,
        },
      },
    })

  it('отображает контент заголовка', () => {
    const wrapper = factory('Мой заголовок')
    expect(wrapper.text()).toContain('Мой заголовок')
  })

  it('переходит в режим редактирования по даблклику и эмитит update:content', async () => {
    const wrapper = factory('Старый заголовок')

    // Двойной клик по заголовку
    await wrapper.find('h2').trigger('dblclick')

    const input = wrapper.find('input')
    expect(input.exists()).toBe(true)

    await input.setValue('Новый заголовок')
    await input.trigger('keydown.enter')

    const emitted = wrapper.emitted('update:content')
    expect(emitted).toBeTruthy()
    expect(emitted?.[0]?.[0]).toBe('Новый заголовок')
  })

  it('не эмитит пустую строку', async () => {
    const wrapper = factory('Начальный текст')

    await wrapper.find('h2').trigger('dblclick')
    const input = wrapper.find('input')
    await input.setValue('   ')
    await input.trigger('keydown.enter')

    const emitted = wrapper.emitted('update:content')
    expect(emitted).toBeFalsy()
  })
})

