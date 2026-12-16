import { useRef } from 'react'
import { tones, type Mark, type Tone } from './content'
import { Copy } from './Presentation'

export function Palette({choose,current}:{choose:(tone:Tone)=>void,current?:Tone}) {
  return <div className="palette">{tones.map(t=>
    <button type="button" key={t} aria-pressed={current ? current===t : undefined}
      onClick={()=>choose(t)}><span className={t}>●</span> {t}</button>)}</div>
}

// Preserve ranges on either side of an edit and trim any overlapping spans.
function replaceRange(marks:Mark[], start:number,end:number,delta:number,color?:Tone) {
  const next:Mark[]=[]
  for (const m of marks) {
    if (m.start<start) next.push({...m,end:Math.min(start,m.end)})
    if (m.end>end) next.push({...m,start:Math.max(end,m.start)+delta,end:m.end+delta})
  }
  if (color) next.push({start,end,color})
  return next.sort((a,b)=>a.start-b.start)
}

export function rich(label:string,text:string,marks:Mark[]|undefined,change:(text:string,marks:Mark[])=>void) {
  return <RichField key={label} label={label} text={text} marks={marks} change={change}/>
}

function RichField({label,text,marks=[],change}:{label:string,text:string,marks?:Mark[],change:(text:string,m:Mark[])=>void}) {
  const input=useRef<HTMLTextAreaElement>(null)
  function apply(color?:Tone) {
    const node=input.current!
    const {selectionStart:start,selectionEnd:end}=node
    node.focus()
    if (start!==end) change(text,replaceRange(marks,start,end,0,color))
  }
  function edit(value:string) {
    let start=0,end=text.length
    const delta=value.length-text.length
    while(start<text.length && text[start]===value[start]) start++
    while(end>start && end+delta>start && text[end-1]===value[end+delta-1]) end--
    change(value,replaceRange(marks,start,end,delta))
  }
  return <div className="rich">
    <label>{label}<textarea ref={input} rows={3} value={text} onChange={e=>edit(e.target.value)}/></label>
    <small>Select text to highlight</small>
    <Palette choose={apply}/><button onClick={()=>apply()}>Clear selection colour</button>
    {!!marks.length && <p><Copy text={text} marks={marks}/></p>}
  </div>
}
