import { createApp } from "vue"; // Import createApp from Vue
import axios from "axios";
import VueAxios from "vue-axios";

// Create a new Vue application instance
const app = createApp({});

// Use axios with the Vue app instance
app.use(VueAxios, axios);

// Mount the app (usually in your main.js)
app.mount("#app");
