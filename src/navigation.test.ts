import { searchPortfolio } from "./navigation"
import { expect, test } from 'vitest'
import { activate, close, searchSections, type Tabs } from './navigation'

const initial: Tabs = { open: ['Home'], recent: ['Home'] }
const four = activate(activate(activate(initial, 'Skills'), 'About'), 'Projects')

test('reactivation keeps tab order and protects the last active section from eviction', () => {
  const revisited = activate(four, 'Home')
  expect(revisited.open).toEqual(four.open)
  expect(activate(revisited, 'Experience').open).toEqual(['Home', 'About', 'Projects', 'Experience'])
})

test('closing returns to the last active section or Home for the final tab', () => {
  expect(close(four, 'Projects').recent[0]).toBe('About')
  expect(close(four, 'Skills').recent[0]).toBe('Projects')
  expect(close({ open: ['Skills'], recent: ['Skills'] }, 'Skills')).toEqual(initial)
})

test('search matches partial section names and ignores case and surrounding spaces', () => {
  expect(searchSections('  PROj ')).toEqual(['Projects'])
  expect(searchSections('absent')).toEqual([])
})

test('portfolio search finds tags, skills and certificates', () => {
  expect(searchPortfolio('fft')[0].slug).toBe('signal-desk')
  expect(searchPortfolio('PCB layout')[0].section).toBe('Skills')
  expect(searchPortfolio('fundamentals')[0].section).toBe('About')
})
