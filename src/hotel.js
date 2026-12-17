import {request, rows} from './api.js'
export {signIn, clearSession, getCurrentManager, requireManagerAuth} from './api.js'
export const DOC_TYPES = ['Паспорт гражданина РФ','Заграничный паспорт','Свидетельство о рождении']
export const BOOKING_STATUSES = ['Ожидание','Согласована','Отклонена']
export const DEFAULT_PHOTO = 'assets/images/reviews-user-photo.jpg'
export const pageUrl = (page, params) => page + '?' + new URLSearchParams(params)
export const getUrlParam = name => new URLSearchParams(location.search).get(name) || ''
export const goTo = url => location.assign(url)
export const rubles = n => Number(n).toLocaleString('ru-RU')
export const getNightsCount = (a,b) => (Date.parse(b)-Date.parse(a))/86400000
export const formatDate = s => s ? s.slice(0,10).split('-').reverse().join('.') : '-'
export const formatDateTime = s => s ? formatDate(s)+' '+s.slice(11,16) : '-'
export const fullName = g => [g.surname,g.name,g.patronymic].filter(Boolean).join(' ')
export const getStatusBadgeClass = s => ['bg-warning text-dark','bg-success','bg-danger'][BOOKING_STATUSES.indexOf(s)] || 'bg-secondary'
export function getDateIso(offset=0) {
  const d = new Date()
  d.setDate(d.getDate()+offset)
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
export function room(c) {
  return {...c, area:c.square ?? c.area, rooms:c.rooms ?? c.room_count ?? 1,
    maxGuests:Number(c.guests ?? c.maxGuests), image:c.photo || 'assets/images/placeholder-blue.png',
    amenities:(c.service_icons || []).map(x=>x.name || x.title || x)}
}
export const categories = async () => rows(await request('/category')).map(room)
export function categoryName(item) {
  const c=item.room_category ?? item.category
  return c?.name ?? c ?? item.room_category_id ?? '-'
}
export function normalizeBooking(b) {
  const status=b.booking_status ?? b.status ?? b.booking_status_id
  return {...b,checkIn:b.arr_date,checkOut:b.dep_date,createdAt:b.created_at,
    status:status?.name ?? BOOKING_STATUSES[Number(status)-1] ?? status ?? '-',
    guests:(b.guests || []).map(g=>({...g,birthDate:g.birthday,
      docType:g.document_type?.name ?? g.document_type ?? DOC_TYPES[g.document_type_id-1],
      docNumber:g.document_number}))}
}
