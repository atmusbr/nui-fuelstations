<script setup>
import { ref, markRaw, watch, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useSettingsStore } from "@stores/settings";
import fetchNui from "@utils/fetchNui";
import PageTitle from "@components/PageTitle.vue";
import Container from "@components/Container.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import Button from "@components/Button.vue";
import Select from "@components/Select.vue";
import Permissions from "@icons/Permissions.vue";
import Stock from "@icons/Stock.vue";
import Replenishment from "@icons/Replenishment.vue";
import Jobs from "@icons/Jobs.vue";
import Bank from "@icons/Bank.vue";
import Upgrades from "@icons/Upgrades.vue";
import Employees from "@icons/Employees.vue";

const router = useRouter();
const settings = useSettingsStore();
const selectedRole = ref("");
const loading = ref(true);
const saving = ref(false);
const permissionsData = ref({});
const categories = ref([
  { label: "Estoque", icon: markRaw(Stock), items: [
    { name: "Stock.View", label: "Ver estoque", description: "Permite consultar o estoque atual", enabled: false },
    { name: "Stock.Edit", label: "Editar estoque", description: "Permite alterar o preço e os limites do estoque", enabled: false },
  ] },
  { label: "Reabastecimento", icon: markRaw(Replenishment), items: [
    { name: "Replenishment.View", label: "Ver reabastecimentos", description: "Permite consultar os reabastecimentos", enabled: false },
    { name: "Replenishment.Import", label: "Importar combustível", description: "Permite iniciar cargas de combustível", enabled: false },
    { name: "Replenishment.Export", label: "Exportar combustível", description: "Permite exportar combustível", enabled: false },
  ] },
  { label: "Ofertas de emprego", icon: markRaw(Jobs), items: [
    { name: "OfferJobs.View", label: "Ver ofertas", description: "Permite consultar as ofertas de emprego", enabled: false },
    { name: "OfferJobs.Create", label: "Criar ofertas", description: "Permite criar novas ofertas", enabled: false },
    { name: "OfferJobs.Edit", label: "Editar ofertas", description: "Permite editar ofertas existentes", enabled: false },
    { name: "OfferJobs.Destroy", label: "Excluir ofertas", description: "Permite excluir ofertas", enabled: false },
  ] },
  { label: "Banco", icon: markRaw(Bank), items: [
    { name: "Bank.View", label: "Ver saldo", description: "Permite consultar o saldo do posto", enabled: false },
    { name: "Bank.Deposit", label: "Depositar fundos", description: "Permite depositar fundos", enabled: false },
    { name: "Bank.Withdraw", label: "Sacar fundos", description: "Permite sacar fundos", enabled: false },
    { name: "Bank.Transfer", label: "Transferir fundos", description: "Permite transferir fundos", enabled: false },
  ] },
  { label: "Gestão", icon: markRaw(Upgrades), items: [
    { name: "Update", label: "Editar posto", description: "Permite alterar as informações do posto", enabled: false },
    { name: "Upgrades", label: "Gerenciar melhorias", description: "Permite comprar melhorias para o posto", enabled: false },
  ] },
  { label: "Funcionários", icon: markRaw(Employees), items: [
    { name: "Employees.View", label: "Ver funcionários", description: "Permite consultar a equipe do posto", enabled: false },
    { name: "Employees.Create", label: "Adicionar funcionários", description: "Permite convidar novos funcionários", enabled: false },
    { name: "Employees.Edit", label: "Trocar cargo", description: "Permite alterar o cargo de um funcionário", enabled: false },
    { name: "Employees.Dismiss", label: "Demitir funcionários", description: "Permite remover funcionários do posto", enabled: false },
  ] },
]);

watch(selectedRole, (role) => {
  if (!role) return;
  categories.value.forEach((category) => category.items.forEach((item) => {
    if (permissionsData.value[role]) {
      const parts = item.name.split(".");
      const data = permissionsData.value[role];
      if (parts.length === 1) {
        const key = parts[0];
        item.enabled = (key && key in data && data[key]) || false;
      } else if (parts.length === 2) {
        const [parent, child] = parts;
        if (!parent || !child) return void (item.enabled = false);
        const branch = data[parent];
        item.enabled = (branch && typeof branch === "object" && child in branch && branch[child]) || false;
      } else item.enabled = false;
    } else item.enabled = false;
  }));
});

