export let mode
let base, key, browserRequest
export const isPages = import.meta.env.MODE === "pages"
export async function connect() {
  if (isPages) {
    mode = 'demo'
    key = '04-hotel.current'
    browserRequest = (await import('./pages-api.js')).browserRequest
    return
  }
  const response = await fetch('/api/mode', {cache:'no-store',signal:AbortSignal.timeout(6000)})
  mode = (await response.json()).data
  if (!['demo','school'].includes(mode)) throw new Error('Режим API не определён')
  base = '/api/' + mode
  key = 'hotel.current.' + mode
}

export function getCurrentManager() {
  try {
    const user = JSON.parse(sessionStorage.getItem(key))
    return user?.token ? user : null
  } catch { return null }
}
export function clearSession() {
  sessionStorage.removeItem(key)
}

export async function request(path, method = 'GET', body, token) {
  if (browserRequest) {
    try {
      return await browserRequest(path, method, body, token)
    } catch (error) {
      if (error.code === 401 && token) {
        clearSession()
        location.replace('login.html')
      }
      throw error
    }
  }
  const headers = { Accept: 'application/json' }
  if (token) headers.Authorization = 'Bearer ' + token
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(body)
  }
  let response
  try {
    response = await fetch(base + path, {
      method, headers, body, signal: AbortSignal.timeout(12000)
    })
  } catch {
    throw new Error('Нет ответа от API. Проверьте подключение к серверу.')
  }
  if (response.status === 204) return null
  const result = await response.json().catch(() => null)
  if (!response.ok || result?.error) {
    const code = Number(result?.error?.code || response.status)
    if (code === 401 && token) {
      clearSession()
      location.replace('login.html')
    }
    const errors = result?.errors || result?.error?.errors
    const message = errors ? Object.values(errors).flat().join(' ') :
      result?.error?.message || result?.message || 'Ошибка API ' + code
    throw Object.assign(new Error(message), {code})
  }
  if (result === null) throw new Error('Сервер не вернул данные JSON.')
  return result.data ?? result
}

export function staff(path, method, body) {
  const user = getCurrentManager()
  if (!user) throw new Error('Войдите повторно.')
  return request(path, method, body, user.token)
}
export async function signIn(login, password) {
  const data = await request('/login', 'POST', {login, password})
  const token = data.user_token || data.token || data.access_token
  if (!token) throw new Error('Сервер не подтвердил вход.')
  let role = 'manager'
  try {
    await request('/user', 'GET', undefined, token)
    role = 'admin'
  } catch (error) {
    if (error.code !== 403) throw error
  }
  sessionStorage.setItem(key, JSON.stringify({login, role, token}))
}
export function requireManagerAuth(requiredRole) {
  const user = getCurrentManager()
  if (!user) location.replace('login.html')
  else if (requiredRole && user.role !== requiredRole) location.replace('manage.html')
  else return user
  return null
}
export function rows(result) {
  const list = result?.items ?? result?.data ?? result
  if (!Array.isArray(list)) throw new Error('API не вернул список.')
  return list
}

