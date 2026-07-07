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
import Empty from "@components/Empty";
import Dialog from "@components/Dialog";
import Replenishment from "@icons/Replenishment";
import Question from "@icons/Question";

const router = useRouter();
const settings = useSettingsStore();

const active = ref(false);
const shipments = ref([]);
const loading = ref(true);
const selectedIndex = ref(null);
const selectedMode = ref(null);

const selectedShipment = computed(() =>
  typeof selectedIndex.value == "number"
    ? shipments.value[selectedIndex.value]
    : undefined,
);

const loadingConfirm = ref(false);
const showConfirm = ref(false);

const openConfirm = (value, mode, index) => {
  if (value && mode && index !== undefined) {
    loadingConfirm.value = false;
    selectedIndex.value = index;
    selectedMode.value = mode;
  }
  showConfirm.value = value;
};

const isActive = (index, mode) =>
  active.value &&
  active.value.Index &&
  active.value.Mode &&
  index + 1 === active.value.Index &&
  active.value.Mode === mode;

const startShipment = () => {
  if (
    loadingConfirm.value ||
    typeof selectedIndex.value != "number" ||
    !selectedMode.value
  )
    return;
  loadingConfirm.value = true;
  fetchNui("StartShipment", {
    Index: selectedIndex.value + 1,
    Mode: selectedMode.value,
  })
    .then((ok) => {
      if (ok)
        active.value = {
          Index: selectedIndex.value + 1,
          Mode: selectedMode.value,
        };
    })
    .finally(() => openConfirm(false));
};

const finishShipment = () => {
  fetchNui("FinishShipment")
    .then((ok) => {
      if (ok) active.value = false;
    })
    .finally(() => openConfirm(false));
};

onMounted(() => {
  loading.value = true;
  if (!settings.permissions.Replenishment.View)
    return router.push({ name: "Home" });
  fetchNui("Replenishment")
    .then((data) => {
      if (!data) return;
      const { Active, Shipments } = data;
      active.value = Active;
      shipments.value = Shipments;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Replenishment"
      title="Reabastecimento"
      description="Gerencie o estoque de combustível, importando ou exportando cargas para manter o funcionamento do posto."
    />
    <div
      class="flex-1 space-y-4 overflow-hidden overflow-y-auto scrollbar-hide"
    >
      <Loading v-if="loading" text="Buscando cargas disponíveis." />
      <Empty
        v-else-if="shipments.length <= 0"
        text="Não há nenhuma carga disponível no momento."
      />
      <template v-else>
        <Card
          v-for="(shipment, i) in shipments"
          :key="i"
          class="flex items-center justify-between gap-4 p-6"
        >
          <div class="flex-1 flex items-center gap-4">
            <img
              :src="`./images/replenishment/${shipment.Image}.webp`"
              class="size-14 object-contain object-center"
            />
            <p class="text-xl">{{ shipment.Name }}</p>
          </div>
          <div class="flex items-center gap-4">
            <p class="text-xl">{{ formatNumber(shipment.Amount) }} litros</p>
            <button
              v-if="settings.permissions.Replenishment.Import"
              class="h-14 flex flex-col items-center justify-center disabled:bg-white/10 disabled:text-white/50 rounded-md py-2 px-4 transition-colors tracking-widest"
              :class="
                isActive(i, 'Import')
                  ? 'bg-red-500/20 text-red-500 hover:bg-red-500 hover:text-white'
                  : 'bg-green-500/20 text-green-500 hover:bg-green-500 hover:text-white'
              "
              :disabled="!(!active || isActive(i, 'Import'))"
              @click="
                isActive(i, 'Import')
                  ? finishShipment()
                  : openConfirm(true, 'Import', i)
              "
            >
              <template v-if="isActive(i, 'Import')">
                <span class="text-xs">Finalizar</span>
                <span>Importação</span>
              </template>
              <template v-else>
                <span class="text-xs">Importar</span>
                <span
                  >{{ theme.currency }}{{ formatNumber(shipment.Import) }}</span
                >
              </template>
            </button>
            <button
              v-if="settings.permissions.Replenishment.Export"
              class="h-14 flex flex-col items-center justify-center disabled:bg-white/10 disabled:text-white/50 rounded-md py-2 px-4 transition-colors tracking-widest"
              :class="
                isActive(i, 'Export')
                  ? 'bg-red-500/20 text-red-500 hover:bg-red-500 hover:text-white'
                  : 'bg-amber-500/20 text-amber-500 hover:bg-amber-500 hover:text-white'
              "
              :disabled="!(!active || isActive(i, 'Export'))"
              @click="
                isActive(i, 'Export')
                  ? finishShipment()
                  : openConfirm(true, 'Export', i)
              "
            >
              <template v-if="isActive(i, 'Export')">
                <span class="text-xs">Finalizar</span>
                <span>Exportação</span>
              </template>
              <template v-else>
                <span class="text-xs">Exportar</span>
                <span
                  >{{ theme.currency }}{{ formatNumber(shipment.Export) }}</span
                >
              </template>
            </button>
          </div>
        </Card>
      </template>
    </div>

    <Dialog
      :show="showConfirm && !!selectedShipment"
      :title="`Confirmação de ${selectedMode == 'Import' ? 'importação' : 'exportação'}`"
      :icon="Question"
      confirm-text="Confirmar"
      :loading="loadingConfirm"
      @close="openConfirm(false)"
      @confirm="startShipment"
    >
      <p v-if="selectedShipment" class="text-white/50 text-center">
        Você deseja {{ selectedMode == "Import" ? "importar" : "exportar" }}
        {{ selectedShipment.Amount }} litros por
        <span class="text-white font-semibold"
          >{{ theme.currency
          }}{{
            formatNumber(
              selectedShipment[selectedMode == "Import" ? "Import" : "Export"],
            )
          }}</span
        >?
      </p>
    </Dialog>
  </div>
</template>
