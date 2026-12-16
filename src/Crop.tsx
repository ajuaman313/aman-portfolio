import { useEffect, useRef, useState } from 'react'

const initial = { x: 0, y: 0, zoom: 1 }
const clamp = (n:number, bound:number) => Math.min(bound,Math.max(-bound,n))

export function Crop({file, cancel, apply}:{file:File,cancel:()=>void,apply:(photo:File)=>void}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const drag = useRef<{x:number,y:number}> (null)
  const [image,setImage] = useState<ImageBitmap>()
  const [error,setError] = useState('')
  const [saving,setSaving] = useState(false)
  const [{x,y,zoom},setView] = useState(initial)

  useEffect(()=>{
    const modal=dialog.current!
    modal.showModal()
    let active=true
    let bitmap:ImageBitmap | undefined
    createImageBitmap(file).then(value=>{
      if (!active) return value.close()
      bitmap=value
      setImage(value)
    }).catch(()=>{if(active) setError('Your browser could not read this photo. Try another image or export it as a JPEG.')})
    return ()=>{active=false; bitmap?.close(); modal.close()}
  },[file])

  const side=image ? Math.min(image.width,image.height)/zoom : 1
  useEffect(()=>{
    if (!image) return
    const ctx=canvas.current!.getContext('2d')!
    ctx.fillStyle='#202020'
    ctx.fillRect(0,0,1024,1024)
    ctx.imageSmoothingQuality='high'
    ctx.drawImage(image,(image.width-side)/2-x,(image.height-side)/2-y,side,side,0,0,1024,1024)
  },[image,x,y,side])

  function move(dx:number,dy:number,scale=zoom) {
    if (!image) return
    const size=Math.min(image.width,image.height)/scale
    setView({zoom:scale,x:clamp(x+dx,(image.width-size)/2),y:clamp(y+dy,(image.height-size)/2)})
  }
  function save() {
    setSaving(true)
    canvas.current!.toBlob(blob=>{
      if (!blob) { setError('Unable to create the crop. Try again.'); setSaving(false); return }
      apply(new File([blob],'portrait.jpg',{type:'image/jpeg'}))
    },'image/jpeg',.93)
  }
  return <dialog ref={dialog} className="crop" aria-labelledby="crop-title" onCancel={e=>{e.preventDefault();if(!saving)cancel()}}>
    <h2 id="crop-title">Crop profile photo</h2>
    {error && <p role="alert">{error}</p>}
    {image && <>
      <p>Drag the photo or use the arrow keys to position it.</p>
      <canvas width="1024" height="1024" ref={canvas} tabIndex={0} aria-label="Square crop. Use arrows to move the photo."
        onKeyDown={e=>{
          const delta = new Map([['ArrowLeft',[-1,0]],['ArrowRight',[1,0]],['ArrowUp',[0,-1]],['ArrowDown',[0,1]]]).get(e.key)
          if (delta) {e.preventDefault();move(delta[0]*side/50,delta[1]*side/50)}
        }}
        onPointerDown={e=>{ e.currentTarget.setPointerCapture(e.pointerId);drag.current={x:e.clientX,y:e.clientY} }}
        onLostPointerCapture={()=>{drag.current=null}}
        onPointerMove={e=>{
          if(!drag.current || !e.currentTarget.hasPointerCapture(e.pointerId))return
          const scale=side/e.currentTarget.clientWidth
          move((e.clientX-drag.current.x)*scale,(e.clientY-drag.current.y)*scale)
          drag.current={x:e.clientX,y:e.clientY}
        }}/>
      <label>Zoom · {Math.round(zoom*100)}%<input type="range" min="1" max="5" step=".01" value={zoom}
        onChange={e=>move(0,0,Number(e.target.value))}/></label>
    </>}
    <div>
      <button disabled={saving} onClick={cancel}>Cancel</button>
      {image && <><button disabled={saving} onClick={()=>setView(initial)}>Reset</button>
        <button disabled={saving} className="publish" onClick={save}>Use photo</button></>}
    </div>
  </dialog>
}
