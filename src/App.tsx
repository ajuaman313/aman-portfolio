import { Copy, TypeLine } from './Presentation'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { activate, close, pathFor, sections, type Section, type Tabs } from './navigation'
import { Icon } from './Icon'
import { Artwork, Cursor } from './Details'
import { Search } from './Search'

import { Highlights, PublicPage, Shortcut, Tags } from './Pages'
import { publication } from './publication'

function Sidebar({ current, select, toggle, expanded, mobile }: {
  current: Section, select: (item: Section) => void, toggle: () => void, expanded: boolean, mobile?: boolean
}) {
  const action = mobile ? 'Close navigation' : expanded ? 'Collapse sidebar' : 'Expand sidebar'
  return <nav className="sidebar" aria-label="Explorer">
    <div className="sidehead">
      <div><small>Navigation</small>Explorer</div>
      <button onClick={toggle} title={action} aria-label={action} aria-expanded={expanded}><Icon name="Menu" /></button>
    </div>
    {sections.filter(item => item !== 'Achievements').map(item =>
      <button key={item} aria-label={item} title={item} aria-current={current === item ? 'page' : undefined}
        onClick={() => select(item)}><Icon name={item} /><span>{item}</span></button>)}
    <Shortcut name="Resume" />
    <div className="sidebar-grid" aria-hidden="true" />
  </nav>
}

function Welcome({ select,paused }: { paused:boolean, select: (item: Section) => void }) {
  return <div className="welcome">
    <div className="intro">
      <p className={"hello "+(publication.captions?.Home?.color ?? "")}>{publication.captions?.Home?.text ?? publication.greeting ?? '// Hello, welcome to my portfolio'}</p>
      <h1>{publication.profile.name}</h1>
      <p className="role">{publication.profile.title}</p>
      <TypeLine paused={paused}/>
      <Tags items={publication.profile.interests} />
      <p className="summary"><Copy text={publication.profile.introduction} marks={publication.introMarks}/></p>
      <div className="actions">
        <button onClick={() => select('Projects')}><Icon name="Projects" />View Projects</button>
        <button onClick={() => select('About')}><Icon name="Profile" />About Me</button>
        <button onClick={() => select('Contact')}><Icon name="Mail" />Contact</button>
      </div>
    </div>
    {publication.sample && <small className="sample">Sample content</small>}
    <Highlights />
  </div>
}

function hint(target: EventTarget | null) {
  if (!(target instanceof Element)) return ''
  const control = target.closest('button, a, input, [role=option]')
  return control?.getAttribute('aria-label') || control?.textContent || ''
}

