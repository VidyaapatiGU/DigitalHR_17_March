import { createApp } from 'vue';
import router from './routes/router.js';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap';
import './fontStyle.css';
import './style.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import App from './App.vue';
import { ElTooltip } from 'element-plus';
import 'element-plus/theme-chalk/el-tooltip.css';
import '@fortawesome/fontawesome-free/css/all.min.css';
import 'vue3-easy-data-table/dist/style.css';

import { autoAnimatePlugin } from '@formkit/auto-animate/vue';

createApp(App)
  .use(router)
  .component('ElTooltip', ElTooltip)
  .use(autoAnimatePlugin)
  .mount('#app');
