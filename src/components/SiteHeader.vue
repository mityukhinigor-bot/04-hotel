<script>
import { mode, request, isPages } from '../api.js'
import { clearSession, getCurrentManager, goTo, pageUrl } from '../hotel.js';

export default {
    data: () => ({ mode, isPages, manager: getCurrentManager(), code: '' }),
    methods: {
        search() {
            if (!this.code) {
                this.$refs.searchInput.focus();
                return;
            }
            goTo(pageUrl('booking.html', { code: this.code }));
        },
        async logout() {
            if (!this.manager) return;
            const { token } = this.manager;
            clearSession();
            this.manager = null;
            try {
                await request('/logout','GET',undefined,token);
            } catch {
                // Локальная сессия завершена даже при недоступном API.
            } finally {
                goTo('login.html');
            }
        }
    }
};
</script>

<template>
    <header class="site-header text-white">
        <div class="container d-flex flex-wrap justify-content-between align-items-center py-2 gap-2">
            <a href="index.html" class="navbar-brand text-white"><strong>HOTEL</strong> <span v-if="mode==='demo'" class="badge bg-warning text-dark ms-2">Демоданные</span></a>
            <nav class="nav nav-pills">
                <a href="index.html" class="nav-link text-white">Главная</a>
                <template v-if="manager">
                    <a href="manage.html" class="nav-link text-white">Управление</a>
                    <a href="login.html" id="logoutLink" class="nav-link text-white" @click.prevent="logout">Выход ({{ manager.login }})</a>
                </template>
                <a v-else href="login.html" class="nav-link text-white">Вход</a>
            </nav>
            <form class="my-1" @submit.prevent="search">
                <div class="input-group">
                    <input ref="searchInput" v-model.trim="code" class="form-control" type="search" placeholder="Поиск заявки по коду">
                    <button class="btn btn-outline-light" type="submit">Найти</button>
                </div>
            </form>
        </div>
        <div v-if="isPages" class="text-center small bg-light text-dark p-1">
            Учебная версия. Используйте вымышленные данные. Изменения хранятся только в этой вкладке.
        </div>
    </header>
</template>

