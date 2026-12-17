import { request, rows } from './api.js'
import { getNightsCount } from './hotel.js'

export function dates(start, end, roomId) {
  return {
    arr_date: start,
    dep_date: end,
    room_category_id: roomId
  }
}

export async function calculate(room, start, end) {
  const payload = dates(start, end, room.id)
  const days = rows(await request('/calculation', 'POST', payload))
  if (days.length !== getNightsCount(start, end) ||
      days.some(d => d.value == null ||
        !Number.isFinite(Number(d.value)) || Number(d.value) < 0 ||
        d.available_rooms == null ||
        !Number.isInteger(Number(d.available_rooms)))) {
    throw new Error('Неполный расчёт по ночам.')
  }
  return {
    ...room,
    available: Math.min(...days.map(d => Number(d.available_rooms))),
    totalPrice: days.reduce((sum, d) => sum + Number(d.value), 0)
  }
}

export function guestData(guest, types) {
  return {
    surname: guest.lastName.trim(),
    name: guest.firstName.trim(),
    patronymic: guest.middleName.trim(),
    birthday: guest.birthDate,
    gender: guest.gender,
    document_type_id: String(types.indexOf(guest.docType) + 1),
    document_number: guest.docNumber.trim()
  }
}
