<script setup>
import { onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import registerTheme from "@utils/registerTheme";
import fetchNui from "@utils/fetchNui";
import { theme } from "@stores/theme";
import { useSettingsStore } from "@stores/settings";
import { notify } from "@stores/notifications";
import { useNuiEvent } from "@composables/useNuiEvent";
import { useKeyHandler } from "@composables/useKeyHandler";
import MenuLink from "@components/MenuLink";
import Toast from "@components/Toast";
import Home from "@icons/Home";
import Stock from "@icons/Stock";
import Replenishment from "@icons/Replenishment";
import Jobs from "@icons/Jobs";
import Bank from "@icons/Bank";
import Upgrades from "@icons/Upgrades";
import Employees from "@icons/Employees";
import Logout from "@icons/Logout";

const route = useRoute();
const router = useRouter();
const settings = useSettingsStore();

useNuiEvent("Open", (data) => {
  router.push({ name: "Home" });
  settings.maxGroup = data.MaxGroup || 0;
  settings.player.Passport = data.Player?.Passport || 0;
  settings.player.Name = data.Player?.Name || "Desconhecido";
  settings.player.Level = data.Player?.Level || 0;
  settings.permissions = data.Permissions;
  settings.hierarchy = data.Hierarchy;
  settings.display = true;
  fetchNui("Avatar", undefined, "mugshot").then((avatar) => {
    if (avatar) settings.player.Avatar = avatar;
  });
});

useNuiEvent("Jobs", (data) => {
  router.push({ name: "Jobs" });
  settings.player.Name = data.Name;
  settings.display = true;
  fetchNui("Avatar", undefined, "mugshot").then((avatar) => {
    if (avatar) settings.player.Avatar = avatar;
  });
});

useNuiEvent("Notify", (data) => {
  const { Title, Message, Type } = data;
  notify({ type: Type, title: Title, text: Message });
});

useNuiEvent("Close", () => {
  settings.display = false;
});

useKeyHandler("Escape", () => {
  if (settings.display) settings.close();
});

const avatarError = (event) => {
  if (event.target instanceof HTMLImageElement) {
    event.target.src = "images/user.svg";
  }
};

onMounted(() => {
  registerTheme({
    main: {
      rgb: true,
      fromTo: true,
      hover: true,
      grayscaleCheck: true,
      default: "#5865f2",
    },
    mainText: { rgb: true, default: "#ffffff" },
    currency: { variable: "currency", default: "$" },
  });
});
</script>

<template>
  <div class="size-full flex items-center justify-center">
    <Transition name="zoom">
      <div v-if="settings.display" class="relative w-[80rem] h-[52rem]">
        <div
          class="rounded-[2.25rem] bg-neutral-950 w-full h-full p-7"
          :class="theme.grayscale ? 'shadow-tablet-grayscale' : 'shadow-tablet'"
        >
          <div
            class="relative rounded-xl ring-2 ring-white/5 w-full h-full flex flex-col overflow-hidden bg-default"
          >
            <div
              class="absolute z-0 top-0 left-0 size-full pointer-events-none opacity-50"
            >
              <div
                class="absolute -top-[34.5rem] -left-[30rem] w-[60rem] h-[60rem] opacity-40"
                :class="
                  theme.grayscale
                    ? 'bg-shadow-circle-grayscale'
                    : 'bg-shadow-circle'
                "
              ></div>
              <div
                class="absolute -top-[17.5rem] -left-[15.5rem] w-[60rem] h-[60rem] opacity-20"
                :class="
                  theme.grayscale
                    ? 'bg-shadow-circle-grayscale'
                    : 'bg-shadow-circle'
                "
              ></div>
              <div
                class="absolute -bottom-[15rem] -right-[8.25rem] w-[46rem] h-[45rem] opacity-40"
                :class="
                  theme.grayscale
                    ? 'bg-shadow-circle-grayscale'
                    : 'bg-shadow-circle'
                "
              ></div>
              <div
                class="absolute -bottom-[20.5rem] -right-[17.5rem] w-[60rem] h-[60rem] opacity-20"
                :class="
                  theme.grayscale
                    ? 'bg-shadow-circle-grayscale'
                    : 'bg-shadow-circle'
                "
              ></div>
            </div>
            <div class="flex-1 relative overflow-hidden">
              <router-view v-slot="{ Component }">
                <Transition name="fade">
                  <component
                    :is="Component"
                    class="p-10 absolute top-0 left-0 w-full h-full flex flex-col items-stretch gap-10"
                  />
                </Transition>
              </router-view>
            </div>
            <div
              class="h-20 min-h-20 max-h-20 flex items-center gap-4 justify-between px-8 border-t"
              :class="theme.grayscale ? 'border-white/50' : 'border-main/50'"
            >
              <div class="flex items-center gap-4 overflow-hidden">
                <div class="w-12 h-12">
                  <img
                    :src="settings.player.Avatar ?? 'images/user.svg'"
                    class="w-full h-full rounded-full object-contain object-center"
                    @error="avatarError"
                  />
                </div>
                <div class="flex flex-col overflow-hidden">
                  <p class="text-sm text-white/50">Olá, seja bem-vindo(a)</p>
                  <p class="font-semibold truncate">{{
                    settings.player.Name
                  }}</p>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <MenuLink
                  v-if="route.name == 'Jobs'"
                  name="Jobs"
                  title="Cargas"
                  :icon="Jobs"
                />
                <template v-else>
                  <MenuLink name="Home" title="Página Inicial" :icon="Home" />
                  <MenuLink
                    v-if="settings.permissions.Stock.View"
                    name="Stock"
                    title="Estoque"
                    :icon="Stock"
                  />
                  <MenuLink
                    v-if="settings.permissions.Replenishment.View"
                    name="Replenishment"
                    title="Reabastecimento"
                    :icon="Replenishment"
                  />
                  <MenuLink
                    v-if="settings.permissions.OfferJobs.View"
                    name="OfferJobs"
                    title="Oferecer Empregos"
                    :icon="Jobs"
                  />
                  <MenuLink
                    v-if="settings.permissions.Bank.View"
                    name="Bank"
                    title="Banco"
                    :icon="Bank"
                  />
                  <MenuLink
                    v-if="settings.permissions.Upgrades"
                    name="Upgrades"
                    title="Melhorias"
                    :icon="Upgrades"
                  />
                  <MenuLink
                    v-if="settings.permissions.Employees.View"
                    name="Employees"
                    title="Funcionários"
                    :icon="Employees"
                  />
                </template>
                <MenuLink
                  as="button"
                  title="Sair"
                  :icon="Logout"
                  :on-click="settings.close"
                />
              </div>
            </div>
            <Toast />
          </div>
        </div>
        <div
          class="before:absolute before:top-1/2 before:left-4 before:rounded-full before:w-1.5 before:h-1.5 before:-ml-[0.1875rem] before:bg-sensors before:shadow-sensors2 after:absolute after:top-1/2 after:left-3 after:-mt-10 after:bg-white/5 after:rounded-full after:w-2.5 after:h-2.5 after:shadow-sensors"
        ></div>
        <div
          class="before:absolute before:top-12 before:-left-0.5 before:w-0.5 before:h-8 before:bg-black/50 after:absolute after:-top-0.5 after:left-16 after:w-9 after:h-0.5 after:bg-black/50 after:shadow-btn"
        ></div>
      </div>
    </Transition>
  </div>
</template>