const toggle = (categoryIndex, itemIndex) => {
  if (categories.value[categoryIndex] && categories.value[categoryIndex].items[itemIndex]) {
    const enabled = !categories.value[categoryIndex].items[itemIndex].enabled;
    categories.value[categoryIndex].items[itemIndex].enabled = enabled;
    const parts = categories.value[categoryIndex].items[itemIndex].name.split(".");
    const data = permissionsData.value[selectedRole.value];
    if (data)
      if (parts.length === 1) {
        const key = parts[0];
        if (key) data[key] = enabled;
      } else if (parts.length === 2) {
        const [parent, child] = parts;
        if (parent && child) {
          const branch = data[parent];
          if (branch && typeof branch === "object") branch[child] = enabled;
        }
      }
  }
};

const save = () => {
  saving.value = true;
  const out = {};
  if (settings.hierarchy) settings.hierarchy.forEach((_, index) => {
    const role = (index + 1).toString();
    out[role] = permissionsData.value[role] || {
      Update: false,
      Stock: { View: false, Edit: false },
      Replenishment: { View: false, Import: false, Export: false },
      OfferJobs: { View: false, Create: false, Edit: false, Destroy: false },
      Bank: { View: false, Deposit: false, Withdraw: false, Transfer: false },
      Upgrades: false,
      Employees: { View: false, Create: false, Edit: false, Dismiss: false },
    };
  });
  fetchNui("SavePermissions", { Permissions: out }).finally(() => (saving.value = false));
};

onMounted(() => {
  loading.value = true;
  if (settings.player.Level !== 1) return router.push({ name: "Home" });
  fetchNui("Permissions").then((res) => {
    if (res) permissionsData.value = res;
  }).finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle :icon="Permissions" title="Permissões" description="Gerencie as permissões dos membros da organização, o que cada um pode ou não fazer." />
    <Loading v-if="loading" text="Buscando permissões no sistema..." />
    <template v-else>
      <Select label="Cargo" :options="settings.hierarchyOptions.slice(1)" :sort="() => 1" hide-search v-model="selectedRole" />
      <template v-if="selectedRole">
        <div class="flex-1 overflow-hidden overflow-y-auto scrollbar-hide space-y-4">
          <Container v-for="(category, categoryIndex) in categories" :key="`category-${categoryIndex}`" class="p-4">
            <div class="font-light flex items-center gap-2 mb-4 pb-4 border-b border-white/10">
              <component :is="category.icon" class="size-5 min-w-5 text-main" />
              <p class="font-medium">{{ category.label }}</p>
            </div>
            <div class="grid grid-cols-4 auto-rows-min gap-4">
              <Container v-for="(item, itemIndex) in category.items" :key="itemIndex" class="p-4 flex items-center justify-between gap-4">
                <div class="font-light"><p class="text-sm">{{ item.label }}</p><p class="text-xs text-white/50">{{ item.description }}</p></div>
                <label class="relative inline-block w-11 h-6 min-w-11 cursor-pointer" @click="toggle(categoryIndex, itemIndex)">
                  <span :class="['absolute inset-0 transition-colors duration-200 ease-in-out rounded-full', item.enabled ? 'bg-main' : 'bg-white/20']"></span>
                  <span :class="['absolute top-1/2 start-0.5 -translate-y-1/2 size-5 rounded-full shadow-xs transition duration-200 ease-in-out', item.enabled ? 'translate-x-full bg-mainText' : 'bg-main']"></span>
                </label>
              </Container>
            </div>
          </Container>
        </div>
        <Button label="Salvar alterações" @click="save" :disabled="saving" />
      </template>
      <Empty v-else text="Selecione um cargo acima para editar as permissões." />
    </template>
  </div>
</template>
