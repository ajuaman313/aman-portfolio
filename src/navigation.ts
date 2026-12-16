export const sections = ['Home', 'Skills', 'Projects', 'Experience', 'About', 'Contact', 'Achievements'] as const
export type Section = typeof sections[number]
export const pathFor = (section: Section) => section === 'Home' ? '/' : '/' + section.toLowerCase()

export function searchSections(query: string) {
  return sections.filter(item => item.toLowerCase().includes(query.trim().toLowerCase()))
}

// Display order stays stable while recency determines eviction and close behaviour.
export type Tabs = { open: Section[], recent: Section[] }
export function activate(tabs: Tabs, item: Section): Tabs {
  const recent = [item, ...tabs.recent.filter(name => name !== item)].slice(0, 4)
  const open = tabs.open.includes(item)
    ? tabs.open
    : [...tabs.open.filter(name => recent.includes(name)), item]
  return { open, recent }
}

export function close(tabs: Tabs, item: Section): Tabs {
  if (tabs.open.length === 1) return { open: ['Home'], recent: ['Home'] }
  return {
    open: tabs.open.filter(name => name !== item),
    recent: tabs.recent.filter(name => name !== item),
  }
}

import { publication } from './publication'

type Result = { label: string, section: Section, slug?: string }
export function searchPortfolio(query: string): Result[] {
  const { projects, skills, proficiency, certifications } = publication
  const term = query.trim().toLowerCase()
  const results: Result[] = searchSections(term).map(section => ({ section, label: section }))
  if (!term) return results
  const matches = (text: string) => text.toLowerCase().includes(term)
  for (const project of projects) {
    if (matches([project.title, ...project.tags, project.summary, project.detail].join(' ')))
      results.push({ section: 'Projects', label: project.title, slug: project.slug })
  }
  const grouped = publication.proficiencyGroups?.flatMap(g => [g.name, ...g.ratings.map(([name]) => name)]) ?? []
  for (const label of new Set([...skills, ...proficiency.map(([name]) => name), ...grouped])) {
    if (matches(label)) results.push({ section: 'Skills', label })
  }
  for (const label of certifications) {
    if (matches(label)) results.push({ section: 'About', label })
  }
  return results
}
