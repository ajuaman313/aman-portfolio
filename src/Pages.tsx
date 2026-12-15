import { Link } from 'react-router'
import { Icon } from './Icon'
import type { Project } from './content'
import { publication } from './publication'
import type { Section } from './navigation'

export function Tags({ items }: { items: string[] }) {
  return <ul className="tags">{items.map(item => <li key={item}>{item}</li>)}</ul>
}

export function Shortcut({ name }: { name: keyof typeof publication.socials | 'Resume' }) {
  const { socials, resume, sample } = publication
  const content = <><Icon name={name} /><span>{name}</span></>
  if (name === 'Resume') return !resume ? null : <a href={resume} download={sample ? "Aman-sample-resume.pdf" : "resume.pdf"}
    aria-label={sample ? 'Download sample resume' : 'Download resume'} title={sample ? 'Download sample resume' : 'Download resume'}>{content}</a>
  const label = name === 'GitHub' || !sample ? name + ' profile' : name + ' homepage (placeholder)'
  return <a href={socials[name]} target="_blank" rel="noopener noreferrer" title={label} aria-label={label}>{content}</a>
}

function ProjectCard({ project }: { project: Project }) {
  return <Link aria-label={'Open ' + project.title} className="card project" to={'/projects/' + project.slug}>
    <small>{project.featured && 'Featured · '}{project.status} · {project.duration}</small>
    <h2>{project.title} <Icon name="Arrow" /></h2><p>{project.summary}</p><Tags items={project.tags} />
  </Link>
}

export function Highlights() {
  const { projects, skills } = publication
  return <div className="highlights">
    <section className="card"><h2>Featured projects</h2>
      {projects.filter(item => item.featured).slice(0, 2).map(item =>
        <Link aria-label={'Open ' + item.title} key={item.slug} to={'/projects/' + item.slug}>
          <strong>{item.title} <Icon name="Arrow" /></strong><span>{item.tags.join(' · ')}</span>
        </Link>)}
    </section>
    <section className="card"><h2>Skills overview</h2><Tags items={skills.slice(0, 6)} /></section>
  </div>
}

function About() {
  const { profile, education, certifications, portrait } = publication
  return <>
    <div className="bio">
      <div><p>{profile.biography}</p>
        <h2>Current focus</h2><p>{profile.focus}</p>
        <Shortcut name="Resume" />
      </div>
      {portrait ? <img src={portrait} alt={profile.name} style={{ width: '100%' }} /> : <div className="portrait"><Icon name="Profile" />Profile photo placeholder</div>}
    </div>
    <h2>Education</h2>
    <div className="timeline">
      {education.map(row => <article key={row.dates + row.title}><small>{row.dates}</small>
        <h3>{row.title}</h3>{row.institution}</article>)}
    </div>
    <h2>Certifications</h2><Tags items={certifications} />
    <p className="copyright">© {new Date().getFullYear()} {profile.name}</p>
  </>
}

export function PublicPage({ section, slug }: { section: Exclude<Section, 'Home'>, slug?: string }) {
  const { projects, skills, proficiency, socials, experience, achievements, profile, sample } = publication
  if (section === 'Achievements' && !achievements.length) return null
  const project = projects.find(item => item.slug === slug)
  return <div className="content">
    {sample && <small>Sample content</small>}
    <h1>{slug ? project?.title ?? 'Project unavailable' : section}</h1>
    {section === 'Projects' && (slug ? <>
      {project && <article className="detail">
        <small>{project.status} · {project.duration}</small>
        <p>{project.summary}</p><Tags items={project.tags} /><p>{project.detail}</p>
        <a href={socials.GitHub} target="_blank" rel="noopener noreferrer"><Icon name="GitHub" />GitHub profile <Icon name="Arrow" /></a>
      </article>}
      <Link to="/projects">All projects</Link>
    </> : <div className="projects">{[...projects].sort((a,b) => Number(b.featured)-Number(a.featured))
      .map(item => <ProjectCard project={item} key={item.slug} />)}</div>)}
    {section === 'Skills' && <>
      <Tags items={skills} />
      <h2>Proficiency</h2>
      <div className="meters">{proficiency.map(([name, value]) =>
        <label key={name}>{name}<span>{value}%</span><progress value={value} max="100" /></label>)}</div>
    </>}
    {section === 'About' && <About />}
    {section === 'Experience' && <div className="timeline">
      {experience.map(row => <article key={row.dates + row.role}><small>{row.dates}</small>
        <h2>{row.role}</h2><strong>{row.organisation}</strong><p>{row.description}</p></article>)}
    </div>}
    {section === 'Achievements' && achievements.map(row => <article key={row.title}>
      <small>{row.date}</small><h2>{row.title}</h2><p>{row.description}</p></article>)}
    {section === 'Contact' && <>
      <p>Interested in embedded systems or a project collaboration?</p>
      <a href={'mailto:' + profile.email}><Icon name="Mail" />{profile.email}</a>
      {sample && <p>The email is a placeholder. LinkedIn and Instagram open their homepages.</p>}
      <div className="contacts"><Shortcut name="GitHub" /><Shortcut name="LinkedIn" /><Shortcut name="Instagram" /></div>
    </>}
  </div>
}
