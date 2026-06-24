<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { vMaska } from "maska/vue";
import fetchNui from "@utils/fetchNui";
import { formatNumber } from "@utils/formatNumber";
import { theme } from "@stores/theme";
import { useSettingsStore } from "@stores/settings";
import PageTitle from "@components/PageTitle";
import Loading from "@components/Loading";
import Empty from "@components/Empty";
import ButtonNew from "@components/ButtonNew";
import Dialog from "@components/Dialog";
import Input from "@components/Input";
import ActionButton from "@components/ActionButton";
import Jobs from "@icons/Jobs";
import Edit from "@icons/Edit";
import Plus from "@icons/Plus";
import Trash from "@icons/Trash";

const router = useRouter();
const settings = useSettingsStore();

const loading = ref(true);
const jobs = ref([]);
const editId = ref(null);
const editTarget = computed(() => jobs.value.find((e) => e.Id == editId.value));

const sortedJobs = computed(() =>
  [...jobs.value].sort((a, b) => a.Name.localeCompare(b.Name)),
);

const nameField = ref("");
const amountField = ref("");
const rewardField = ref("");
const amount = computed(() => parseInt(amountField.value.replace(/\D/g, "")));
const reward = computed(() => parseInt(rewardField.value.replace(/\D/g, "")));

const formMode = ref(null);
const loadingForm = ref(false);
const showForm = ref(false);

const openForm = (value, mode, index) => {
  if (value && mode) {
    loadingForm.value = false;
    formMode.value = mode;
    if (mode === "edit" && index !== undefined) {
      editId.value = index;
      if (editTarget.value) {
        nameField.value = editTarget.value.Name;
        amountField.value = editTarget.value.Amount.toString();
        rewardField.value = editTarget.value.Reward.toString();
      }
    } else {
      editId.value = null;
      nameField.value = "";
      amountField.value = "";
      rewardField.value = "";
    }
  }
  showForm.value = value;
};

const confirmForm = () => {
  if (
    loadingForm.value ||
    (formMode.value == "edit" && !editId.value) ||
    !nameField.value ||
    amount.value <= 0 ||
    reward.value <= 0
  )
    return;
  loadingForm.value = true;
  if (formMode.value == "edit") {
    if (!editId.value) return;
    fetchNui("UpdateJob", {
      Id: editId.value + 1,
      Name: nameField.value,
      Amount: amount.value,
      Reward: reward.value,
    })
      .then((ok) => {
        if (!ok) return;
        const i = jobs.value.findIndex((e) => e.Id == editId.value);
        if (i > -1 && jobs.value[i]) {
          jobs.value[i] = {
            ...jobs.value[i],
            Name: nameField.value,
            Amount: amount.value,
            Reward: reward.value,
          };
        }
      })
      .finally(() => openForm(false));
  } else {
    fetchNui("CreateJob", {
      Name: nameField.value,
      Amount: amount.value,
      Reward: reward.value,
    })
      .then((id) => {
        if (id)
          jobs.value.push({
            Id: id,
            Name: nameField.value,
            Amount: amount.value,
            Reward: reward.value,
          });
      })
      .finally(() => openForm(false));
  }
};

const loadingDestroy = ref(false);
const showDestroy = ref(false);
const openDestroy = (value, index) => {
  if (value && index !== undefined) {
    loadingDestroy.value = false;
    editId.value = index;
  }
  showDestroy.value = value;
};
const confirmDestroy = () => {
  if (loadingDestroy.value || typeof editId.value != "number") return;
  loadingDestroy.value = true;
  fetchNui("DestroyJob", { Id: editId.value })
    .then((ok) => {
      if (!ok) return;
      const i = jobs.value.findIndex((e) => e.Id == editId.value);
      if (i > -1 && jobs.value[i]) jobs.value.splice(i, 1);
    })
    .finally(() => openDestroy(false));
};

