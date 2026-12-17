import {randomUUID, randomBytes, scryptSync, timingSafeEqual} from 'node:crypto'
import {readFileSync, writeFileSync, renameSync} from 'node:fs'
import {seed} from './seed.mjs'
const file = new URL('./practice-data.json', import.meta.url)
const sessions = new Map()
const save = state => {
  const temp = new URL('./practice-data.tmp', import.meta.url)
  writeFileSync(temp, JSON.stringify(state), {mode:0o600})
  renameSync(temp,file)
}
const hash = (password,salt=randomUUID()) =>
  ({salt, digest:scryptSync(password,salt,32).toString('hex')})
let state
try { state=JSON.parse(readFileSync(file,'utf8')) }
catch(e) {
  if(e.code!=='ENOENT') throw e
  state=seed()
  for (const user of state.users) Object.assign(user,hash('demo'))
}
const fail=(code,message)=>{throw Object.assign(new Error(message),{code})}
const next=items=>Math.max(0,...items.map(x=>x.id))+1
const room=id=>state.categories.find(c=>c.id===Number(id)) || fail(404,'Категория не найдена')
function calculation({arr_date,dep_date,room_category_id}) {
  const c=room(room_category_id)
  const nights=(Date.parse(dep_date)-Date.parse(arr_date))/86400000
  if(!Number.isInteger(nights)||nights<1||nights>366) fail(422,'Выберите от 1 до 366 ночей')
  return Array.from({length:nights},(_,i)=>{
    const date=new Date(Date.parse(arr_date)+86400000*i).toISOString().slice(0,10)
    const price=state.prices.filter(p=>p.room_category_id===c.id && p.start_date<=date)
      .sort((a,b)=>b.start_date.localeCompare(a.start_date))[0]
    const occupied=state.bookings.filter(b=>b.room_category_id===c.id &&
      b.booking_status_id!==3 && b.arr_date<=date && date<b.dep_date).length
    return {date,value:price?.value??c.price,available_rooms:Math.max(0,c.stock-occupied)}
  })
}
const view=b=>({...b,room_category:room(b.room_category_id)})
export function demo(method,path,body,token) {
  const [key,id]=path.split('/').filter(Boolean)
  const get=method==='GET', post=method==='POST'
  if(get && key==='category') return id?room(id):state.categories
  if(post && key==='calculation') return calculation(body)
  if(post && key==='booking') {
    const days=calculation(body)
    if(days.some(d=>!d.available_rooms)) fail(409,'Свободных номеров нет')
    if(!body.guests?.length || body.guests.length>room(body.room_category_id).guests ||
       !body.email || !body.phone || !body.city) fail(422,'Проверьте данные гостей')
    let code
    do code=randomBytes(4).toString('hex')
    while(state.bookings.some(b=>b.code===code))
    const b={...body,room_category_id:Number(body.room_category_id),id:next(state.bookings),code,
      created_at:new Date().toISOString(),booking_status_id:1,total:days.reduce((s,d)=>s+d.value,0)}
    state.bookings.unshift(b)
    save(state)
    return {code}
  }
  if(get && key==='booking' && id) {
    const b=state.bookings.find(b=>b.code.toLowerCase()===id.toLowerCase())
    return b?view(b):fail(404,'Заявка не найдена')
  }
  if(post && key==='login'){
    const u=state.users.find(u=>u.login===body.login && u.status==='working')
    if(!u || !timingSafeEqual(Buffer.from(u.digest,'hex'),scryptSync(body.password||'',u.salt,32))) fail(401,'Неверный логин или пароль')
    const user_token=randomUUID()
    sessions.set(user_token,u.id)
    return {user_token}
  }
  const user=state.users.find(u=>u.id===sessions.get(token) && u.status==='working')
  if(!user) fail(401,'Войдите повторно')
  if(key==='logout'){ sessions.delete(token);return {} }
  if(get && key==='booking') return state.bookings.map(view)
  if(method==='PATCH' && key==='booking'){
    const b=state.bookings.find(b=>b.id===Number(id))
    const status=Number(body.booking_status_id)
    if(!b||![1,2,3].includes(status)) fail(422,'Неверный статус')
    if(b.booking_status_id===3 && status!==3 && calculation(b).some(d=>!d.available_rooms)) fail(409,'Свободных номеров нет')
    b.booking_status_id=status
    save(state);return view(b)
  }
  if(user.role!=='admin') fail(403,'Только для администратора')
  if(get && key==='user') return state.users.filter(u=>u.role==='manager').map(({salt,digest,...u})=>u)
  if(get && key==='price') return state.prices.map(view)
  if(post && key==='user'){
    if(!body.login?.trim()||!body.name?.trim()||!body.password) fail(422,'Укажите имя, логин и пароль')
    if(state.users.some(u=>u.login===body.login)) fail(409,'Логин занят')
    const {name,surname,patronymic,login,photo}=body
    state.users.push({id:next(state.users),role:'manager',name,surname,patronymic,login,photo,status:'working',...hash(body.password)})
  }else if(method==='PATCH' && key==='user'){
    const u=state.users.find(u=>u.id===Number(id)&&u.role==='manager')
    if(!u||!['working','fired'].includes(body.status)) fail(422,'Неверный статус')
    u.status=body.status
  }else if(post && key==='price'){
    const c=room(body.room_category_id)
    const value=Number(body.value),start_date=body.start_date
    if(!(value>0)||!start_date) fail(422,'Укажите сумму и дату')
    if(state.prices.some(p=>p.room_category_id===c.id&&p.start_date===start_date)) fail(409,'Такая дата уже есть')
    state.prices.push({id:next(state.prices),code:c.code+'-'+start_date,room_category_id:c.id,start_date,value})
  }else if(method==='PATCH' && key==='price'){
    const price=state.prices.find(p=>p.id===Number(id))
    if(!price||!(Number(body.value)>0)) fail(422,'Неверная цена')
    price.value=Number(body.value)
  }else fail(404,'Метод не найден')
  save(state);return {}
}
