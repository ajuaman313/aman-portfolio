import { exportBackup, readBackup } from './backup'
import { Crop } from './Crop'
import { Palette, rich } from './TextTools'
import { focusAreas, homeStats, homeMessages, type Tone } from './content'
import { sections as pages } from './navigation'
import { useEffect, useState, type ReactNode } from 'react'
import type { Portfolio, ProficiencyGroup, NamedLink } from './content'
import { validPortfolio } from './model'
import { limits } from './assets'
import './editor.css'

const sections = ['Profile','Home','Section labels','Projects','Skills','Proficiency','Experience','Education','Certifications','Achievements','Contact','Files','Artwork','Typography','Backups'] as const
type Slot = keyof typeof limits
type Draft = { content: Portfolio, revision: number, portrait: number | null, resume: number | null }
type Changes = Partial<Record<Slot, File | 'remove'>>
const words = (value: string) => value.split(',').map(s => s.trim()).filter(Boolean)
const defaultFonts = { display: 'Syne', body: 'Inter' } as const

function field(label: string, value: string, update: (v:string) => void, long = false) {
  return <label key={label}>{label}{long
    ? <textarea rows={4} value={value} onChange={e => update(e.target.value)} />
    : <input value={value} onChange={e => update(e.target.value)} />}</label>
}

function collection<T>(items:T[], blank:T, change:(rows:T[])=>void, render:(row:T,set:(v:T)=>void)=>ReactNode, noun='entry', limit=Infinity) {
  return <>
    {items.map((row,i) => <section className="entry" key={i}>
      <div className="entry-head"><small>{noun} {i+1}</small>
        <button disabled={!i} onClick={() => {
          const next = items.slice()
          next.splice(i,1)
          next.splice(i-1,0,row)
          change(next)
        }}>Move up</button>
        <button onClick={() => {
          if (confirm('Remove ' + noun + (noun === 'group' ? ' and its skills, number ' : ' ') + (i+1) + ' from the draft?')) change(items.filter((_,n) => n !== i))
        }}>Remove</button>
      </div>
      {render(row, value => change(items.map((old,n) => n === i ? value : old)))}
    </section>)}
    <button disabled={items.length >= limit} className="add" onClick={() => change([...items,blank])}>+ Add {noun}</button>
  </>
}

function linkFields(links: NamedLink[] = [], change: (rows:NamedLink[])=>void) {
  return <section className="extra-links">
    <p>Additional links ({links.length}/3)</p>
    {collection(links,{name:'',url:''},change,(link,set)=><>
      {field('Link name',link.name,name=>set({...link,name}))}
      {field('Link URL (https://)',link.url,url=>set({...link,url}))}
    </>,'link',3)}
  </section>
}

