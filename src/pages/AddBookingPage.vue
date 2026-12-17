<script>
import {categories, DOC_TYPES, getDateIso, getNightsCount, getUrlParam, goTo, pageUrl, rubles} from '../hotel.js'
import {request} from '../api.js'
import {calculate,dates,guestData} from '../rates.js'

function emptyGuest(key) {
  return {key,lastName:'',firstName:'',middleName:'',birthDate:'',gender:'м',docType:'',docNumber:''}
}
export default {
  data(){
    const count=Math.max(1,Math.min(4,parseInt(getUrlParam('guests'))||1))
    return {checkIn:getUrlParam('checkIn')||getDateIso(),checkOut:getUrlParam('checkOut')||getDateIso(1),
      guests:Array.from({length:count},(_,i)=>emptyGuest(i)), nextGuestKey:count, docTypes:DOC_TYPES,
      email:'',phone:'',city:'',categoryId:getUrlParam('category'),error:'',pending:false,loading:false,
      rooms:[],offers:[],revision:0,uncertain:false}
  },
  computed:{
    validDates(){const n=getNightsCount(this.checkIn,this.checkOut);return n>0&&n<=366},
    period(){return this.checkIn+'/'+this.checkOut},
    roomChoices(){
      return this.offers.map(room=>{
        const fitsGuests=room.maxGuests>=this.guests.length
        return {...room,fitsGuests,selectable:fitsGuests&&room.available>0}
      })
    },
    selected(){return this.roomChoices.find(r=>r.id===this.categoryId&&r.selectable)}
  },
  watch:{
    period(){this.refresh()},
    'guests.length'(){this.choose()}
  },
  mounted(){this.refresh()},
  methods:{
    pageUrl,rubles,
    choose(){
      if(!this.selected) this.categoryId=this.roomChoices.find(r=>r.selectable)?.id??''
    },
    async refresh(){
      const revision=++this.revision
      this.error='';this.offers=[];this.loading=this.validDates
      if(!this.validDates)return
      try{
        if(!this.rooms.length)this.rooms=await categories()
        if(revision!==this.revision)return
        const results=await Promise.allSettled(this.rooms.map(r=>calculate(r,this.checkIn,this.checkOut)))
        if(revision!==this.revision)return
        this.offers=results.filter(x=>x.status==='fulfilled').map(x=>x.value)
        this.categoryId=this.rooms.find(c=>String(c.id)===String(this.categoryId))?.id
        this.choose()
        const bad=results.find(x=>x.status==='rejected')
        if(bad)this.error=bad.reason.message
        if(!this.rooms.length)this.error='Категорий пока нет.'
      }catch(e){if(revision===this.revision)this.error=e.message}
      finally{if(revision===this.revision)this.loading=false}
    },
    addGuest(){if(this.guests.length<4)this.guests.push(emptyGuest(this.nextGuestKey++))},
    removeGuest(i){if(this.guests.length>1)this.guests.splice(i,1)},
    async submitBooking(){
      if(!this.selected||this.pending||this.loading||this.uncertain)return
      this.pending=true;this.error=''
      try{
        const answer=await request('/booking','POST',{
          ...dates(this.checkIn,this.checkOut,this.categoryId),
          email:this.email,phone:this.phone,city:this.city,
          guests:this.guests.map(g=>guestData(g,DOC_TYPES))
        })
        const code=answer.code??answer.booking_code??answer.booking?.code
        if(!code)throw new Error('Не получен код заявки.')
        goTo(pageUrl('booking.html',{code,created:1}))
      }catch(e){
        this.uncertain=!e.code||e.code>=500
        this.error=e.message+(this.uncertain?' Уточните результат у сотрудника отеля.':'')
        window.scrollTo(0,0)
      }finally{this.pending=false}
    }
  }
}
</script>

