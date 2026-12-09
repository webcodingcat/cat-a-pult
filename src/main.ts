import { name } from "./name.ts";

const app = document.querySelector<HTMLDivElement>("#app");
if (app) {
  app.textContent = name;
}
