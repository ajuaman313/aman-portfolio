import type { Portfolio } from './content'

const text = (v: unknown): v is string => typeof v === 'string'
const strings = (v: unknown) => Array.isArray(v) && v.every(text)
const record = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

function fields(value: unknown, names: string[], extra: string[] = []): value is Record<string, unknown> {
  return record(value) && names.every(key => text(value[key])) &&
    Object.keys(value).every(key => names.includes(key) || extra.includes(key))
}

export function validPortfolio(v: unknown): v is Portfolio {
  if (!fields(v, [], ['profile','skills','projects','proficiency','certifications','socials',
    'education','experience','achievements','sample'])) return false
  return typeof v.sample === 'boolean' &&
    fields(v.profile, ['name','title','introduction','biography','focus','email','availability'], ['interests']) &&
    strings(v.profile.interests) && /^[^\s@?&#]+@[^\s@?&#]+$/.test(String(v.profile.email)) &&
    fields(v.socials, ['GitHub','LinkedIn','Instagram']) &&
    Object.values(v.socials).every(url => text(url) && URL.canParse(url) && new URL(url).protocol === 'https:') &&
    strings(v.skills) && strings(v.certifications) &&
    Array.isArray(v.proficiency) && v.proficiency.every(pair => Array.isArray(pair) &&
      pair.length === 2 && text(pair[0]) && Number.isFinite(pair[1]) && pair[1] >= 0 && pair[1] <= 100) &&
    Array.isArray(v.education) && v.education.every(row => fields(row, ['dates','title','institution'])) &&
    Array.isArray(v.experience) && v.experience.every(row => fields(row, ['dates','role','organisation','description'])) &&
    Array.isArray(v.achievements) && v.achievements.every(row => fields(row, ['title','description','date'])) &&
    Array.isArray(v.projects) && v.projects.every(row =>
      fields(row, ['slug','title','summary','detail','status','duration'], ['tags','featured']) &&
      /^[a-z0-9]+(-[a-z0-9]+)*$/.test(String(row.slug)) && strings(row.tags) && typeof row.featured === 'boolean') &&
    new Set(v.projects.map(row => row.slug)).size === v.projects.length
}