export function Editor({ signOut, renew }: { signOut:()=>void, renew:(until:number)=>void }) {
  const [section, select] = useState<typeof sections[number]>('Profile')
  const [draft, setDraft] = useState<Draft>()
  const [crop,setCrop] = useState<File>()
  const [files, setFiles] = useState<Changes>({})
  const [dirty, setDirty] = useState(false)
  const [customAvailability, setCustomAvailability] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, notify] = useState('Loading draft…')
  useEffect(() => {
    let active = true
    fetch('/api/admin/draft', { cache: 'no-store' }).then(async response => {
      if (!response.ok) throw new Error()
      const data = await response.json()
      if (active) {
        setDraft(data)
        renew(data.until)
        notify('Draft loaded')
      }
    }).catch(() => { if (active) notify('Could not load the draft. Reload to retry.') })
    return () => { active = false }
  }, [renew])
  useEffect(() => {
    if (!dirty) return
    function warn(event: BeforeUnloadEvent) { event.preventDefault(); event.returnValue = true }
    window.addEventListener('beforeunload',warn)
    return () => window.removeEventListener('beforeunload',warn)
  }, [dirty])

  async function save(publish: boolean) {
    if (!draft || busy) return
    const content = structuredClone(draft.content)
    if (!content.certificateLinks?.some(Boolean)) delete content.certificateLinks
    content.profile.interests = words(content.profile.interests.join(','))
    content.projects.forEach(p => { p.tags = words(p.tags.join(',')) })
    if (!validPortfolio(content)) return notify('Check group, skill and link names, email, HTTPS links, unique lowercase project slugs and percentages (0–100).')
    if (publish && !confirm('Publish all current edits and files to the public portfolio?')) return
    const form = new FormData()
    form.set('revision', String(draft.revision))
    form.set('document', JSON.stringify(content))
    const next = { ...draft, content }
    for (const slot of ['portrait','resume'] as const) {
      const file = files[slot]
      if (file) {
        form.set(slot,file)
        next[slot] = file === 'remove' ? null : file.size
      }
    }
    setBusy(true)
    notify(publish ? 'Publishing…' : 'Saving…')
    try {
      const response = await fetch('/api/admin/' + (publish ? 'publish' : 'draft'), {
        method:'POST', headers:{ 'X-Portfolio-Request':'1' }, body:form,
      })
      if (response.status === 401) return renew(0)
      const result = await response.json()
      if (!response.ok) return notify(result.message || 'Save failed. Please retry.')
      renew(result.until)
      setDraft({ ...next, revision:result.revision })
      setDirty(false)
      setFiles({})
      notify(publish ? 'Changes published' : 'Draft saved')
    } catch { notify('Unable to confirm the save. Check your connection.') }
    finally { setBusy(false) }
  }

  async function download(stage:'draft'|'published') {
    setBusy(true)
    notify('Preparing backup…')
    try {
      renew(await exportBackup(stage))
      notify('Backup prepared. Check your downloads.')
    } catch { notify('Export failed. Check your session and retry.') }
    finally { setBusy(false) }
  }

  async function restore(file:File) {
    if (!draft || busy) return
    setBusy(true)
    try {
      const result=await readBackup(file)
      if (!confirm('Load the '+result.stage+' backup for '+result.content.profile.name+'? This replaces unsaved edits and both file selections. Missing files will be marked for removal.')) return
      setDraft({...draft,content:result.content})
      setFiles(result.files)
      setCustomAvailability(false)
      setDirty(true)
      notify('Backup loaded. Review the content and files before saving.')
    } catch { notify('Cannot read this backup. Check the file and version.') }
    finally { setBusy(false) }
  }

  function changed() { setDirty(true); notify('Unsaved changes') }
  function fields(data: Draft) {
    const d = data.content
    const p = d.profile
    function update(patch: Partial<Portfolio>) {
      setDraft({ ...data, content: { ...d,...patch } })
      changed()
    }
    const profile = (patch: Partial<Portfolio['profile']>) => update({profile:{...p,...patch}})
    const fonts = d.fonts ?? defaultFonts
    const preset = !customAvailability && ['Available','Not available'].includes(p.availability)
    const groups = d.proficiencyGroups ?? (d.proficiency.length ? [{name:'General',ratings:d.proficiency}] : [])
    switch (section) {
      case 'Home': return <>
        <h2>Typing messages</h2><p>Up to six messages, 60 characters each. Remove all to hide.</p>
        <Palette current={d.messageColor ?? 'Lavender'} choose={messageColor=>update({messageColor})}/>
        {collection(homeMessages(d),'',messages=>update({messages}),(msg,set)=>
          <label>Message<input maxLength={60} value={msg} onChange={e=>set(e.target.value)}/></label>,'message',6)}
        <h2>Highlights strip</h2>
        {collection(homeStats(d),{value:'',label:''},stats=>update({stats}),(r,set)=><>
          {field('Value or symbol',r.value,value=>set({...r,value}))}
          {field('Label or tagline',r.label,label=>set({...r,label}))}
        </>,'item',3)}
      </>
      case 'Section labels': return <>
        <p>Leave a label empty to hide it. The Home label replaces the greeting.</p>
        {[...pages,'Project details'].map(page=>{
          const caption=d.captions?.[page] ?? {text:page==='Home' ? d.greeting ?? '// Hello, welcome to my portfolio' : '',color:'Lavender'}
          const save=(text:string,color:Tone)=>update({captions:{...d.captions,[page]:{text,color}}})
          return <section key={page} className="entry">
            {field(page,caption.text,text=>save(text,caption.color))}
            <Palette current={caption.color} choose={color=>save(caption.text,color)}/>
          </section>
        })}
      </>
      case 'Profile': return <>
        {field('Name',p.name,name=>profile({name}))}
        {field('Professional title',p.title,title=>profile({title}))}
        {field('Technical labels (comma separated)',p.interests.join(','),v=>profile({interests:v.split(',')}))}
        {rich('Introduction',p.introduction,d.introMarks,(introduction,introMarks)=>update({profile:{...p,introduction},introMarks}))}
        {rich('Biography',p.biography,d.bioMarks,(biography,bioMarks)=>update({profile:{...p,biography},bioMarks}))}
        <h2>Current focus</h2>
        {collection(focusAreas(d),{title:'',description:'',marks:undefined},
          areas=>update({focusAreas:areas,profile:{...p,focus:''},focusMarks:undefined}),(row,set)=><>
            {field('Focus title',row.title,title=>set({...row,title}))}
            {rich('Focus description',row.description,row.marks,(description,marks)=>set({...row,description,marks}))}
          </>,'focus area')}
        <label>Availability
          <select value={preset ? p.availability : ''} onChange={e=>{
            setCustomAvailability(!e.target.value)
            profile({availability:e.target.value})
          }}>
            <option>Available</option><option>Not available</option><option value="">Add your own text</option>
          </select>
        </label>
        {!preset && field('Custom availability',p.availability,availability=>profile({availability}))}
        <label><input type="checkbox" checked={d.sample} onChange={e=>update({sample:e.target.checked})}/> Show sample content notice</label>
      </>
      case 'Contact': return <>
        {field('Invitation',d.contact ?? 'Interested in embedded systems or a project collaboration?',contact=>update({contact}))}
        {field('Email',p.email,email=>profile({email}))}
        {Object.entries(d.socials).map(([key,url])=>field(key,url,v=>update({socials:{...d.socials,[key]:v}})))}
        {linkFields(d.contactLinks,contactLinks=>update({contactLinks}))}
      </>
      case 'Skills': return collection(d.skills,'',skills=>update({skills}), (v,set)=>field('Skill',v,set))
      case 'Proficiency': return collection<ProficiencyGroup>(groups,{name:'',ratings:[]},
        proficiencyGroups=>update({proficiency:[],proficiencyGroups}), (group,setGroup)=><>
          {field('Group name',group.name,name=>setGroup({...group,name}))}
          {collection<[string,number]>(group.ratings,['',0],ratings=>setGroup({...group,ratings}),([name,value],set)=><>
            {field('Skill name',name,v=>set([v,value]))}
            <label>Percentage<input type="number" min="0" max="100" value={value} onChange={e=>set([name,Number(e.target.value)])}/></label>
          </>,'skill')}
        </>,'group')
      case 'Certifications': return collection(d.certifications.map((name,i)=>({name,url:d.certificateLinks?.[i] ?? ''})),
        {name:'',url:''},rows=>update({certifications:rows.map(r=>r.name),certificateLinks:rows.map(r=>r.url)}),
        (r,set)=><>{field('Certificate and issuer',r.name,name=>set({...r,name}))}
          {field('Credential URL (optional)',r.url,url=>set({...r,url}))}</>)
      case 'Projects': return collection(d.projects,{title:'',slug:'',summary:'',detail:'',status:'In progress',duration:'',tags:[],featured:false},
        projects=>update({projects}),(r,set)=><>
          {field('Title',r.title,title=>set({...r,title}))}
          {field('URL slug (e.g. field-node)',r.slug,slug=>set({...r,slug}))}
          {rich('Summary',r.summary,r.summaryMarks,(summary,summaryMarks)=>set({...r,summary,summaryMarks}))}
          {rich('Description',r.detail,r.detailMarks,(detail,detailMarks)=>set({...r,detail,detailMarks}))}
          {field('Technologies (comma separated)',r.tags.join(','),v=>set({...r,tags:v.split(',')}))}
          {field('GitHub repository URL (optional)',r.github ?? '',github=>set({...r,github}))}
          {linkFields(r.links,links=>set({...r,links}))}
          {field('Status',r.status,status=>set({...r,status}))}
          {field('Duration',r.duration,duration=>set({...r,duration}))}
          <label><input type="checkbox" checked={r.featured} onChange={e=>set({...r,featured:e.target.checked})}/> Featured project</label>
        </>)
      case 'Education': return collection(d.education,{title:'',dates:'',institution:''},education=>update({education}),(r,set)=><>
        {field('Qualification',r.title,title=>set({...r,title}))}
        {field('Institution',r.institution,institution=>set({...r,institution}))}
        {rich('Education description',r.description ?? '',r.marks,(description,marks)=>set({...r,description,marks}))}
        {field('Dates',r.dates,dates=>set({...r,dates}))}
      </>)
      case 'Experience': return collection(d.experience,{role:'',organisation:'',dates:'',description:''},experience=>update({experience}),(r,set)=><>
        {field('Role',r.role,role=>set({...r,role}))}
        {field('Organisation',r.organisation,organisation=>set({...r,organisation}))}
        {field('Dates',r.dates,dates=>set({...r,dates}))}
        {field('Description',r.description,description=>set({...r,description}),true)}
        {field('Link (optional)',r.link ?? '',link=>set({...r,link}))}
      </>)
      case 'Achievements': return collection(d.achievements,{title:'',description:'',date:''},achievements=>update({achievements}),(r,set)=><>
        {field('Title',r.title,title=>set({...r,title}))}
        {rich('Description',r.description,r.marks,(description,marks)=>set({...r,description,marks}))}
        {field('Date',r.date,date=>set({...r,date}))}
        {field('Link (optional)',r.link ?? '',link=>set({...r,link}))}
      </>)
      case 'Backups': return <>
        <h2>Download a backup</h2>
        <p>Each private .aman file includes saved content, the photograph and the résumé if present. Save edits first to include them.</p>
        <div className="backup-actions">
          <button onClick={()=>download('draft')}>Download saved draft</button>
          <button onClick={()=>download('published')}>Download published version</button>
        </div>
        <h2>Restore a backup</h2>
        <p>Use only your own backups. Review the imported version before saving the draft. Publishing requires a separate confirmation.</p>
        <label>Backup file<input type="file" accept=".aman" onChange={e=>{
          const file=e.target.files?.[0]
          e.target.value=''
          if(file) void restore(file)
        }}/></label>
      </>
      case 'Artwork': {
        const motion=d.motion ?? {intensity:1,speed:1}
        return <>
          <p>Adjust floating across all pages. 100% is the original setting.</p>
          {(['intensity','speed'] as const).map(key=><label key={key}>
            Floating {key} · {Math.round(motion[key]*100)}%
            <input type="range" min={key==='speed'?25:0} max={300} step={5}
              value={Math.round(motion[key]*100)} aria-valuetext={Math.round(motion[key]*100)+'%'}
              onChange={e=>update({motion:{...motion,[key]:Number(e.target.value)/100}})}/>
          </label>)}
          <button onClick={()=>update({motion:{intensity:1,speed:1}})}>Reset to 100%</button>
        </>
      }
      case 'Typography': return <>
        <label>Display font<select value={fonts.display} onChange={e=>update({fonts:{...fonts,display:e.target.value==='Inter'?'Inter':'Syne'}})}>
          <option>Syne</option><option>Inter</option></select></label>
        <label>Body font<select value={fonts.body} onChange={e=>update({fonts:{...fonts,body:e.target.value==='Inter'?'Inter':'system-ui'}})}>
          <option>Inter</option><option>system-ui</option></select></label>
      </>
      case 'Files': return (['portrait','resume'] as const).map(slot=>{
        const file = files[slot]
        const portrait = slot==='portrait'
        const accept = portrait ? 'image/*' : 'application/pdf'
        function pick(value?:File) {
          if (!value) return
          if (portrait) return setCrop(value)
          if (!accept.split(',').includes(value.type) || value.size > limits[slot]) return notify('Check the file type and size.')
          if ((data[slot] || file) && !confirm('Replace this file in the draft?')) return
          setFiles({...files,[slot]:value})
          changed()
        }
        return <section className="entry" key={slot}>
          <h2>{portrait?'About portrait':'Résumé PDF'}</h2>
          <p>{portrait?'Choose any browser-readable photo. Crop to a square before saving.':'PDF up to 10 MB'}</p>
          <label className="drop" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault(); if (!busy) pick(e.dataTransfer.files[0])}}>
            Drop a file here or choose one
            <input type="file" accept={accept} onChange={e=>{pick(e.target.files?.[0]);e.target.value=''}}/>
          </label>
          <p>{file==='remove'?'Removal pending':file?.name ?? (data[slot] ? 'Saved · '+data[slot]+' bytes':'No file')}</p>
          {(data[slot] || file) && file!=='remove' && <button onClick={()=>{
            if (confirm('Remove this file from the draft?')) {setFiles({...files,[slot]:'remove'});changed()}
          }}>Remove file</button>}
        </section>
      })
    }
  }

  return <div className="editor">
    {crop && <Crop file={crop} cancel={()=>setCrop(undefined)} apply={photo=>{
      setCrop(undefined)
      if ((draft?.portrait || files.portrait) && !confirm('Replace the draft photo with this crop?')) return
      setFiles({...files,portrait:photo})
      changed()
    }}/>}
    <header><strong>Portfolio editor</strong><span role="status">{message}</span>
      <button disabled={!draft || busy || !dirty} onClick={()=>save(false)}>Save Draft</button>
      <button className="publish" disabled={!draft || busy} onClick={()=>save(true)}>Publish Changes</button>
    </header>
    <nav aria-label="Editor sections">
      {sections.map(name=><button key={name} aria-current={name===section?'page':undefined} onClick={()=>select(name)}>{name}</button>)}
      <a href="/" target="_blank" rel="noopener">View portfolio</a>
      <button disabled={busy} onClick={()=>{if (!dirty || confirm('Discard unsaved changes and sign out?')) signOut()}}>Sign out</button>
    </nav>
    <main key={section}><small>Draft / {section}</small><h1>{section}</h1>
      <fieldset disabled={busy}>{draft && fields(draft)}</fieldset>
    </main>
  </div>
}
