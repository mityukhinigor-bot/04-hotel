import { connect } from './api.js'
import { createApp } from 'vue';
import App from './App.vue';
import { getCurrentManager, goTo, requireManagerAuth } from './hotel.js';
import '../assets/css/bootstrap.min.css';
import '../assets/css/style.css';

const pages = import.meta.glob('./pages/*.vue', { import: 'default' });
const root = document.getElementById('app');
const page = root.dataset.page;

function canOpenPage() {
    if (page === 'ManagePage') return Boolean(requireManagerAuth());
    if (page === 'AddManagerPage' || page === 'AddPricePage') {
        return Boolean(requireManagerAuth('admin'));
    }
    if (page === 'LoginPage' && getCurrentManager()) {
        goTo('manage.html');
        return false;
    }
    return true;
}

root.textContent = 'Подключение к API отеля…'
try {
  await connect()
  if (canOpenPage()) {
    const component = await pages[`./pages/${page}.vue`]();
    createApp(App, { page: component }).mount(root);
}

} catch {
  root.textContent = 'Не удалось запустить клиент. Проверьте запуск сервера и обновите страницу.'
}