<template>
    <div class="container my-5" style="max-width: 1100px;">
        <section class="p-4 p-md-5 page-card">
            <h2 class="mb-4">Заявка на бронирование номера</h2>
            <div id="bookingFormError" role="alert" v-if="error" class="alert alert-danger">{{ error }}</div>

            <p v-if="loading">Получение цен и свободных номеров…</p>
            <button type="button" class="btn btn-link" v-if="error && !uncertain" @click="refresh">Обновить расчёт</button>
            <form id="addBookingForm"  @submit.prevent="submitBooking">
                <div class="row g-3 mb-4">
                    <div class="col-md-6">
                        <label class="form-label" for="checkInInput">Дата заезда*</label>
                        <input id="checkInInput" v-model="checkIn" type="date" class="form-control" required>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label" for="checkOutInput">Дата отъезда*</label>
                        <input id="checkOutInput" v-model="checkOut" type="date" class="form-control" required>
                    </div>
                </div>

                <div class="row g-3 mb-4" id="categoriesRow">
                    <div v-if="!validDates" class="col-12">
                        <div class="alert alert-warning mb-0">Выберите период от 1 до 366 ночей.</div>
                    </div>
                    <div v-for="room in roomChoices" :key="room.id" class="col-md-3">
                        <div class="card h-100" :class="{ 'opacity-50': !room.selectable }">
                            <img class="card-img-top" :src="room.image" :alt="room.name">
                            <div class="card-img-overlay" style="bottom: auto;">
                                <div class="d-flex justify-content-between align-items-start gap-1">
                                    <span class="badge bg-primary">{{ rubles(room.totalPrice) }} руб</span>
                                    <input v-model="categoryId" type="radio" class="btn-check" name="category"
                                           :id="'category-' + room.id" :value="room.id" :disabled="!room.selectable">
                                    <label class="btn btn-warning btn-sm" :for="'category-' + room.id">
                                        {{ room.id===categoryId ? 'Выбран' : room.selectable ? 'Выбрать' : 'Нет мест' }}
                                    </label>
                                </div>
                            </div>
                            <div class="card-body d-flex flex-column">
                                <small class="text-muted">{{ room.code }}</small>
                                <h6 class="card-title mt-1">{{ room.name }}</h6>
                                <div class="small text-muted mb-2">{{ room.area }} кв.м · {{ room.rooms }} комн. · до {{ room.maxGuests }} мест</div>
                                <div class="small">Свободно: <strong>{{ room.available }}</strong></div>
                                <div v-if="!room.fitsGuests" class="text-danger small">Мест меньше, чем гостей ({{ guests.length }})</div>
                                <a :href="pageUrl('category.html', { id: room.id })" class="btn btn-link btn-sm mt-auto p-0 text-start" style="position: relative;">Подробнее</a>
                            </div>
                        </div>
                    </div>
                </div>

                <div id="guestsContainer">
                    <div v-for="(guest, index) in guests" :key="guest.key" class="card mb-3 guest-card">
                        <div class="card-header d-flex justify-content-between align-items-center bg-secondary bg-opacity-75 text-white">
                            <h6 class="mb-0">Данные гостя №{{ index + 1 }}</h6>
                            <button v-if="index > 0" type="button" class="btn-close btn-close-white remove-guest-btn"
                                    @click="removeGuest(index)" aria-label="Удалить"></button>
                        </div>
                        <div class="card-body">
                            <div class="row g-3 mb-3">
                                <div class="col-md-4">
                                    <label class="form-label" :for="'guest-lastname-' + guest.key">Фамилия</label>
                                    <input v-model="guest.lastName" type="text" class="form-control guest-lastname" :id="'guest-lastname-' + guest.key">
                                </div>
                                <div class="col-md-4">
                                    <label class="form-label" :for="'guest-firstname-' + guest.key">Имя*</label>
                                    <input v-model="guest.firstName" type="text" class="form-control guest-firstname" :id="'guest-firstname-' + guest.key" required>
                                </div>
                                <div class="col-md-4">
                                    <label class="form-label" :for="'guest-middlename-' + guest.key">Отчество</label>
                                    <input v-model="guest.middleName" type="text" class="form-control guest-middlename" :id="'guest-middlename-' + guest.key">
                                </div>
                            </div>
                            <div class="row g-3 mb-3">
                                <div class="col-md-6">
                                    <label class="form-label" :for="'guest-birthdate-' + guest.key">Дата рождения*</label>
                                    <input v-model="guest.birthDate" type="date" class="form-control guest-birthdate" :id="'guest-birthdate-' + guest.key" required>
                                </div>
                                <div class="col-md-6">
                                    <div class="form-label">Пол*</div>
                                    <div class="d-flex gap-3 border p-2 rounded bg-white">
                                        <div class="form-check">
                                            <input v-model="guest.gender" class="form-check-input" type="radio" :name="'gender-' + guest.key" :id="'gender-m-' + guest.key" value="м">
                                            <label class="form-check-label" :for="'gender-m-' + guest.key">мужской</label>
                                        </div>
                                        <div class="form-check">
                                            <input v-model="guest.gender" class="form-check-input" type="radio" :name="'gender-' + guest.key" :id="'gender-f-' + guest.key" value="ж">
                                            <label class="form-check-label" :for="'gender-f-' + guest.key">женский</label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <label class="form-label" :for="'guest-doctype-' + guest.key">Документ, удостоверяющий личность*</label>
                            <div class="input-group">
                                <select v-model="guest.docType" class="form-select guest-doctype" :id="'guest-doctype-' + guest.key" required>
                                    <option disabled value="">Выбор типа документа</option>
                                    <option v-for="type in docTypes" :key="type" :value="type">{{ type }}</option>
                                </select>
                                <input v-model="guest.docNumber" type="text" class="form-control guest-docnumber" placeholder="Номер документа" aria-label="Номер документа" required>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="d-grid mb-4">
                    <button type="button" id="addGuestBtn" :disabled="guests.length>=4" @click="addGuest" class="btn btn-outline-primary">+ Добавить гостя</button>
                </div>

                <div class="row g-3 mb-3">
                    <div class="col-md-6">
                        <label class="form-label" for="emailInput">Email*</label>
                        <input id="emailInput" v-model.trim="email" type="email" class="form-control" placeholder="email@example.com" required>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label" for="phoneInput">Телефон*</label>
                        <input id="phoneInput" v-model.trim="phone" type="text" class="form-control" placeholder="+79991234567" required>
                    </div>
                </div>

                <div class="mb-4">
                    <label class="form-label" for="cityInput">Город*</label>
                    <input id="cityInput" v-model.trim="city" type="text" class="form-control" placeholder="Москва" required>
                </div>

                <button type="submit" class="btn btn-success" :disabled="!selected || pending || uncertain || loading">Бронировать</button>
            </form>
        </section>
    </div>
</template>

