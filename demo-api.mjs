import {createDemo} from './demo-core.mjs'
import {randomUUID, scryptSync, timingSafeEqual} from 'node:crypto'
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

const verify = (user, password) =>
  timingSafeEqual(Buffer.from(user.digest,'hex'), scryptSync(password,user.salt,32))
export const demo = createDemo({state, sessions, save, hash, verify})
