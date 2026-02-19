import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import PreviewModal from './PreviewModal.vue'

describe('PreviewModal', () => {
  it('прокидывает html в iframe через srcdoc', () => {
    const html = '<h1>Test</h1>'
    const wrapper = mount(PreviewModal, {
      props: { html },
      global: {
        stubs: {
          'el-dialog': {
            template: '<div><slot /><slot name="footer" /></div>',
          },
          'el-button': {
            template: '<button><slot /></button>',
          },
        },
      },
    })

    // Открываем модалку через публичный метод show
    ;(wrapper.vm as any).show()

    const iframe = wrapper.find('iframe')
    expect(iframe.exists()).toBe(true)
    expect(iframe.attributes('srcdoc')).toBe(html)
  })
})

