import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import WidgetImage from './WidgetImage.vue'

describe('WidgetImage', () => {
  type BlockOverrides = {
    content?: string
    props?: {
      src?: string
    }
  }

  const factory = (blockOverrides: BlockOverrides = {}) =>
    mount(WidgetImage, {
      props: {
        block: {
          id: 1,
          content: '',
          props: {},
          ...blockOverrides,
        },
      },
    })

  it('по умолчанию показывает плейсхолдер, если нет src', () => {
    const wrapper = factory()
    expect(wrapper.text()).toContain('Дважды кликните, чтобы добавить изображение')
  })

  it('показывает изображение, если передан src', () => {
    const wrapper = factory({ props: { src: 'https://example.com/img.jpg' } as any })
    expect(wrapper.find('img').attributes('src')).toBe('https://example.com/img.jpg')
  })

  it('insertPlaceholder устанавливает тестовый src и эмитит события', async () => {
    const wrapper = factory()

    await wrapper.find('.placeholder-btn').trigger('click')

    const contentEvents = wrapper.emitted('update:content')
    const propsEvents = wrapper.emitted('update:props')

    expect(contentEvents).toBeTruthy()
    expect(propsEvents).toBeTruthy()

    const [{ 0: propsArg }] = propsEvents as any
    expect(propsArg.src).toContain('images.unsplash.com')
  })

  it('загружает файл с диска и эмитит data URL', async () => {
    const dataUrl = 'data:image/png;base64,TEST_DATA'

    const readAsDataURLMock = vi.fn(function (this: FileReader) {
      if (typeof this.onload === 'function') {
        this.onload({
          target: { result: dataUrl },
        } as any)
      }
    })

    // Мокаем FileReader в тестовой среде
    // @ts-expect-error упрощённый мок для jsdom
    global.FileReader = vi.fn(() => ({
      onload: null,
      readAsDataURL: readAsDataURLMock,
      result: dataUrl,
    }))

    const wrapper = factory()

    const input = wrapper.find('.file-input')
    expect(input.exists()).toBe(true)

    const file = new File(['dummy'], 'test.png', { type: 'image/png' })
    await input.trigger('change', { target: { files: [file] } })

    const propsEvents = wrapper.emitted('update:props')
    expect(propsEvents).toBeTruthy()

    const lastEvent = propsEvents![propsEvents!.length - 1] as any[]
    expect(lastEvent[0].src).toBe(dataUrl)
  })
})

