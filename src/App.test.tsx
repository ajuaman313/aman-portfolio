import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { expect, test } from 'vitest'
import { App } from './App'

test('the root URL renders the application landmark', () => {
  const html = renderToStaticMarkup(
    <MemoryRouter initialEntries={['/']}>
      <App />
    </MemoryRouter>,
  )
  expect(html).toContain('<main')
})

test('a direct section URL selects its tab and renders experience', () => {
  const html = renderToStaticMarkup(
    <MemoryRouter initialEntries={['/experience']}>
      <App />
    </MemoryRouter>,
  )
  expect(html).toContain('<h1>Experience</h1>')
  expect(html).toContain('Close Experience')
  expect(html).toContain('Embedded systems intern')
})

test('project permalinks render project details and keep Projects active', () => {
  const html = renderToStaticMarkup(<MemoryRouter initialEntries={['/projects/field-node']}><App /></MemoryRouter>)
  expect(html).toContain('<h1>Field Node</h1>')
  expect(html).toContain('Close Projects')
  expect(html).toContain('6 weeks')
})

test('Achievements has an empty workspace', () => {
  const html = renderToStaticMarkup(<MemoryRouter initialEntries={['/achievements']}><App /></MemoryRouter>)
  expect(html).toContain('<div class="page"></div>')
})
