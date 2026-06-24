<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import fetchNui from "@utils/fetchNui";
import { formatNumber } from "@utils/formatNumber";
import { theme } from "@stores/theme";
import { useSettingsStore } from "@stores/settings";
import PageTitle from "@components/PageTitle";
import Card from "@components/Card";
import Loading from "@components/Loading";
import Button from "@components/Button";
import Dialog from "@components/Dialog";
import Upgrades from "@icons/Upgrades";

const router = useRouter();
const settings = useSettingsStore();

const loading = ref(true);
const stock = ref({ Level: 0, List: [] });
const truck = ref({ Level: 0, List: [] });
const relationship = ref({ Level: 0, List: [] });

const labels = {
  Stock: "a capacidade do seu estoque",
  Truck: "a capacidade do seu caminhão",
  Relationship: "o seu relacionamento",
};

const nextPrice = computed(() => {
  const resolve = (item) => {
    if (item)
      return item.Level >= item.List.length
        ? null
        : item.List[item.Level]?.Price || 0;
  };
  return {
    Stock: resolve(stock.value),
    Truck: resolve(truck.value),
    Relationship: resolve(relationship.value),
  };
});

const nextLevel = computed(() => ({
  Stock: stock.value.Level + 1,
  Truck: truck.value.Level + 1,
  Relationship: relationship.value.Level + 1,
}));

const mode = ref("Stock");
const loadingConfirm = ref(false);
const showConfirm = ref(false);

const openConfirm = (value, target) => {
  if (value && target) {
    loadingConfirm.value = false;
    mode.value = target;
  }
  showConfirm.value = value;
};

const confirm = () => {
  loadingConfirm.value = true;
  fetchNui("BuyUpgrade", { Mode: mode.value })
    .then((ok) => {
      if (ok) {
        if (mode.value == "Stock") stock.value.Level += 1;
        else if (mode.value == "Truck") truck.value.Level += 1;
        else if (mode.value == "Relationship") relationship.value.Level += 1;
      }
    })
    .finally(() => openConfirm(false));
};

