<script>
import {request,staff,rows} from '../api.js'
import {BOOKING_STATUSES,categoryName,formatDate,fullName,getCurrentManager,getNightsCount,
  getStatusBadgeClass,getUrlParam,normalizeBooking,rubles} from '../hotel.js'
export default {
  data:()=>({code:getUrlParam('code'),booking:null,created:getUrlParam('created')==='1',
    manager:getCurrentManager(),statuses:BOOKING_STATUSES,selectedStatus:'',statusSaved:false,
    error:'',loading:true,pending:false}),
  async mounted(){
    try{
      if(!this.code)return
      const id=getUrlParam('id')
      const data=this.manager&&id?
        rows(await staff('/booking')).find(b=>String(b.id)===id):
        await request('/booking/'+encodeURIComponent(this.code))
      if(!data)return
      this.booking=normalizeBooking(data.booking??data)
      this.selectedStatus=this.booking.status
    }catch(e){this.error=e.message}
    finally{this.loading=false}
  },
  computed:{
    nights(){return getNightsCount(this.booking.checkIn,this.booking.checkOut)},
    totalPrice(){return this.booking.total??this.booking.total_price}
  },
  methods:{
    categoryName,fullName,formatDate,getStatusBadgeClass,rubles,
    async saveStatus(){
      if(this.pending||!this.booking.id||!this.statuses.includes(this.selectedStatus))return
      this.pending=true;this.statusSaved=false;this.error=''
      try{
        await staff('/booking/'+this.booking.id,'PATCH',{booking_status_id:this.statuses.indexOf(this.selectedStatus)+1})
        this.booking.status=this.selectedStatus;this.statusSaved=true
      }catch(e){this.error=e.message}
      finally{this.pending=false}
    }
  }
}
</script>

<template>
    <div class="container my-5" style="max-width: 960px;">
        <section class="p-4 p-md-5 page-card" id="bookingContent">
            <div v-if="loading">Загрузка…</div><div v-else-if="!booking && error" class="alert alert-danger">{{error}}</div><template v-else-if="!booking">
                <div class="alert alert-warning mb-4">
                    <template v-if="code">Заявка с кодом <strong>{{ code }}</strong> не найдена.</template>
                    <template v-else>Укажите код заявки в строке поиска.</template>
                </div>
                <a href="index.html" class="btn btn-primary">На главную</a>
            </template>
            <template v-else>
                <div v-if="created" class="alert alert-success">Заявка успешно создана! Сохраните код: <strong>{{ booking.code }}</strong></div>
                <div v-if="statusSaved" id="statusAlert" class="alert alert-success" role="status">Статус заявки успешно обновлён.</div>
                <div v-if="error" class="alert alert-danger" role="alert">{{ error }}</div>

                <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
                    <h2 class="mb-0">Заявка на бронирование номера</h2>
                    <div class="d-flex align-items-center gap-2">
                        <span class="badge fs-6" :class="getStatusBadgeClass(booking.status)" id="statusBadge">{{ booking.status }}</span>
                        <span class="badge bg-primary fs-5">{{ booking.code }}</span>
                    </div>
                </div>

                <div class="mb-2"><b>Категория номера:</b> {{ categoryName(booking) }}</div>
                <div class="mb-2"><b>Даты проживания:</b> {{ formatDate(booking.checkIn) }} - {{ formatDate(booking.checkOut) }} ({{ nights }} сут.)</div>
                <div v-if="totalPrice!=null" class="mb-2"><b>Стоимость:</b> {{ rubles(totalPrice) }} руб</div>
                <div class="mb-2"><b>Email:</b> {{ booking.email }}</div>
                <div class="mb-2"><b>Телефон:</b> {{ booking.phone }}</div>
                <div class="mb-3"><b>Город:</b> {{ booking.city }}</div>

                <div class="row g-3 mt-2">
                    <div v-for="(guest, index) in booking.guests" :key="index" class="col-md-4">
                        <div class="card h-100">
                            <div class="card-header bg-secondary bg-opacity-75 text-white">
                                <h6 class="mb-0">Гость №{{ index + 1 }}</h6>
                            </div>
                            <div class="card-body small">
                                <div><b>ФИО:</b> {{ fullName(guest) }}</div>
                                <div><b>Дата рождения:</b> {{ formatDate(guest.birthDate) }}</div>
                                <div><b>Пол:</b> {{ guest.gender }}</div>
                                <div><b>Документ:</b> {{ guest.docType }}</div>
                                <div><b>Номер:</b> {{ guest.docNumber }}</div>
                            </div>
                        </div>
                    </div>
                </div>
                <form v-if="manager && booking.id" id="statusForm" class="mt-4" @submit.prevent="saveStatus">
                    <label class="form-label fw-bold" for="statusSelect">Статус заявки:</label>
                    <select v-model="selectedStatus" id="statusSelect" :disabled="pending" class="form-select">
                        <option v-for="status in statuses" :key="status" :value="status">{{ status }}</option>
                    </select>
                    <div class="mt-3 d-flex gap-2">
                        <button type="submit" class="btn btn-success">Сохранить</button>
                        <a href="manage.html" class="btn btn-outline-secondary">К панели управления</a>
                    </div>
                </form>
                <div v-else class="mt-4"><a href="index.html" class="btn btn-outline-primary">На главную</a></div>
            </template>
        </section>
    </div>
</template>
