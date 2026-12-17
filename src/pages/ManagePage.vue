<script>
import {staff,rows,getCurrentManager} from '../api.js'
import {DEFAULT_PHOTO,categoryName,formatDate,formatDateTime,fullName,getStatusBadgeClass,
  normalizeBooking,pageUrl} from '../hotel.js'
export default {
  data:()=>({hotel:{bookings:[],managers:[],prices:[]},session:getCurrentManager(),
    defaultPhoto:DEFAULT_PHOTO,notice:'',isError:false,pending:false}),
  mounted(){this.reload()},
  methods:{
    categoryName,formatDate,formatDateTime,fullName,getStatusBadgeClass,pageUrl,
    async reload(){
      if(this.pending)return
      this.pending=true;this.notice=''
      try{
        this.hotel.bookings=rows(await staff('/booking')).map(normalizeBooking)
        if(this.session.role==='admin'){
          this.hotel.managers=rows(await staff('/user'))
          this.hotel.prices=rows(await staff('/price')).map(p=>({...p,amount:p.value,startDate:p.start_date}))
        }
      }catch(e){this.isError=true;this.notice=e.message}
      finally{this.pending=false}
    },
    async change(path,body){
      if(this.pending)return
      this.pending=true
      try{await staff(path,'PATCH',body)}
      catch(e){this.isError=true;this.notice=e.message;return}
      finally{this.pending=false}
      await this.reload()
      if(!this.notice){this.isError=false;this.notice='Изменения сохранены.'}
    },
    saveManagerStatus(id,status){return this.change('/user/'+id,{status})},
    savePrice(p){if(p.amount>0)return this.change('/price/'+p.id,{value:String(p.amount)})}
  }
}
</script>

<template>
    <div class="container my-5">
        <div class="p-4 p-md-5 page-card">
            <div v-if="notice" id="manageNotice" class="alert" :class="isError ? 'alert-danger' : 'alert-success'" role="status">{{ notice }}</div>

            <button type="button" class="btn btn-outline-primary float-end" @click="reload" :disabled="pending">Обновить</button>
            <section class="py-4">
                <h2 class="mb-3">Управление заявками на бронирование</h2>
                <div class="table-responsive">
                    <table class="table align-middle">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Код</th>
                                <th>Дата и время</th>
                                <th>Статус</th>
                                <th>Заезд</th>
                                <th>Отъезд</th>
                                <th>Категория</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody id="bookingsTableBody">
                            <tr v-for="(booking, index) in hotel.bookings" :key="booking.id">
                                <td>{{ index + 1 }}</td>
                                <td><code>{{ booking.code }}</code></td>
                                <td>{{ formatDateTime(booking.createdAt) }}</td>
                                <td><span class="badge" :class="getStatusBadgeClass(booking.status)">{{ booking.status }}</span></td>
                                <td>{{ formatDate(booking.checkIn) }}</td>
                                <td>{{ formatDate(booking.checkOut) }}</td>
                                <td>{{ categoryName(booking) }}</td>
                                <td><a :href="pageUrl('booking.html', { code: booking.code,id:booking.id })" class="btn btn-primary btn-sm">Редактировать</a></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </section>

            <div id="adminSections" v-if="session.role === 'admin'">
                <hr>

                <section class="py-4">
                    <div class="mb-3 d-flex justify-content-between align-items-center">
                        <h2 class="mb-0">Управление менеджерами</h2>
                        <a href="addManager.html" class="btn btn-sm btn-success">Добавить менеджера</a>
                    </div>
                    <div class="table-responsive">
                        <table class="table align-middle">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>ФИО</th>
                                    <th>Логин</th>
                                    <th>Статус</th>
                                    <th>Фото</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody id="managersTableBody">
                                <tr v-for="(manager, index) in hotel.managers" :key="manager.id">
                                    <td>{{ index + 1 }}</td>
                                    <td>{{ fullName(manager) }}</td>
                                    <td>{{ manager.login }}</td>
                                    <td><span class="badge" :class="manager.status === 'working' ? 'bg-success' : 'bg-secondary'">{{ manager.status === 'working' ? 'Работает' : manager.status === 'fired' ? 'Уволен' : manager.status }}</span></td>
                                    <td><img :src="manager.photo || defaultPhoto" class="img-thumbnail" width="70" alt=""></td>
                                    <td>
                                        <button v-if="manager.status === 'working'" type="button" class="btn btn-danger btn-sm fire-btn"
                                                :disabled="manager.login === session.login"
                                                :title="manager.login === session.login ? 'Нельзя уволить самого себя' : null"
                                                @click="saveManagerStatus(manager.id, 'fired')">Уволить</button>
                                        <button v-else type="button" class="btn btn-outline-success btn-sm restore-btn"
                                                @click="saveManagerStatus(manager.id, 'working')">Восстановить</button>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </section>

                <hr>

                <section class="py-4">
                    <div class="mb-3 d-flex justify-content-between align-items-center">
                        <h2 class="mb-0">Управление прайсами</h2>
                        <a href="addPrice.html" class="btn btn-sm btn-success">Добавить прайс</a>
                    </div>
                    <div class="table-responsive">
                        <table class="table align-middle">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Код</th>
                                    <th>Категория номера</th>
                                    <th>Дата начала</th>
                                    <th>Цена за сутки</th>
                                </tr>
                            </thead>
                            <tbody id="pricesTableBody">
                                <tr v-for="(price, index) in hotel.prices" :key="price.id">
                                    <td>{{ index + 1 }}</td>
                                    <td><code>{{ price.code }}</code></td>
                                    <td>{{ categoryName(price) }}</td>
                                    <td>{{ formatDate(price.startDate) }}</td>
                                    <td>
                                        <form class="d-inline-flex gap-2 price-edit-form" @submit.prevent="savePrice(price)">
                                            <input v-model.number="price.amount" type="number" min="1" step="1" class="form-control form-control-sm"
                                                   style="width: 120px;" :aria-label="'Цена за сутки, ' + price.code" required>
                                            <button type="submit" class="btn btn-primary btn-sm">Сохранить</button>
                                        </form>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </div>
    </div>
</template>

