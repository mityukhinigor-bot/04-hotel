<script>
import { getDateIso, goTo, pageUrl } from '../hotel.js';

export default {
    data: () => ({ checkIn: getDateIso(), checkOut: getDateIso(1), guests: '', error: '' }),
    methods: {
        submitSearch() {
            const { checkIn, checkOut, guests } = this;
            if (!checkIn || !checkOut || !guests) {
                this.error = 'Пожалуйста, заполните даты заезда, выезда и количество гостей.';
                return;
            }
            if (checkOut <= checkIn) {
                this.error = 'Дата выезда должна быть позже даты заезда.';
                return;
            }
            goTo(pageUrl('addBooking.html', { checkIn, checkOut, guests }));
        }
    }
};
</script>

<template>
    <div class="container d-flex justify-content-center align-items-center" style="min-height: calc(100vh - 80px);">
        <form id="bookingSearchForm" @submit.prevent="submitSearch" class="hero-box p-4 p-md-5 w-100" style="max-width: 680px;">
            <h3 class="text-white mb-3">Бронирование номера</h3>
            <div id="indexError" role="alert" v-if="error" class="alert alert-danger py-2">{{ error }}</div>

            <div class="row g-3 mb-4">
                <div class="col-md-4">
                    <label class="form-label text-white-50" for="checkInInput">Дата заезда*</label>
                    <input id="checkInInput" v-model="checkIn" type="date" class="form-control" required>
                </div>
                <div class="col-md-4">
                    <label class="form-label text-white-50" for="checkOutInput">Дата выезда*</label>
                    <input id="checkOutInput" v-model="checkOut" type="date" class="form-control" required>
                </div>
                <div class="col-md-4">
                    <label class="form-label text-white-50" for="guestsSelect">Количество гостей*</label>
                    <select id="guestsSelect" v-model="guests" class="form-select" required>
                        <option disabled value="">Количество</option>
                        <option value="1">1</option>
                        <option value="2">2</option>
                        <option value="3">3</option>
                        <option value="4">4</option>
                    </select>
                </div>
            </div>

            <div class="d-flex justify-content-between align-items-center flex-wrap gap-2">
                <small class="text-white-50">Пример кода заявки для поиска: <code>h564kl7</code></small>
                <button type="submit" class="btn btn-success">Бронировать</button>
            </div>
        </form>
    </div>
</template>
