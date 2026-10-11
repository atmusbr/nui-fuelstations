import { createRouter, createWebHashHistory } from "vue-router";
import Home from "@views/Home";
import Stock from "@views/Stock";
import Replenishment from "@views/Replenishment";
import OfferJobs from "@views/OfferJobs";
import Bank from "@views/Bank";
import Upgrades from "@views/Upgrades";
import Employees from "@views/Employees";
import Permissions from "@views/Permissions";
import Jobs from "@views/Jobs";

const routes = [
  { path: "/", name: "Home", component: Home },
  { path: "/Stock", name: "Stock", component: Stock },
  { path: "/Replenishment", name: "Replenishment", component: Replenishment },
  { path: "/OfferJobs", name: "OfferJobs", component: OfferJobs },
  { path: "/Bank", name: "Bank", component: Bank },
  { path: "/Upgrades", name: "Upgrades", component: Upgrades },
  { path: "/Employees", name: "Employees", component: Employees },
  { path: "/Permissions", name: "Permissions", component: Permissions },
  { path: "/Jobs", name: "Jobs", component: Jobs },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

export default router;
