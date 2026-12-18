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

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' })
      .catch((error: unknown) => {
        console.error('Impossible d’activer le mode hors connexion.', error);
      });
  });
}
