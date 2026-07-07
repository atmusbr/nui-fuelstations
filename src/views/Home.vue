<script setup>
import { ref, computed, markRaw, onMounted } from "vue";
import { vMaska } from "maska/vue";
import fetchNui from "@utils/fetchNui";
import { formatNumber, formatPercent } from "@utils/formatNumber";
import { theme } from "@stores/theme";
import { useSettingsStore } from "@stores/settings";
import PageTitle from "@components/PageTitle";
import Card from "@components/Card";
import Select from "@components/Select";
import SelectColor from "@components/SelectColor";
import SelectImage from "@components/SelectImage";
import UpdateButton from "@components/UpdateButton";
import Home from "@icons/Home";
import Chart from "@icons/Chart";

const colors = [
  {
    Value: 5,
    Label: "Amarelo",
    Prepend: { Component: markRaw(SelectColor), Props: { color: "#eec64e" } },
  },
  {
    Value: 38,
    Label: "Azul",
    Prepend: { Component: markRaw(SelectColor), Props: { color: "#2c6db8" } },
  },
  {
    Value: 3,
    Label: "Azul claro",
    Prepend: { Component: markRaw(SelectColor), Props: { color: "#5db6e5" } },
  },
  {
    Value: 0,
    Label: "Branco",
    Prepend: { Component: markRaw(SelectColor), Props: { color: "#ffffff" } },
  },
  {
    Value: 40,
    Label: "Cinza",
    Prepend: { Component: markRaw(SelectColor), Props: { color: "#4c4c4c" } },
  },
  {
    Value: 47,
    Label: "Laranja",
    Prepend: { Component: markRaw(SelectColor), Props: { color: "#ff9a18" } },
  },
  {
    Value: 8,
    Label: "Rosa",
    Prepend: { Component: markRaw(SelectColor), Props: { color: "#fe7ac3" } },
  },
  {
    Value: 50,
    Label: "Roxo",
    Prepend: { Component: markRaw(SelectColor), Props: { color: "#8a6de3" } },
  },
  {
    Value: 2,
    Label: "Verde",
    Prepend: { Component: markRaw(SelectColor), Props: { color: "#71cb71" } },
  },
  {
    Value: 52,
    Label: "Verde escuro",
    Prepend: { Component: markRaw(SelectColor), Props: { color: "#416c41" } },
  },
  {
    Value: 1,
    Label: "Vermelho",
    Prepend: { Component: markRaw(SelectColor), Props: { color: "#e03232" } },
  },
  {
    Value: 76,
    Label: "Vermelho escuro",
    Prepend: { Component: markRaw(SelectColor), Props: { color: "#782323" } },
  },
];

const icons = [
  {
    Value: 478,
    Label: "Caixa",
    Prepend: {
      Component: markRaw(SelectImage),
      Props: { src: "./images/blips/box.webp" },
    },
  },
  {
    Value: 84,
    Label: "Caveira",
    Prepend: {
      Component: markRaw(SelectImage),
      Props: { src: "./images/blips/skull.webp" },
    },
  },
  {
    Value: 1,
    Label: "Círculo",
    Prepend: {
      Component: markRaw(SelectImage),
      Props: { src: "./images/blips/circle.webp" },
    },
  },
  {
    Value: 304,
    Label: "Estrela",
    Prepend: {
      Component: markRaw(SelectImage),
      Props: { src: "./images/blips/star.webp" },
    },
  },
  {
    Value: 66,
    Label: "Interrogação",
    Prepend: {
      Component: markRaw(SelectImage),
      Props: { src: "./images/blips/question.webp" },
    },
  },
  {
    Value: 8,
    Label: "Marcador",
    Prepend: {
      Component: markRaw(SelectImage),
      Props: { src: "./images/blips/waypoint.webp" },
    },
  },
  {
    Value: 361,
    Label: "Posto",
    Prepend: {
      Component: markRaw(SelectImage),
      Props: { src: "./images/blips/jerrycan.webp" },
    },
  },
];

const settings = useSettingsStore();

const moneyEarned = ref(0);
const moneySpent = ref(0);
const fuelImported = ref(0);
const visits = ref(0);
const stock = ref(0);
const maxStock = ref(1000);

const percentage = computed(() =>
  Math.min(100, Math.max(0, (stock.value / maxStock.value) * 100)),
);

const name = ref("");
const color = ref(47);
const selectedColor = computed(() =>
  colors.find((c) => c.Value === color.value),
);
const icon = ref(361);
const selectedIcon = computed(() => icons.find((i) => i.Value === icon.value));

const editing = ref(false);
const loadingConfirm = ref(false);

let originalName = "";
let originalColor = 47;
let originalIcon = 361;

