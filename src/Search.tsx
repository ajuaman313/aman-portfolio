import { useRef, useState } from 'react'
import { Icon } from './Icon'
import { searchPortfolio, type Section } from './navigation'

export function Search({ select }: { select: (section: Section, slug?: string) => void }) {
  const [query, setQuery] = useState('')
  const [expanded, setExpanded] = useState(false)
  const [index, setIndex] = useState(0)
  const field = useRef<HTMLInputElement>(null)
  const matches = searchPortfolio(query)

  function choose(item: typeof matches[number]) {
    setQuery('')
    field.current?.blur()
    select(item.section, item.slug)
  }

  return <div className="search">
    <Icon name="Search" />
    <input ref={field} placeholder="Search portfolio…" role="combobox"
      aria-label="Search portfolio" aria-expanded={expanded}
      aria-controls="matches" aria-autocomplete="list"
      aria-activedescendant={expanded && matches.length ? 'match-' + index : undefined}
      onFocus={() => { setExpanded(true); setIndex(0) }}
      onClick={() => setExpanded(true)}
      onBlur={() => setExpanded(false)}
      value={query} onChange={e => {
        setQuery(e.target.value)
        setIndex(0)
        setExpanded(true)
      }}
      onKeyDown={e => {
        if (e.key === 'Escape') {
          setQuery('')
          field.current?.blur()
        }
        if (e.key === 'Enter' && expanded && matches[index]) choose(matches[index])
        if (['ArrowUp', 'ArrowDown'].includes(e.key) && matches.length) {
          e.preventDefault()
          setExpanded(true)
          setIndex((index + (e.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length)
        }
      }} />
    <div id="matches" role="listbox" aria-label="Search results" hidden={!expanded}>
      {matches.map((item, i) =>
        <div role="option" id={'match-' + i} aria-selected={index === i} key={item.section + item.label + i}
          onMouseDown={e => e.preventDefault()} onClick={() => choose(item)}
          onMouseMove={() => setIndex(i)} ref={node => {
            if (expanded && index === i) node?.scrollIntoView({ block: 'nearest' })
          }}>
          <Icon name={item.section} />{item.label}
        </div>)}
      {!matches.length && <div role="status">No matches</div>}
    </div>
  </div>
}
