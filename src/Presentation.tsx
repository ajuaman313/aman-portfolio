import { useEffect, useState } from 'react'
import { homeMessages, type Mark } from './content'
import { publication } from './publication'

export function Copy({text,marks=[]}:{text:string,marks?:Mark[]}) {
  return <>{marks.map(({start,end,color},i)=><span key={i}>
    {text.slice(marks[i-1]?.end ?? 0,start)}<span className={color}>{text.slice(start,end)}</span>
  </span>)}{text.slice(marks.at(-1)?.end ?? 0)}</>
}

export function Caption({name}:{name:string}) {
  const caption = publication.captions?.[name]
  const text = caption?.text ?? (publication.sample ? 'Sample content' : '')
  return text ? <small className={caption?.color}>{text}</small> : null
}

export function TypeLine({paused}:{paused:boolean}) {
  const [line,setLine] = useState('')
  useEffect(()=>{
    const messages = homeMessages(publication).filter(Boolean)
    if (!messages.length || paused) return
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    let timer:number
    let index=0, length=0, direction=1
    function tick() {
      const letters = Array.from(messages[index])
      length+=direction
      setLine(letters.slice(0,length).join(''))
      if (length===letters.length) direction=-1
      if (!length) {
        index=(index+1)%messages.length
        direction=1
      }
      timer=window.setTimeout(tick,length===letters.length ? 2200 : direction===1 ? 85 : 42)
    }
    function restart() {
      clearTimeout(timer)
      if (reduce.matches) setLine(messages[0])
      else tick()
    }
    restart()
    reduce.addEventListener('change',restart)
    return ()=>{ clearTimeout(timer); reduce.removeEventListener('change',restart) }
  },[paused])
  const lines=homeMessages(publication).filter(Boolean)
  if (!lines.length) return null
  return <div className={'typing '+(publication.messageColor ?? 'Lavender')}>
    {lines.map((msg,i)=><span aria-hidden="true" key={i}>{msg}</span>)}
    <span aria-hidden="true">{paused ? lines[0] : line}</span>
    <span className="reader">{lines.join('. ')}</span>
  </div>
}


export function Photo() {
  return <img className="photo" src={publication.portrait} alt={publication.profile.name}/>
}
