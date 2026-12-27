import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import UiSwitch from '../UiSwitch.vue'

describe('UiSwitch', () => {
  it('labels the control and emits the boolean selection', async () => {
    const wrapper = mount(UiSwitch, { props: { label: 'Email', modelValue: false, description: 'Status pesanan' } })
    const input = wrapper.get('input[role="switch"]')
    expect(wrapper.get('[id="' + input.attributes('aria-labelledby') + '"]').text()).toBe('Email')
    expect(wrapper.get('[id="' + input.attributes('aria-describedby') + '"]').text()).toBe('Status pesanan')
    await input.setValue(true)
    expect(wrapper.emitted('update:modelValue')).toEqual([[true]])
    expect(wrapper.emitted('change')).toEqual([[true]])
  })

  it.each(['disabled', 'loading'])('blocks changes while %s', state => {
    const wrapper = mount(UiSwitch, { props: { label: 'Email', modelValue: true, [state]: true } })
    const input = wrapper.get('input').element
    expect(input.disabled).toBe(true)
    input.click()
    expect(wrapper.emitted('change')).toBeUndefined()
  })
})
