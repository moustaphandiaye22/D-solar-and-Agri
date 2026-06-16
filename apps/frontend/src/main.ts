import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';
import { setupAuthInterceptors } from './lib/axios';
import './style.css';

const app = createApp(App);

app.use(createPinia());
app.use(router);
setupAuthInterceptors(router);
app.mount('#app');