const save = () => {
  if (
    !settings.permissions.Update ||
    !selectedColor.value ||
    !selectedIcon.value
  )
    return;
  if (editing.value) {
    loadingConfirm.value = true;
    fetchNui("Update", {
      Name: name.value,
      Color: selectedColor.value.Value,
      Icon: selectedIcon.value.Value,
    })
      .then((ok) => {
        if (ok) {
          originalName = name.value;
          originalColor = color.value;
          originalIcon = icon.value;
        } else {
          name.value = originalName;
          color.value = originalColor;
          icon.value = originalIcon;
        }
      })
      .catch(() => (name.value = originalName))
      .finally(() => {
        loadingConfirm.value = false;
        editing.value = !editing.value;
      });
  } else {
    loadingConfirm.value = false;
    editing.value = !editing.value;
  }
};

onMounted(() => {
  fetchNui("Home").then((data) => {
    if (!data) return;
    const { Name, Color, Icon, Statistics, Stock, MaxStock } = data;
    name.value = Name;
    color.value = Color || color.value;
    icon.value = Icon || icon.value;
    originalName = Name;
    originalColor = Color || color.value;
    originalIcon = Icon || icon.value;
    const { MoneyEarned, MoneySpent, FuelImported, Visits } = Statistics;
    moneyEarned.value = MoneyEarned;
    moneySpent.value = MoneySpent;
    fuelImported.value = FuelImported;
    visits.value = Visits;
    stock.value = Stock;
    maxStock.value = MaxStock;
  });
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Home"
      title="Posto de Combustível"
      description="Visualize dados do posto, acompanhe o desempenho recente e gerencie operações essenciais com controle total."
    />
    <div class="grid grid-cols-4 gap-4">
      <Card class="py-3 px-5 col-span-2">
        <p class="text-white/50 text-xs">Nome do posto</p>
        <input
          v-if="editing"
          v-model="name"
          v-maska="'ZZZZZZZZZZZZZZZZZZZZ'"
          class="w-full bg-transparent placeholder:text-white/50"
          placeholder="Digite o nome do seu posto"
          data-maska-tokens="Z:[a-zA-Z ]"
          :disabled="loadingConfirm"
        />
        <p v-else>{{ name || "-" }}</p>
      </Card>
      <Card class="py-3 px-5">
        <p class="text-white/50 text-xs">Cor da marcação do posto</p>
        <Select
          v-if="editing"
          v-model="color"
          :options="colors"
          placeholder="Selecione a cor"
          hide-search
          :disabled="loadingConfirm"
        />
        <p v-else>{{ selectedColor?.Label }}</p>
      </Card>
      <Card class="py-3 px-5">
        <p class="text-white/50 text-xs">Ícone da marcação do posto</p>
        <Select
          v-if="editing"
          v-model="icon"
          :options="icons"
          placeholder="Selecione o ícone"
          hide-search
          :disabled="loadingConfirm"
        />
        <p v-else>{{ selectedIcon?.Label }}</p>
      </Card>
      <div v-if="settings.permissions.Update" class="col-span-4">
        <UpdateButton :edit="editing" :loading="loadingConfirm" @click="save" />
      </div>
    </div>
    <div class="">
      <div class="mb-4 flex items-center gap-4">
        <Chart
          class="size-5"
          :class="theme.grayscale ? 'text-white/30' : 'text-main'"
        />
        <span class="font-semibold text-2xl">Estatísticas</span>
      </div>
      <div class="grid grid-cols-2 gap-4">
        <Card class="py-3 px-5">
          <p class="font-semibold text-3xl truncate"
            >{{ theme.currency }}{{ formatNumber(moneyEarned) }}</p
          >
          <p class="text-white/50">Total de dinheiro ganho</p>
        </Card>
        <Card class="py-3 px-5">
          <p class="font-semibold text-3xl truncate"
            >{{ theme.currency }}{{ formatNumber(moneySpent) }}</p
          >
          <p class="text-white/50">Total de dinheiro gasto</p>
        </Card>
        <Card class="py-3 px-5">
          <p class="font-semibold text-3xl truncate">{{
            formatNumber(fuelImported)
          }}</p>
          <p class="text-white/50">Litros importados</p>
        </Card>
        <Card class="py-3 px-5">
          <p class="font-semibold text-3xl truncate">{{
            formatNumber(visits)
          }}</p>
          <p class="text-white/50">Total de abastecimentos</p>
        </Card>
        <Card class="py-3 px-5 col-span-2">
          <div class="flex items-center gap-2">
            <p class="text-4xl font-semibold"
              >{{ formatPercent(percentage) }}%</p
            >
            <span
              v-if="percentage === 0"
              class="text-red-500 bg-red-500/20 rounded-md py-1 px-3 tracking-widest"
              >Ficar sem estoque fará com que você perca seu posto de
              combustível!</span
            >
          </div>
          <p class="text-white/50"
            >Estoque de combustível (Max: {{ formatNumber(maxStock) }})</p
          >
          <div
            class="w-full h-1.5 bg-white/15 rounded-full overflow-hidden mt-2"
          >
            <div
              class="h-full rounded-full"
              :class="theme.grayscale ? 'bg-white' : 'bg-main'"
              :style="{ width: `${percentage}%` }"
            ></div>
          </div>
        </Card>
      </div>
    </div>
  </div>
</template>
