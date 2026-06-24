<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import fetchNui from "@utils/fetchNui";
import { formatNumber, formatPrice } from "@utils/formatNumber";
import { theme } from "@stores/theme";
import { useSettingsStore } from "@stores/settings";
import PageTitle from "@components/PageTitle";
import Card from "@components/Card";
import Loading from "@components/Loading";
import Slider from "@components/Slider";
import Wave from "@components/Wave";
import Spinner from "@components/Spinner";
import Stock from "@icons/Stock";
import Save from "@icons/Save";

const router = useRouter();
const settings = useSettingsStore();

const loading = ref(true);
const price = ref(0);
const minPrice = ref(0);
const maxPrice = ref(100);
let originalPrice = 0;
const stock = ref(0);
const maxStock = ref(1000);

const percentage = computed(() =>
  Math.min(100, Math.max(0, (stock.value / maxStock.value) * 100)),
);

const loadingConfirm = ref(false);
const confirm = () => {
  if (loadingConfirm.value || price.value === originalPrice) return;
  loadingConfirm.value = true;
  fetchNui("UpdateStock", { Price: price.value })
    .then((ok) => {
      if (ok) originalPrice = price.value;
      else price.value = originalPrice;
    })
    .finally(() => (loadingConfirm.value = false));
};

onMounted(() => {
  loading.value = true;
  if (!settings.permissions.Stock.View) return router.push({ name: "Home" });
  fetchNui("Stock")
    .then((data) => {
      if (!data) return;
      const { Price, MinPrice, MaxPrice, Stock: s, MaxStock } = data;
      price.value = Price;
      originalPrice = Price;
      minPrice.value = MinPrice;
      maxPrice.value = MaxPrice;
      stock.value = s;
      maxStock.value = MaxStock;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Stock"
      title="Estoque"
      description="Veja o estoque de combustível do seu posto de combustível. Você também pode alterar o preço do litro de combustível do seu posto."
    />
    <div class="flex-1 flex items-stretch gap-6 overflow-hidden">
      <Loading
        v-if="loading"
        text="Buscando dados do estoque de combustível."
      />
      <template v-else>
        <div class="flex-1 flex justify-center items-center">
          <div class="relative size-full">
            <div class="mask-gas-border"></div>
            <div class="mask-gas-content">
              <Wave :percentage="percentage" />
            </div>
          </div>
        </div>
        <div class="flex-1 flex flex-col items-stretch gap-6">
          <div class="grid grid-cols-2 gap-6">
            <Card class="py-3 px-5">
              <p class="text-white/50 text-xs">Estoque atual</p>
              <p>{{ formatNumber(stock || 0) }}</p>
            </Card>
            <Card class="py-3 px-5">
              <p class="text-white/50 text-xs">Capacidade máxima</p>
              <p>{{ formatNumber(maxStock || 0) }}</p>
            </Card>
          </div>
          <Card
            class="flex-1 flex flex-col justify-center items-center gap-4 px-10"
          >
            <p class="text-white/50">Preço por litro de combustível</p>
            <p class="text-8xl font-semibold">
              {{ theme.currency }}{{ formatPrice(price || 0) }}
            </p>
            <template v-if="settings.permissions.Stock.Edit">
              <div class="w-full my-2">
                <Slider
                  v-model="price"
                  :min="minPrice"
                  :max="maxPrice"
                  :step="0.1"
                  :digits="2"
                  :disabled="loadingConfirm"
                />
              </div>
              <button
                class="w-full rounded-md p-2 tracking-widest flex items-center justify-center gap-2 transition disabled:cursor-not-allowed"
                :class="
                  price != originalPrice
                    ? 'cursor-pointer ' +
                      (theme.grayscale
                        ? 'bg-white text-from [&:not(:disabled)]:hover:bg-neutral-300 disabled:bg-white/50'
                        : 'bg-main text-mainText [&:not(:disabled)]:hover:bg-mainHover disabled:bg-main/50')
                    : 'bg-white/10 text-white/50 cursor-default'
                "
                :disabled="loadingConfirm"
                @click="confirm"
              >
                <component
                  :is="loadingConfirm ? Spinner : Save"
                  v-if="price != originalPrice"
                  class="size-4"
                />
                {{
                  loadingConfirm
                    ? "Salvando..."
                    : price != originalPrice
                      ? "Salvar"
                      : "Utilize a barra acima para alterar"
                }}
              </button>
            </template>
          </Card>
        </div>
      </template>
    </div>
  </div>
</template>
