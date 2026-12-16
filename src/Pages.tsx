import { Photo, Copy, Caption } from './Presentation'
import { focusAreas, homeStats } from './content'
import { Link } from 'react-router'
import { Icon } from './Icon'
import type { Project, NamedLink } from './content'
import { publication } from './publication'
import type { Section } from './navigation'

export function Tags({ items, links }: { items: string[], links?: string[] }) {
  return <ul className="tags">{items.map((item,i) => <li key={i}>{links?.[i] ? <a href={links[i]} target="_blank" rel="noopener noreferrer">{item}</a> : item}</li>)}</ul>
}

export function Shortcut({ name }: { name: keyof typeof publication.socials | 'Resume' }) {
  const { socials, resume, sample } = publication
  const content = <><Icon name={name} /><span>{name}</span></>
  if (name === 'Resume') return !resume ? null : <a href={resume} download={sample ? "Aman-sample-resume.pdf" : "resume.pdf"}
    aria-label={sample ? 'Download sample resume' : 'Download resume'} title={sample ? 'Download sample resume' : 'Download resume'}>{content}</a>
  const label = name === 'GitHub' || !sample ? name + ' profile' : name + ' homepage (placeholder)'
  return <a href={socials[name]} target="_blank" rel="noopener noreferrer" title={label} aria-label={label}>{content}</a>
}

function ExtraLinks({ links }: { links?: NamedLink[] }) {
  return links?.map(({name,url},i) =>
    <a key={i} href={url} target="_blank" rel="noopener noreferrer">
      <Icon name="Link" />{name}<Icon name="Arrow" />
    </a>)
}

function ProjectCard({ project }: { project: Project }) {
  return <Link aria-label={'Open ' + project.title} className="card project" to={'/projects/' + project.slug}>
    <small>{project.featured && 'Featured · '}{project.status} · {project.duration}</small>
    <h2>{project.title} <Icon name="Arrow" /></h2><p><Copy text={project.summary} marks={project.summaryMarks}/></p><Tags items={project.tags} />
  </Link>
}

export function Highlights() {
  const { projects } = publication
  const stats = homeStats(publication)
  return <div className="highlights">
    <section className="card"><h2>Featured projects</h2>
      {projects.filter(item => item.featured).slice(0, 2).map(item =>
        <Link aria-label={'Open ' + item.title} key={item.slug} to={'/projects/' + item.slug}>
          <strong>{item.title} <Icon name="Arrow" /></strong><span>{item.tags.join(' · ')}</span>
        </Link>)}
    </section>
    {!!stats.length && <dl className="card stats">{stats.map(({label,value},i)=>
      <div key={i}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
  </div>
}

function About() {
  const areas=focusAreas(publication)
  const { profile, education, certifications, portrait } = publication
  return <>
    <div className="bio">
      <div><p><Copy text={profile.biography} marks={publication.bioMarks}/></p>
        {!!areas.length && <><h2>Current focus</h2>
          {areas.map((area,i)=><section className="focus-area" key={i}>
            {area.title && <h3>{area.title}</h3>}
            <p><Copy text={area.description} marks={area.marks}/></p>
          </section>)}</>}
        <Shortcut name="Resume" />
      </div>
      {portrait ? <Photo/> : <div className="portrait"><Icon name="Profile" />Profile photo placeholder</div>}
    </div>
    <h2>Education</h2>
    <div className="timeline">
      {education.map(row => <article key={row.dates + row.title}><small>{row.dates}</small>
        <h3>{row.title}</h3>{row.institution}{row.description && <p><Copy text={row.description} marks={row.marks}/></p>}</article>)}
    </div>
    <h2>Certifications</h2><Tags links={publication.certificateLinks} items={certifications} />
    <p className="copyright">© {new Date().getFullYear()} {profile.name} <span>All rights reserved.</span></p>
  </>
}

export function PublicPage({ section, slug }: { section: Exclude<Section, 'Home'>, slug?: string }) {
  const { projects, skills, proficiency, socials, experience, achievements, profile, sample } = publication
  if (section === 'Achievements' && !achievements.length && !publication.captions?.Achievements?.text) return null
  const project = projects.find(item => item.slug === slug)
  return <div className="content">
    <Caption name={slug ? 'Project details' : section}/>
    <h1>{slug ? project?.title ?? 'Project unavailable' : section}</h1>
    {section === 'Projects' && (slug ? <>
      {project && <article className="detail">
        <small>{project.status} · {project.duration}</small>
        <p><Copy text={project.summary} marks={project.summaryMarks}/></p><Tags items={project.tags} /><p><Copy text={project.detail} marks={project.detailMarks}/></p>
        <div className="project-links">
          <a href={project.github || socials.GitHub} target="_blank" rel="noopener noreferrer"><Icon name="GitHub" />View in GitHub <Icon name="Arrow" /></a>
          <ExtraLinks links={project.links} />
        </div>
      </article>}
      <Link to="/projects">All projects</Link>
    </> : <div className="projects">{[...projects].sort((a,b) => Number(b.featured)-Number(a.featured))
      .map(item => <ProjectCard project={item} key={item.slug} />)}</div>)}
    {section === 'Skills' && <>
      <Tags items={skills} />
      <h2>Proficiency</h2>
      <div className="proficiency">{(publication.proficiencyGroups ?? [{name:'',ratings:proficiency}])
        .map((group,i) => group.ratings.length > 0 && <section key={i}>
          {group.name && <h3>{group.name}</h3>}
          <div className="meters">{group.ratings.map(([name, value],j) =>
            <label key={j}>{name}<span>{value}%</span><span className="track"><progress aria-label={name} value={value} max="100" /></span></label>)}</div>
        </section>)}</div>
    </>}
    {section === 'About' && <About />}
    {section === 'Experience' && <div className="timeline">
      {experience.map(row => <article key={row.dates + row.role}><small>{row.dates}</small>
        <h2>{row.role}</h2><strong>{row.organisation}</strong><p>{row.description}</p>{row.link && <a href={row.link} target="_blank" rel="noopener noreferrer">Learn more</a>}</article>)}
    </div>}
    {section === 'Achievements' && achievements.map(row => <article key={row.title}>
      <small>{row.date}</small><h2>{row.title}</h2><p><Copy text={row.description} marks={row.marks}/></p>{row.link && <a href={row.link} target="_blank" rel="noopener noreferrer">Learn more</a>}</article>)}
    {section === 'Contact' && <>
      <p>{publication.contact ?? 'Interested in embedded systems or a project collaboration?'}</p>
      <a href={'mailto:' + profile.email}><Icon name="Mail" />{profile.email}</a>
      {sample && <p>The email is a placeholder. LinkedIn and Instagram open their homepages.</p>}
      <div className="contacts"><Shortcut name="GitHub" /><Shortcut name="LinkedIn" /><Shortcut name="Instagram" /><ExtraLinks links={publication.contactLinks} /></div>
    </>}
  </div>
}
