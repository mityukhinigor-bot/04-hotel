<script>
import {categories,goTo,getDateIso} from '../hotel.js'
import {staff} from '../api.js'
export default {
  data:()=>({categories:[],categoryId:'',amount:'',startDate:getDateIso(),error:'',pending:false}),
  async mounted(){try{this.categories=await categories()}catch(e){this.error=e.message}},
  methods:{
    async submitPrice(){
      if(this.pending||!this.categoryId||!(this.amount>0)||!this.startDate)return
      this.pending=true;this.error=''
      try{
        await staff('/price','POST',{room_category_id:String(this.categoryId),
          value:String(this.amount),start_date:this.startDate})
        goTo('manage.html')
      }catch(e){this.error=e.message}
      finally{this.pending=false}
    }
  }
}
</script>

<template>
    <div class="container my-5" style="max-width: 540px;">
        <section class="p-4 p-md-5 page-card">
            <h2 class="mb-4">Добавление прайса</h2>
            <div id="priceError" role="alert" v-if="error" class="alert alert-danger">{{ error }}</div>

            <form id="addPriceForm" @submit.prevent="submitPrice">
                <div class="mb-3">
                    <label class="form-label" for="categorySelect">Категория номера*</label>
                    <select id="categorySelect" v-model="categoryId" class="form-select" required>
                        <option disabled value="">Выбор категории номера</option>
                        <option v-for="category in categories" :key="category.id" :value="category.id">{{ category.name }}</option>
                    </select>
                </div>
                <div class="mb-3">
                    <label class="form-label" for="amountInput">Сумма*</label>
                    <input id="amountInput" v-model.number="amount" type="number" min="1" step="1" class="form-control" placeholder="Введите сумму" required>
                </div>
                <div class="mb-4">
                    <label class="form-label" for="startDateInput">Дата начала действия*</label>
                    <input id="startDateInput" v-model="startDate" type="date" class="form-control" required>
                </div>
                <div class="d-flex gap-2">
                    <button type="submit" :disabled="pending" class="btn btn-success">Добавить</button>
                    <a href="manage.html" class="btn btn-outline-secondary">Отмена</a>
                </div>
            </form>
        </section>
    </div>
</template>
