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

test('proficiency groups keep independent ratings and reject ambiguous or invalid documents', () => {
  const group = { name: 'Languages', ratings: [['English', 80]] }
  const data = { ...sample, proficiency: [], proficiencyGroups: [group] }
  expect(validPortfolio(data)).toBe(true)
  expect(validPortfolio({ ...sample, proficiencyGroups: [group] })).toBe(false)
  expect(validPortfolio({ ...data, proficiencyGroups: [{ ...group, ratings: [['English', -1]] }] })).toBe(false)
  expect(validPortfolio({ ...data, proficiencyGroups: [{ ...group, name: ' ' }] })).toBe(false)
})

test('project and contact links require names, HTTPS and at most three entries each', () => {
  const link = { name: 'Demo', url: 'https://example.com' }
  const check = (links: typeof link[], expected: boolean) => {
    expect(validPortfolio({ ...sample, contactLinks: links })).toBe(expected)
    expect(validPortfolio({ ...sample, projects: [{ ...sample.projects[0], links }] })).toBe(expected)
  }
  check([link,link,link], true)
  check([link,link,link,link], false)
  check([{ ...link, name: ' ' }], false)
  check([{ ...link, url: 'javascript:alert(1)' }], false)
})

test('presentation options accept only palette colours, bounded ranges and short lists', () => {
  const mark = { start:0,end:5,color:'Mint' }
  expect(validPortfolio({...sample,introMarks:[mark],messages:['Test'],captions:{About:{text:'Hello',color:'Sky'}}})).toBe(true)
  for (const patch of [{introMarks:[mark,mark]}, {bioMarks:[{...mark,end:10000}]},
    {messageColor:'red'}, {messages:Array(7).fill('a')}, {messages:['a'.repeat(61)]},
    {stats:Array(4).fill({label:'Test',value:'0'})}, {captions:{Home:{text:'Test',color:'red'}}}])
    expect(validPortfolio({...sample,...patch})).toBe(false)
})

test('focus areas allow separate entries with validated highlights', () => {
  const row = { title:'Design',description:'PCB',marks:[{start:0,end:3,color:'Mint'}] }
  expect(validPortfolio({...sample,focusAreas:[row]})).toBe(true)
  expect(validPortfolio({...sample,focusAreas:[]})).toBe(true)
  expect(validPortfolio({...sample,focusAreas:[{...row,description:'X'}]})).toBe(false)
  expect(validPortfolio({...sample,focusAreas:[{description:'Missing title'}]})).toBe(false)
})

test('floating controls accept defaults and reject unsafe settings', () => {
  expect(validPortfolio({...sample,motion:{speed:1.25,intensity:0}})).toBe(true)
  for (const motion of [{speed:0,intensity:1},{speed:1,intensity:4},{speed:'2',intensity:1}])
    expect(validPortfolio({...sample,motion})).toBe(false)
})
