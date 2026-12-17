<script>
import { mode } from '../api.js'
import { goTo, signIn } from '../hotel.js';

export default {
    data: () => ({ mode, login: '', password: '', pending: false, error: '' }),
    methods: {
        async submitLogin() {
            if (this.pending) return;
            this.error = '';
            if (!this.login || !this.password) {
                this.error = 'Введите логин и пароль.';
                return;
            }
            this.pending = true;
            try {
                await signIn(this.login, this.password);
                goTo('manage.html');
            } catch (error) {
                this.error = error.message;
            } finally {
                this.pending = false;
            }
        }
    }
};
</script>

<template>
    <div class="container d-flex justify-content-center mt-5">
        <section class="p-4 p-md-5 page-card col-12 col-md-5">
            <h2 class="mb-4">Вход</h2>
            <p v-if="mode==='demo'" class="text-muted">Демо · Логин manager1 или admin, пароль demo.</p>
            <div id="loginError" role="alert" v-if="error" class="alert alert-danger">{{ error }}</div>

            <form id="loginForm" @submit.prevent="submitLogin">
                <div class="mb-3">
                    <label class="form-label" for="loginInput">Логин</label>
                    <input id="loginInput" v-model.trim="login" type="text" autocomplete="username" class="form-control" placeholder="Логин" required>
                </div>
                <div class="mb-3">
                    <label class="form-label" for="passwordInput">Пароль</label>
                    <input id="passwordInput" v-model="password" type="password" autocomplete="current-password" class="form-control" placeholder="Пароль" required>
                </div>
                <button type="submit" class="btn btn-success" :disabled="pending">Войти</button>
            </form>
        </section>
    </div>
</template>