onMounted(() => {
  loading.value = true;
  if (!settings.permissions.OfferJobs.View)
    return router.push({ name: "Home" });
  fetchNui("OfferJobs")
    .then((data) => {
      if (data) jobs.value = data;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Jobs"
      title="Oferecer empregos"
      description="Cadastre novas vagas e gerencie as oportunidades de trabalho disponíveis no posto."
    >
      <template #append>
        <ButtonNew
          v-if="settings.permissions.OfferJobs.Create"
          text="Novo emprego"
          @click="openForm(true, 'create')"
        />
      </template>
    </PageTitle>
    <div class="flex-1 flex flex-col overflow-hidden">
      <Loading v-if="loading" text="Buscando ofertas empregos no sistema." />
      <Empty
        v-else-if="jobs.length <= 0"
        text="Não há nenhuma oferta de emprego no momento."
      />
      <template v-else>
        <div class="flex items-center w-full text-white/50">
          <div class="p-3 text-left w-[60%] min-w-[60%]">Nome</div>
          <div class="p-3 text-center w-[14%] min-w-[14%]">Litros</div>
          <div class="p-3 text-center w-[14%] min-w-[14%]">Recompensa</div>
          <div class="p-3 text-center w-[12%] min-w-[12%]">Ações</div>
        </div>
        <div
          class="flex-1 flex flex-col gap-1 overflow-hidden overflow-y-auto scrollbar-hide"
        >
          <div
            v-for="job in sortedJobs"
            :key="job.Id"
            class="flex items-center w-full odd:bg-white/5 odd:rounded-md"
          >
            <div class="p-3 text-left w-[60%] min-w-[60%] truncate">{{
              job.Name
            }}</div>
            <div class="p-3 text-center w-[14%] min-w-[14%] truncate">{{
              formatNumber(job.Amount)
            }}</div>
            <div class="p-3 text-center w-[14%] min-w-[14%] truncate"
              >{{ theme.currency }}{{ formatNumber(job.Reward) }}</div
            >
            <div
              class="p-3 text-center w-[12%] min-w-[12%] truncate flex items-center justify-center gap-1.5"
            >
              <template
                v-if="
                  settings.permissions.OfferJobs.Edit ||
                  settings.permissions.OfferJobs.Destroy
                "
              >
                <ActionButton
                  v-if="settings.permissions.OfferJobs.Edit"
                  type="edit"
                  @click="openForm(true, 'edit', job.Id)"
                />
                <ActionButton
                  v-if="settings.permissions.OfferJobs.Destroy"
                  type="destroy"
                  @click="openDestroy(true, job.Id)"
                />
              </template>
              <p v-else>-</p>
            </div>
          </div>
        </div>
      </template>
    </div>

    <Dialog
      :show="
        showForm && (formMode == 'create' || (formMode == 'edit' && editTarget))
      "
      :title="formMode == 'edit' ? 'Editar emprego' : 'Novo emprego'"
      :icon="formMode == 'edit' ? Edit : Plus"
      confirm-text="Confirmar"
      :loading="loadingForm"
      @close="openForm(false)"
      @confirm="confirmForm"
    >
      <div class="space-y-3">
        <Input
          v-model="nameField"
          label="Nome"
          placeholder="Digite o nome do emprego"
          :disabled="loadingForm"
        />
        <Input
          v-model="amountField"
          v-maska="'########'"
          label="Litros"
          placeholder="Digite a quantidade de litros que desaja importar"
          :disabled="loadingForm"
        />
        <Input
          v-model="rewardField"
          v-maska="'########'"
          label="Recompensa"
          placeholder="Digite a recompensa do emprego"
          :disabled="loadingForm"
        />
      </div>
    </Dialog>

    <Dialog
      :show="showDestroy && !!editTarget"
      title="Remover emprego"
      :icon="Trash"
      confirm-text="Confirmar"
      :loading="loadingDestroy"
      @close="openDestroy(false)"
      @confirm="confirmDestroy"
    >
      <p v-if="editTarget" class="text-white/50 text-center">
        Você tem certeza que deseja remover o emprego
        <span class="text-white font-semibold">{{ editTarget.Name }}</span> da
        lista de empregos oferecidos?
      </p>
    </Dialog>
  </div>
</template>
