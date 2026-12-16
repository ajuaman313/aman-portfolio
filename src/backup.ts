import { limits } from './assets'
import { validPortfolio } from './model'

async function checksum(blob:Blob) {
  const digest=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())
  return Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')
}

// A fixed digest, one line of UTF-8 JSON and the two original files in slot order.
export async function exportBackup(stage:'draft'|'published') {
  const path='/api/admin/backup?stage='+stage
  const response=await fetch(path)
  if (!response.ok) throw Error()
  const data=await response.json()
  if (!validPortfolio(data.content)) throw Error()
  const files:Blob[]=[]
  const metadata=[]
  for (const slot of ['portrait','resume'] as const) {
    if (data[slot]===null) { metadata.push(null); continue }
    const result=await fetch(path+'&slot='+slot+'&revision='+data.revision)
    if (!result.ok) throw Error()
    const file=await result.blob()
    if (file.size!==data[slot]) throw Error()
    files.push(file)
    metadata.push({size:file.size,type:file.type})
  }
  const body=new Blob([JSON.stringify({version:1,stage,content:data.content,metadata}),'\n',...files])
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([await checksum(body),body],{type:'application/octet-stream'}))
  link.download='portfolio-'+stage+'-'+new Date().toISOString().slice(0,10)+'.aman'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  return data.until
}

export async function readBackup(file:File) {
  if (file.size>15_510_000 || file.size<65) throw Error()
  const body=file.slice(64)
  if (await checksum(body)!==await file.slice(0,64).text()) throw Error()
  const header=new Uint8Array(await body.slice(0,510000).arrayBuffer())
  const end=header.indexOf(10)
  if(end<0) throw Error()
  const {version,content,metadata,stage}=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(header.slice(0,end)))
  if(version!==1 || !validPortfolio(content) || !Array.isArray(metadata) || metadata.length!==2 ||
    !['draft','published'].includes(stage)) throw Error()
  let offset=end+1
  function extract(slot:keyof typeof limits,index:number):File|'remove' {
    const entry=metadata[index]
    if(entry===null) return 'remove'
    const {size,type}=entry
    if(!Number.isSafeInteger(size) || size<1 || size>limits[slot] ||
      !(slot==='resume'?type==='application/pdf':['image/jpeg','image/png'].includes(type))) throw Error()
    const bytes=body.slice(offset,offset+size)
    offset+=size
    return new File([bytes],slot+'.'+(type==='image/jpeg'?'jpg':type.split('/')[1]),{type})
  }
  const files={portrait:extract('portrait',0),resume:extract('resume',1)}
  if(offset!==body.size) throw Error()
  return {content,files,stage}
}
