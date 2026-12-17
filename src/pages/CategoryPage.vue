<script>
import {request} from '../api.js'
import {getUrlParam, pageUrl, room, rubles} from '../hotel.js'
export default {
  data:()=>({category:null,price:null,error:'',loading:true}),
  async mounted(){
    try{
      const data=await request('/category/'+encodeURIComponent(getUrlParam('id')))
      this.category=room(data.category ?? data)
      this.price=this.category.price
    }catch(e){this.error=e.message}
    finally{this.loading=false}
  },
  methods:{pageUrl,rubles,goBack(){history.back()}}
}
</script>

<template>
    <div class="container my-5">
        <section class="p-4 p-md-5 page-card" id="categoryContent">
            <div v-if="loading">Загрузка…</div><div v-else-if="!category" class="alert alert-warning">{{ error }}</div>
            <div v-else class="row g-4">
                <div class="col-md-5">
                    <img class="mb-3 w-100 rounded" :src="category.image" :alt="category.name">
                    <div class="d-flex justify-content-between align-items-center p-3 border rounded bg-light">
                        <div>
                            <div class="text-muted small">Стоимость за сутки</div>
                            <div class="fs-4 fw-bold text-primary">{{ price == null ? 'По запросу' : rubles(price)+' руб' }}</div>
                        </div>
                        <a :href="pageUrl('addBooking.html', { category: category.id })" class="btn btn-success">Забронировать</a>
                    </div>
                </div>
                <div class="col-md-7">
                    <h2 class="mb-1">{{ category.name }}</h2>
                    <div class="text-muted mb-3">{{ category.code }}</div>
                    <hr>
                    <div class="d-flex flex-wrap gap-4 my-3">
                        <span><strong>Площадь:</strong> {{ category.area }} кв.м</span>
                        <span><strong>Комнат:</strong> {{ category.rooms }}</span>
                        <span><strong>Мест:</strong> до {{ category.maxGuests }}</span>
                    </div>
                    <hr>
                    <p class="mt-3">{{ category.description }}</p>
                    <ul class="list-group mb-4">
                        <li v-for="amenity in category.amenities" :key="amenity" class="list-group-item bg-light">✓ {{ amenity }}</li>
                    </ul>
                    <button type="button" class="btn btn-outline-secondary" @click="goBack">Назад</button>
                </div>
            </div>
        </section>
    </div>
</template>
