import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import router from "./router";
import "./style.css";
import isBrowser from "@utils/isBrowser";

async function bootstrap() {
  if (import.meta.env.DEV && isBrowser()) {
    await import("./mock/browser");
  }

  const app = createApp(App);
  const pinia = createPinia();

  app.use(router).use(pinia).mount("#app");
}

bootstrap();
