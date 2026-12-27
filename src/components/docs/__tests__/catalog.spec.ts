import { describe, expect, it } from 'vitest'
import { docs } from '../catalog'

const sources = import.meta.glob<string>('../examples/*.vue', { query: '?raw', import: 'default' })

describe('component documentation', () => {
  it('assigns one unique URL to each runnable example', () => {
    const paths = docs.map(doc => `../examples/${doc.id}.vue`)
    expect(paths.sort()).toEqual(Object.keys(sources).sort())
  })

  it('documents components used in the matching example', async () => {
    for (const doc of docs) {
      const source = await sources[`../examples/${doc.id}.vue`]()
      expect(source, doc.name).toContain(doc.component)
      expect(doc.api.length).toBeGreaterThan(0)
    }
  })
})
