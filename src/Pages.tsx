import { Link } from 'react-router'
import { Icon } from './Icon'
import { certifications, projects, proficiency, skills, socials, type Project } from './content'
import type { Section } from './navigation'

export function Tags({ items }: { items: string[] }) {
  return <ul className="tags">{items.map(item => <li key={item}>{item}</li>)}</ul>
}

export function Shortcut({ name }: { name: keyof typeof socials | 'Resume' }) {
  const content = <><Icon name={name} /><span>{name}</span></>
  if (name === 'Resume') return <a href="/sample-resume.pdf" download="Aman-sample-resume.pdf"
    aria-label="Download sample resume" title="Download sample resume">{content}</a>
  const label = name === 'GitHub' ? 'GitHub profile' : name + ' homepage (placeholder)'
  return <a href={socials[name]} target="_blank" rel="noopener noreferrer" title={label} aria-label={label}>{content}</a>
}

function ProjectCard({ project }: { project: Project }) {
  return <Link aria-label={'Open ' + project.title} className="card project" to={'/projects/' + project.slug}>
    <small>{project.featured && 'Featured · '}{project.status} · {project.duration}</small>
    <h2>{project.title} <Icon name="Arrow" /></h2><p>{project.summary}</p><Tags items={project.tags} />
  </Link>
}

export function Highlights() {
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
  return <>
    <div className="bio">
      <div><p>I’m Aman. I like following a signal from a sensor, through a circuit and into software. I use small prototypes to explore how these parts work together.</p>
        <h2>Current focus</h2><p>Low-power sensing, firmware testing and designing compact circuit boards.</p>
        <Shortcut name="Resume" />
      </div>
      <div className="portrait"><Icon name="Profile" />Profile photo placeholder</div>
    </div>
    <h2>Education</h2>
    <div className="timeline">
      <article><small>2022 – 2026</small><h3>Electronics and Communication Engineering</h3>Example Institute of Technology</article>
      <article><small>2020 – 2022</small><h3>Science and Mathematics</h3>Example Secondary School</article>
    </div>
    <h2>Certifications</h2><Tags items={certifications} />
    <p className="copyright">© {new Date().getFullYear()} Aman</p>
  </>
}

export function PublicPage({ section, slug }: { section: Exclude<Section, 'Home'>, slug?: string }) {
  if (section === 'Achievements') return null
  const project = projects.find(item => item.slug === slug)
  return <div className="content">
    <small>Sample content</small>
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
      <article><small>June – August 2025</small><h2>Embedded systems intern</h2>
        <strong>Sample Electronics Lab</strong><p>Prototyped a wireless sensor board and wrote firmware to log readings during bench tests.</p></article>
      <article><small>January – May 2025</small><h2>Student project team member</h2>
        <strong>Example Engineering Club</strong><p>Designed a light sensor circuit and documented the calibration procedure for other students.</p></article>
    </div>}
    {section === 'Contact' && <>
      <p>Interested in embedded systems or a project collaboration?</p>
      <a href="mailto:aman@example.com"><Icon name="Mail" />aman@example.com</a>
      <p>The email is a placeholder. LinkedIn and Instagram open their homepages.</p>
      <div className="contacts"><Shortcut name="GitHub" /><Shortcut name="LinkedIn" /><Shortcut name="Instagram" /></div>
    </>}
  </div>
}
