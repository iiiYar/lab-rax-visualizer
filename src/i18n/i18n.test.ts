import { describe, expect, it } from 'vitest'
import { en } from './en'
import { ar } from './ar'
import { format, translate } from './index'

describe('i18n', () => {
  it('has an Arabic string for every key', () => {
    for (const key of Object.keys(en) as (keyof typeof en)[]) expect(ar[key]?.length).toBeGreaterThan(0)
  })
  it('fills placeholders', () => {
    expect(format('{n}U rack', { n: 6 })).toBe('6U rack')
    expect(translate('ar', 'undo')).toBe('تراجع')
  })
})
