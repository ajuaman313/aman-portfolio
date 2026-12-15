import { expect, test } from 'vitest'
import { validPortfolio } from './model'
import { sample } from './content'

test('the sample and an empty independent proficiency collection are valid', () => {
  expect(validPortfolio(sample)).toBe(true)
  expect(validPortfolio({ ...sample, proficiency: [] })).toBe(true)
})

test.each([
  { proficiency: [['Design', 101]] },
  { skills: [false] },
  { projects: [sample.projects[0], sample.projects[0]] },
  { socials: { ...sample.socials, GitHub: 'javascript:alert(1)' } },
  { profile: { ...sample.profile, email: 'invalid' } },
  { privateNotes: 'should never be published' },
])('rejects invalid content %j', fields => {
  expect(validPortfolio({ ...sample, ...fields })).toBe(false)
})