export function App() {
  const [paused, setPaused] = useState(() => {
    try { return window.localStorage.getItem('motion') === 'off' }
    catch { return false }
  })
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const slug = pathname.startsWith('/projects/') ? pathname.slice(10) : undefined
  const current = slug ? 'Projects' : sections.find(name => pathFor(name) === pathname) ?? 'Home'
  const [tabs, setTabs] = useState<Tabs>({ open: [current], recent: [current] })
  const [collapsed, setCollapsed] = useState(false)
  const [context, setContext] = useState('')
  const [revision, setRevision] = useState(0)
  const drawer = useRef<HTMLDialogElement>(null)
  const workspace = useRef<HTMLElement>(null)
  const offsets = useRef<Record<string, number>>({})

  // Router navigation can commit after a close update. Only activate on route changes.
  const [previous, setPrevious] = useState(current)
  if (previous !== current) {
    setPrevious(current)
    setTabs(activate(tabs, current))
  }

  useEffect(() => {
    document.title = (publication.projects.find(item => item.slug === slug)?.title ?? current) + ' · ' + publication.profile.name + ' Portfolio'
    if (workspace.current) workspace.current.scrollTop = offsets.current[pathname] ?? 0
    workspace.current?.focus({ preventScroll: true })
    const wide = matchMedia('(min-width: 1024px)')
    const dismiss = () => drawer.current?.close()
    wide.addEventListener('change', dismiss)
    return () => wide.removeEventListener('change', dismiss)
  }, [current, pathname, revision])

  function select(item: Section) {
    drawer.current?.close()
    setContext('')
    if (pathname !== pathFor(item)) navigate(pathFor(item))
    workspace.current?.focus({ preventScroll: true })
  }

  function remove(item: Section) {
    const next = close(tabs, item)
    delete offsets.current[pathFor(item)]
    setTabs(next)
    select(next.recent[0])
  }

  return <div className={collapsed ? 'shell collapsed' : 'shell'}
    onMouseOver={e => setContext(hint(e.target))} onMouseLeave={() => setContext('')}
    onFocus={e => setContext(hint(e.target))} onBlur={() => setContext('')}>
    <a className="skip" href="#workspace" onClick={e=>{e.preventDefault();workspace.current?.focus()}}>Skip to content</a><header>
      <div className="top">
        <button className="drawer-toggle" aria-label="Open navigation" onClick={() => drawer.current?.showModal()}><Icon name="Menu" /></button>
        <button className="reload" title="Reload section" aria-label="Reload section"
          onClick={() => { delete offsets.current[pathname]; setRevision(value => value + 1) }}><Icon name="Reload" /></button>
        <nav className="tabs" aria-label="Open sections">
          {tabs.open.map(item => <div key={item} className={item === current ? 'tab active' : 'tab'}
            onKeyDown={e => { if (e.key === 'Delete') remove(item) }}>
            <button title={item} onClick={() => select(item)} aria-current={item === current ? 'page' : undefined}>
              <Icon name={item} /><span>{item}</span>
            </button>
            <button disabled={tabs.open.length === 1 && item === 'Home'} aria-label={'Close ' + item} onClick={() => remove(item)}><Icon name="Close" /></button>
          </div>)}
        </nav>
        <Search select={(section, project) => project ? navigate('/projects/' + project) : select(section)} />
      </div>
      <nav className="quick" aria-label="Quick access">
        <Shortcut name="Resume" />
        <button aria-label="Achievements" onClick={() => select('Achievements')}><Icon name="Achievements" /><span>Achievements</span></button>
        <Shortcut name="GitHub" />
        <Shortcut name="LinkedIn" />
        <Shortcut name="Instagram" />
        <button title="Administrator" aria-label="Administrator" onClick={() => location.assign("/admin")}><Icon name="Profile" /></button>
      </nav>
    </header>
    <aside><Sidebar current={current} select={select} expanded={!collapsed} toggle={() => setCollapsed(!collapsed)} /></aside>
    <dialog ref={drawer} aria-label="Navigation" onClick={e => { if (e.target === drawer.current) drawer.current.close() }}>
      <Sidebar current={current} select={select} expanded mobile toggle={() => drawer.current?.close()} />
    </dialog>
    <main id="workspace" ref={workspace} tabIndex={-1} aria-label={current}
      onScroll={e => { offsets.current[pathname] = e.currentTarget.scrollTop }}>
      <div className={paused ? 'scene paused' : 'scene'}>
        <Artwork home={current === 'Home'} paused={paused} />
        <button className="motion" aria-label={paused ? 'Play artwork' : 'Pause artwork'} onClick={() => {
          setPaused(!paused)
          try { localStorage.setItem('motion', paused ? 'on' : 'off') }
          catch { /* The toggle still works without persistent storage. */ }
        }}><Icon name={paused ? 'Play' : 'Pause'} /></button>
        <div className="page" key={pathname + revision}>
          {current === 'Home' ? <Welcome paused={paused} select={select} /> :
            <PublicPage section={current} slug={slug} />}
        </div>
      </div>
    </main>
    <footer><span>Currently on {current}</span><span>{context}</span><span className={publication.profile.availability === 'Available' ? 'available' : undefined}>{publication.profile.availability}</span></footer>
    <Cursor />
  </div>
}
