import {createDemo} from '../demo-core.mjs'
import {seed} from '../seed.mjs'

const storageKey = '04-hotel.demo.v1'
const encoder = new TextEncoder()

async function hash(password, salt = crypto.randomUUID()) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({
    name: 'PBKDF2', salt: encoder.encode(salt), iterations: 100000, hash: 'SHA-256'
  }, key, 256)
  return {salt, digest: btoa(String.fromCharCode(...new Uint8Array(bits)))}
}

async function verify(user, password) {
  // Seed accounts use the public classroom password.
  if (!user.digest) return password === 'demo'
  return (await hash(password, user.salt)).digest === user.digest
}

async function formData(form) {
  const {photo_file: file, ...body} = Object.fromEntries(form)
  if (file?.size) {
    if (file.size > 2000000) throw new Error('Выберите фото размером до 2 МБ.')
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type))
      throw new Error('Выберите файл PNG, JPEG или WebP.')
    body.photo = await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = () => reject(reader.error)
      reader.readAsDataURL(file)
    })
  }
  return body
}

export async function browserRequest(path, method, body, token) {
  if (body instanceof FormData) body = await formData(body)
  const saved = JSON.parse(sessionStorage.getItem(storageKey))
  const state = saved?.state ?? seed()
  const sessions = new Map(saved?.sessions)
  const save = () => {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify({state, sessions: [...sessions]}))
    } catch {
      throw Object.assign(new Error('В хранилище вкладки нет места для изменений.'), {code: 413})
    }
  }
  const demo = createDemo({state, sessions, save, hash, verify})
  const result = await demo(method, path, body, token)
  if (path === '/login' || path === '/logout') save()
  return result
}
