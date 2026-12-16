import { tones } from './content.ts'
import type { Portfolio } from './content'

const text = (v: unknown): v is string => typeof v === 'string'
const strings = (v: unknown) => Array.isArray(v) && v.every(text)
const record = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

function fields(value: unknown, names: string[], extra: string[] = []): value is Record<string, unknown> {
  return record(value) && names.every(key => text(value[key])) &&
    Object.keys(value).every(key => names.includes(key) || extra.includes(key))
}

function https(value: unknown) {
  return text(value) && URL.canParse(value) && new URL(value).protocol === 'https:'
}

const optionalLink = (url: unknown) => url === undefined || url === '' || https(url)

const named = (value: unknown) => text(value) && value.trim().length > 0
const links = (rows: unknown) => rows === undefined || (Array.isArray(rows) && rows.length <= 3 &&
  rows.every(row => fields(row,['name','url']) && named(row.name) && https(row.url)))
const ratings = (rows: unknown, requireName = false) => Array.isArray(rows) &&
  rows.every(pair => Array.isArray(pair) && pair.length === 2 &&
    (requireName ? named(pair[0]) : text(pair[0])) &&
    Number.isFinite(pair[1]) && pair[1] >= 0 && pair[1] <= 100)

const tone = (value:unknown) => tones.some(t=>t===value)
function marks(rows:unknown, value:unknown) {
  if (rows === undefined) return true
  let last = 0
  return text(value) && Array.isArray(rows) && rows.every(r=>{
    if (!fields(r,['color'],['start','end']) || !tone(r.color)) return false
    const {start,end} = r
    if (typeof start !== 'number' || typeof end !== 'number' || !Number.isInteger(start) ||
      !Number.isInteger(end) || start < last || end <= start || end > value.length) return false
    last = end
    return true
  })
}

export function validPortfolio(v: unknown): v is Portfolio {
  if (!fields(v, [], ['motion','messages','messageColor','captions','stats','introMarks','bioMarks','focusMarks','focusAreas','profile','skills','projects','proficiency','proficiencyGroups','certifications','socials',
    'education','experience','achievements','sample','fonts','greeting','contact','contactLinks','certificateLinks'])) return false
  if (v.focusAreas !== undefined && (!Array.isArray(v.focusAreas) || !v.focusAreas.every(row =>
    fields(row,['title','description'],['marks']) && marks(row.marks,row.description)))) return false
  if (v.motion !== undefined && (!fields(v.motion,[],['speed','intensity']) ||
    typeof v.motion.speed !== 'number' || !(v.motion.speed >= .25 && v.motion.speed <= 3) ||
    typeof v.motion.intensity !== 'number' || !(v.motion.intensity >= 0 && v.motion.intensity <= 3))) return false
  if (v.messages !== undefined && (!Array.isArray(v.messages) || v.messages.length > 6 ||
    !v.messages.every(m=>text(m) && m.length<=60))) return false
  if (v.messageColor !== undefined && !tone(v.messageColor)) return false
  if (v.captions !== undefined && (!fields(v.captions,[],['Home','About','Projects','Project details','Skills','Experience','Contact','Achievements']) ||
    !Object.values(v.captions).every(c=>fields(c,['text','color']) && tone(c.color)))) return false
  if (v.stats !== undefined && (!Array.isArray(v.stats) || v.stats.length>3 ||
    !v.stats.every(r=>fields(r,['label','value'])))) return false
  if (v.fonts !== undefined && (!fields(v.fonts, ['display','body']) ||
    !['Syne','Inter'].includes(String(v.fonts.display)) || !['Inter','system-ui'].includes(String(v.fonts.body)))) return false
  if (v.certificateLinks !== undefined && (!Array.isArray(v.certificateLinks) || !v.certificateLinks.every(optionalLink))) return false
  return links(v.contactLinks) && (v.greeting === undefined || text(v.greeting)) && (v.contact === undefined || text(v.contact)) &&
    typeof v.sample === 'boolean' &&
    fields(v.profile, ['name','title','introduction','biography','focus','email','availability'], ['interests']) &&
    marks(v.introMarks,v.profile.introduction) && marks(v.bioMarks,v.profile.biography) && marks(v.focusMarks,v.profile.focus) &&
    strings(v.profile.interests) && /^[^\s@?&#]+@[^\s@?&#]+$/.test(String(v.profile.email)) &&
    fields(v.socials, ['GitHub','LinkedIn','Instagram']) &&
    Object.values(v.socials).every(url => text(url) && URL.canParse(url) && new URL(url).protocol === 'https:') &&
    strings(v.skills) && strings(v.certifications) &&
    ratings(v.proficiency) &&
    (v.proficiencyGroups === undefined || (Array.isArray(v.proficiency) && !v.proficiency.length &&
      Array.isArray(v.proficiencyGroups) && v.proficiencyGroups.every(group =>
        fields(group,['name'],['ratings']) && named(group.name) && ratings(group.ratings,true)))) &&
    Array.isArray(v.education) && v.education.every(row => fields(row, ['dates','title','institution'],['description','marks']) && (row.description===undefined || text(row.description)) && marks(row.marks,row.description)) &&
    Array.isArray(v.experience) && v.experience.every(row => fields(row, ['dates','role','organisation','description'], ['link']) && optionalLink(row.link)) &&
    Array.isArray(v.achievements) && v.achievements.every(row => fields(row, ['title','description','date'], ['link','marks']) && marks(row.marks,row.description) && optionalLink(row.link)) &&
    Array.isArray(v.projects) && v.projects.every(row =>
      fields(row, ['slug','title','summary','detail','status','duration'], ['tags','featured','github','links','summaryMarks','detailMarks']) && marks(row.summaryMarks,row.summary) && marks(row.detailMarks,row.detail) && links(row.links) &&
      (!row.github ? row.github === undefined || row.github === '' : https(row.github) && new URL(String(row.github)).hostname === 'github.com') &&
      /^[a-z0-9]+(-[a-z0-9]+)*$/.test(String(row.slug)) && strings(row.tags) && typeof row.featured === 'boolean') &&
    new Set(v.projects.map(row => row.slug)).size === v.projects.length
}