onMounted(() => {
  loading.value = true;
  if (!settings.permissions.Upgrades) return router.push({ name: "Home" });
  fetchNui("Upgrades")
    .then((data) => {
      if (!data) return;
      const { Stock, Truck, Relationship } = data;
      stock.value = Stock;
      truck.value = Truck;
      relationship.value = Relationship;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Upgrades"
      title="Melhorias"
      description="Invista em melhorias para aprimorar a estrutura, otimizar operações e aumentar o rendimento do posto."
    />
    <div class="flex-1 flex items-stretch gap-6 overflow-hidden">
      <Loading v-if="loading" text="Buscando melhorias disponíveis." />
      <template v-else>
        <Card class="flex-1 p-6 flex flex-col gap-2">
          <div class="flex items-center gap-3">
            <div
              class="rounded-full ring-1 size-9 min-w-9 flex items-center justify-center font-semibold overflow-hidden"
              :class="
                theme.grayscale
                  ? 'bg-white/10 text-white ring-white/20'
                  : 'bg-main/10 text-main ring-main/20'
              "
            >
              {{ stock.Level }}
            </div>
            <h2 class="text-xl font-semibold">Capacidade de estoque</h2>
          </div>
          <div
            class="flex-1 overflow-hidden overflow-y-auto space-y-2 scrollbar-hide"
          >
            <p class="text-white/50">
              Aumente a capacidade do seu estoque para obter mais espaço para
              armazenar seus produtos. Seus produtos só serão vendidos quando
              alguém for ao seu posto de combustível ou quando você os exportar.
            </p>
            <ul class="text-white/50 list-disc list-inside pl-2">
              <li
                v-for="(item, i) in stock.List"
                :key="i"
                :class="
                  i < stock.Level
                    ? 'line-through decoration-[0.125rem] opacity-50'
                    : ''
                "
              >
                Level {{ i + 1 }}:
                <span class="text-white"
                  >+{{ item.Amount }} litro{{
                    item.Amount != 1 ? "s" : ""
                  }}</span
                >
              </li>
            </ul>
          </div>
          <Button
            v-if="nextPrice.Stock"
            class="mt-2"
            @click="openConfirm(true, 'Stock')"
          >
            Melhorar por {{ theme.currency }}{{ formatNumber(nextPrice.Stock) }}
          </Button>
          <button
            v-else
            class="mt-2 w-full rounded-md tracking-widest font-medium p-2.5 bg-white/10 text-white/50"
          >
            Nível Máximo
          </button>
        </Card>

        <Card class="flex-1 p-6 flex flex-col gap-2">
          <div class="flex items-center gap-3">
            <div
              class="rounded-full ring-1 size-9 min-w-9 flex items-center justify-center font-semibold overflow-hidden"
              :class="
                theme.grayscale
                  ? 'bg-white/10 text-white ring-white/20'
                  : 'bg-main/10 text-main ring-main/20'
              "
            >
              {{ truck.Level }}
            </div>
            <h2 class="text-xl font-semibold">Capacidade do caminhão</h2>
          </div>
          <div
            class="flex-1 overflow-hidden overflow-y-auto space-y-2 scrollbar-hide"
          >
            <p class="text-white/50">
              Aumente a capacidade do seu caminhão para obter um caminhão melhor
              para transportar uma quantidade maior de produtos.
            </p>
            <ul class="text-white/50 list-disc list-inside pl-2">
              <li
                v-for="(item, i) in truck.List"
                :key="i"
                :class="
                  i < truck.Level
                    ? 'line-through decoration-[0.125rem] opacity-50'
                    : ''
                "
              >
                Level {{ i + 1 }}:
                <span class="text-white"
                  >+{{ item.Amount }}% de capacidade</span
                >
              </li>
            </ul>
          </div>
          <Button
            v-if="nextPrice.Truck"
            class="mt-2"
            @click="openConfirm(true, 'Truck')"
          >
            Melhorar por {{ theme.currency }}{{ formatNumber(nextPrice.Truck) }}
          </Button>
          <button
            v-else
            class="mt-2 w-full rounded-md tracking-widest font-medium p-2.5 bg-white/10 text-white/50"
          >
            Nível Máximo
          </button>
        </Card>

        <Card class="flex-1 p-6 flex flex-col gap-2">
          <div class="flex items-center gap-3">
            <div
              class="rounded-full ring-1 size-9 min-w-9 flex items-center justify-center font-semibold overflow-hidden"
              :class="
                theme.grayscale
                  ? 'bg-white/10 text-white ring-white/20'
                  : 'bg-main/10 text-main ring-main/20'
              "
            >
              {{ relationship.Level }}
            </div>
            <h2 class="text-xl font-semibold">Relacionamento</h2>
          </div>
          <div
            class="flex-1 overflow-hidden overflow-y-auto space-y-2 scrollbar-hide"
          >
            <p class="text-white/50">
              Quanto melhor for o seu relacionamento com os fornecedores,
              melhores serão os preços de compra. Você receberá o desconto ao
              iniciar um novo trabalho.
            </p>
            <ul class="text-white/50 list-disc list-inside pl-2">
              <li
                v-for="(item, i) in relationship.List"
                :key="i"
                :class="
                  i < relationship.Level
                    ? 'line-through decoration-[0.125rem] opacity-50'
                    : ''
                "
              >
                Level {{ i + 1 }}:
                <span class="text-white">+{{ item.Amount }}% de desconto</span>
              </li>
            </ul>
          </div>
          <Button
            v-if="nextPrice.Relationship"
            class="mt-2"
            @click="openConfirm(true, 'Relationship')"
          >
            Melhorar por {{ theme.currency
            }}{{ formatNumber(nextPrice.Relationship) }}
          </Button>
          <button
            v-else
            class="mt-2 w-full rounded-md tracking-widest font-medium p-2.5 bg-white/10 text-white/50"
          >
            Nível Máximo
          </button>
        </Card>
      </template>
    </div>

    <Dialog
      :show="showConfirm && !!mode"
      title="Melhoria"
      :icon="Upgrades"
      confirm-text="Confirmar"
      :loading="loadingConfirm"
      @close="openConfirm(false)"
      @confirm="confirm"
    >
      <p class="text-white/50 text-center">
        Você deseja melhorar {{ labels[mode] }} para o
        <span class="text-white font-semibold"
          >Nível {{ nextLevel[mode] }}</span
        >
        pagando
        <span class="text-white font-semibold"
          >{{ theme.currency }}{{ formatNumber(nextPrice[mode] || 0) }}</span
        >?
      </p>
    </Dialog>
  </div>
</template>
