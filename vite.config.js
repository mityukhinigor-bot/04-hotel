import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import {middleware} from './gateway.mjs';
import vue from '@vitejs/plugin-vue';

const pages = ['index', 'addBooking', 'booking', 'category', 'login', 'manage', 'addManager', 'addPrice'];

export default defineConfig({
    plugins: [vue(),{name:'hotel-api',configureServer(s){s.middlewares.use(middleware)},configurePreviewServer(s){s.middlewares.use(middleware)}}],
    base: './',
    appType: 'mpa',
    build: {
        rolldownOptions: {
            input: pages.map(page => resolve(import.meta.dirname, `${page}.html`))
        }
    }
});

