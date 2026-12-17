<script>
import {staff} from '../api.js'
import {goTo} from '../hotel.js'
export default {
  data:()=>({pending:false,error:''}),
  methods:{
    async submitManager(event){
      if(this.pending)return
      const form=new FormData(event.currentTarget)
      if(!form.get('login').trim()||!form.get('name').trim()){
        this.error='Укажите имя и логин.';return
      }
      this.pending=true;this.error=''
      try{
        await staff('/user','POST',form)
        goTo('manage.html')
      }catch(e){this.error=e.message}
      finally{this.pending=false}
    }
  }
}
</script>

<template>
    <div class="container my-3" style="max-width: 540px;">
        <section class="p-4 page-card">
            <h2 class="mb-4">Добавление менеджера</h2>
            <div id="managerError" role="alert" v-if="error" class="alert alert-danger">{{ error }}</div>

            <form id="addManagerForm" @submit.prevent="submitManager">
                <div class="mb-3">
                    <label class="form-label" for="lastNameInput">Фамилия</label>
                    <input id="lastNameInput" name="surname" type="text" class="form-control" placeholder="Фамилия">
                </div>
                <div class="mb-3">
                    <label class="form-label" for="firstNameInput">Имя*</label>
                    <input id="firstNameInput" name="name" type="text" class="form-control" placeholder="Имя" required>
                </div>
                <div class="mb-3">
                    <label class="form-label" for="middleNameInput">Отчество</label>
                    <input id="middleNameInput" name="patronymic" type="text" class="form-control" placeholder="Отчество">
                </div>
                <div class="mb-3">
                    <label class="form-label" for="loginInput">Логин*</label>
                    <input id="loginInput" name="login" type="text" class="form-control" placeholder="Логин" required>
                </div>
                <div class="mb-4">
                    <label class="form-label" for="passwordInput">Пароль*</label>
                    <input id="passwordInput" name="password" type="password" class="form-control mb-3" required autocomplete="new-password">
                    <label class="form-label" for="photoInput">Фото*</label>
                    <input id="photoInput" name="photo_file" required type="file" accept="image/*" class="form-control">
                </div>
                <div class="d-flex gap-2">
                    <button type="submit" class="btn btn-success" :disabled="pending">Добавить</button>
                    <a href="manage.html" class="btn btn-outline-secondary">Отмена</a>
                </div>
            </form>
        </section>
    </div>
</template>

