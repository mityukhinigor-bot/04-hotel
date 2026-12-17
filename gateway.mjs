import {demo} from './demo-api.mjs'
const upstream=(process.env.HOTEL_API || 'http://10.74.10.10/api').replace(/\/$/,'')
let offlineUntil=0
async function mode(){
  if(Date.now()<offlineUntil) return 'demo'
  try {
    const reply=await fetch(upstream+'/category',{signal:AbortSignal.timeout(2500),redirect:'error'})
    if(reply.status >= 400 && reply.status < 500) return 'school'
    if(reply.ok && (await reply.json()) != null) return 'school'
  }catch{}
  offlineUntil=Date.now()+30000
  return 'demo'
}
export async function middleware(req,res,next){
  const url=new URL(req.url,'http://localhost')
  if(!url.pathname.startsWith('/api/')) return next()
  res.setHeader('content-type','application/json; charset=utf-8')
  res.setHeader('cache-control','no-store')
  const respond=data=>res.end(JSON.stringify({data}))
  try{
    if(url.pathname==='/api/mode') return respond(await mode())
    const [, ,source,...parts]=url.pathname.split('/')
    const path='/'+parts.join('/')
    if(!['demo','school'].includes(source)||!/^\/(category|calculation|booking|login|logout|user|price)(\/[\w-]+)?$/.test(path)){
      res.statusCode=404;return respond(null)
    }
    const chunks=[]
    let size=0
    for await(const chunk of req){
      size+=chunk.length
      if(size>6000000) throw Object.assign(Error('Слишком большой файл'),{code:413})
      chunks.push(chunk)
    }
    const bytes=Buffer.concat(chunks)
    const headers={Accept:'application/json'}
    if(req.headers.authorization) headers.Authorization=req.headers.authorization
    if(req.headers['content-type']) headers['Content-Type']=req.headers['content-type']
    if(source==='school'){
      const reply=await fetch(upstream+path+url.search,{method:req.method,headers,
        body:bytes.length?bytes:undefined,signal:AbortSignal.timeout(10000),redirect:'error'})
      res.statusCode=reply.status
      return res.end(Buffer.from(await reply.arrayBuffer()))
    }
    let body={}
    if(headers['Content-Type']?.startsWith('multipart/form-data')){
      const form=await new Response(bytes,{headers}).formData()
      body=Object.fromEntries(form)
      const photo=body.photo_file
      if(photo && ['image/jpeg','image/png','image/webp'].includes(photo.type))
        body.photo='data:'+photo.type+';base64,'+Buffer.from(await photo.arrayBuffer()).toString('base64')
    }else if(bytes.length) body=JSON.parse(bytes.toString())
    respond(await demo(req.method,path,body,headers.Authorization?.slice(7)))
  }catch(e){
    res.statusCode=Number.isInteger(e.code)&&e.code>=400&&e.code<600?e.code:502
    res.end(JSON.stringify({error:{code:res.statusCode,message:res.statusCode===502?
      'Нет подтверждения от сервера. Проверьте результат перед повтором.':e.message}}))
  }
}

