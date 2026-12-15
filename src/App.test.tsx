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
