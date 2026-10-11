<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { vMaska } from "maska/vue";
import fetchNui from "@utils/fetchNui";
import { theme } from "@stores/theme";
import { useSettingsStore } from "@stores/settings";
import PageTitle from "@components/PageTitle";
import Card from "@components/Card";
import Container from "@components/Container";
import Loading from "@components/Loading";
import Empty from "@components/Empty";
import ButtonNew from "@components/ButtonNew";
import Dialog from "@components/Dialog";
import Input from "@components/Input";
import ActionButton from "@components/ActionButton";
import Employees from "@icons/Employees";
import Crown from "@icons/Crown";
import ArrowUp from "@icons/ArrowUp";
import ArrowDown from "@icons/ArrowDown";
import X from "@icons/X";
import Plus from "@icons/Plus";
import Search from "@icons/Search";
import ChevronDown from "@icons/ChevronDown";
import Dropdown from "@components/Dropdown";

const router = useRouter();
const settings = useSettingsStore();

const loading = ref(true);
const loadingInvite = ref(false);
const loadingDismiss = ref(false);
const targetPassport = ref(0);
const employees = ref([]);
const invitePassport = ref("");
const inviteInputRef = ref(null);
const search = ref("");
const filterHierarchy = ref(null);

const target = computed(() =>
  employees.value.find((e) => e.Passport == targetPassport.value),
);

const filteredEmployees = computed(() =>
  employees.value
    .filter((employee) => {
      const query = search.value.toLowerCase();
      const matchesSearch =
        !search.value ||
        employee.Name.toLowerCase().includes(query) ||
        employee.Passport.toString().includes(search.value);
      const matchesHierarchy =
        !filterHierarchy.value ||
        settings.hierarchy[employee.Hierarchy - 1] === filterHierarchy.value;

      return matchesSearch && matchesHierarchy;
    })
    .sort(
      (a, b) => a.Hierarchy - b.Hierarchy || a.Passport - b.Passport,
    ),
);

const canDemote = (passport, hierarchy) =>
  settings.permissions.Employees.Edit &&
  settings.player.Passport != passport &&
  settings.player.Level < hierarchy &&
  hierarchy < settings.hierarchy.length;

const canDismiss = (passport, hierarchy) =>
  settings.permissions.Employees.Dismiss &&
  settings.player.Passport != passport &&
  hierarchy > settings.player.Level;

// Convidar
const showInvite = ref(false);
const openInvite = (value) => {
  if (value) {
    loadingInvite.value = false;
    invitePassport.value = "";
    setTimeout(() => inviteInputRef.value?.focus(), 100);
  }
  showInvite.value = value;
};
const confirmInvite = () => {
  if (!invitePassport.value) return;
  loadingInvite.value = true;
  fetchNui("InviteEmployee", {
    Passport: parseInt(invitePassport.value),
  }).finally(() => openInvite(false));
};

// Demitir
const showDismiss = ref(false);
const openDismiss = (value, passport) => {
  if (value && passport) {
    loadingDismiss.value = false;
    targetPassport.value = passport;
  }
  showDismiss.value = value;
};
const confirmDismiss = () => {
  if (loadingDismiss.value) return;
  loadingDismiss.value = true;
  fetchNui("DismissEmployee", { Passport: targetPassport.value })
    .then((ok) => {
      if (!ok) return;
      const i = employees.value.findIndex(
        (e) => e.Passport == targetPassport.value,
      );
      if (i > -1) employees.value.splice(i, 1);
    })
    .finally(() => openDismiss(false));
};

const hierarchyEmployee = (passport, mode) => {
  fetchNui("HierarchyEmployee", { Passport: passport, Mode: mode }).then(
    (ok) => {
      if (!ok) return;
      const emp = employees.value.find((e) => e.Passport == passport);
      if (emp) mode == "Promote" ? emp.Hierarchy-- : emp.Hierarchy++;
    },
  );
};

// Transferir posse
const loadingTransfer = ref(false);
const showTransfer = ref(false);
const openTransfer = (value, passport) => {
  if (value && passport) {
    loadingTransfer.value = false;
    targetPassport.value = passport;
  }
  showTransfer.value = value;
};
const confirmTransfer = () => {
  if (loadingTransfer.value) return;
  loadingTransfer.value = true;
  fetchNui("TransferOwnership", { Passport: targetPassport.value })
    .then((ok) => {
      if (ok) settings.close();
    })
    .finally(() => openTransfer(false));
};

onMounted(() => {
  if (!settings.permissions.Employees.View)
    return router.push({ name: "Home" });
  loading.value = true;
  fetchNui("Employees")
    .then((data) => {
      if (data) employees.value = data;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Employees"
      title="Funcionários"
      description="Visualize a lista de funcionários do posto e acompanhe quem faz parte da equipe."
    >
      <template #append>
        <div class="flex items-center gap-2">
          <Card class="py-1.5 px-3 text-sm whitespace-nowrap">
            {{ employees.length
            }}<span class="text-white/50"> / {{ settings.maxGroup }}</span>
          </Card>
          <ButtonNew
            v-if="settings.permissions.Employees.Create"
            text="Adicionar"
            @click="openInvite(true)"
          />
        </div>
      </template>
    </PageTitle>
    <div class="flex-1 flex flex-col overflow-hidden">
      <Loading v-if="loading" text="Buscando funcionários no sistema." />
      <Empty
        v-else-if="employees.length <= 0"
        text="Nenhum funcionário encontrado."
      />
      <template v-else>
        <div class="flex items-center gap-4 mb-4">
          <div class="relative flex-1">
            <Search
              class="absolute top-1/2 right-4 -translate-y-1/2 size-4 text-white/50 pointer-events-none"
            />
            <input
              type="text"
              :class="[
                'relative z-10 w-full bg-white/[0.025] ring-1 ring-white/5 rounded-md py-2 pl-4 pr-12 transition',
                theme.grayscale ? 'focus:ring-white' : 'focus:ring-main',
              ]"
              placeholder="Pesquisar por nome ou passaporte..."
              v-model="search"
            />
          </div>
          <div class="flex items-center gap-2">
            <p class="text-white/50 text-sm whitespace-nowrap">
              Filtrar cargos:
            </p>
            <Dropdown>
              <template #trigger="{ isOpen }">
                <Container
                  :class="[
                    'w-52 flex items-center transition py-2 px-4',
                    isOpen
                      ? theme.grayscale
                        ? '!ring-white'
                        : '!ring-main'
                      : '',
                  ]"
                >
                  <p class="flex-1 truncate">{{ filterHierarchy || "Todos" }}</p>
                  <ChevronDown class="text-white/50 size-4 min-w-4" />
                </Container>
              </template>
              <template #content="{ close }">
                <div
                  class="bg-from ring-1 p-2 ring-white/5 after:absolute after:top-0 after:left-0 after:w-full after:h-full after:bg-white/[0.025] after:z-0 space-y-0.5 rounded-lg mt-1 max-h-64 overflow-hidden overflow-y-auto scrollbar-hide"
                >
                  <button
                    :class="[
                      'relative z-10 w-full text-left rounded py-1.5 px-3 cursor-pointer ring-1 transition',
                      filterHierarchy
                        ? theme.grayscale
                          ? 'text-white/50 ring-transparent hover:bg-white/10 hover:ring-white/50 hover:text-white'
                          : 'text-white/50 ring-transparent hover:bg-main/10 hover:ring-main/50 hover:text-white'
                        : theme.grayscale
                          ? 'bg-white text-from ring-white'
                          : 'bg-main text-mainText ring-main',
                    ]"
                    @click="
                      () => {
                        close();
                        filterHierarchy = null;
                      }
                    "
                  >
                    Todos
                  </button>
                  <button
                    v-for="(hierarchy, index) in settings.hierarchy"
                    :key="`hierarchy-${index}`"
                    :class="[
                      'relative z-10 w-full text-left rounded py-1.5 px-3 cursor-pointer ring-1 truncate transition',
                      filterHierarchy === hierarchy
                        ? theme.grayscale
                          ? 'bg-white text-from ring-white'
                          : 'bg-main text-mainText ring-main'
                        : theme.grayscale
                          ? 'text-white/50 ring-transparent hover:bg-white/10 hover:ring-white/50 hover:text-white'
                          : 'text-white/50 ring-transparent hover:bg-main/10 hover:ring-main/50 hover:text-white',
                    ]"
                    @click="
                      () => {
                        close();
                        filterHierarchy = hierarchy;
                      }
                    "
                  >
                    {{ hierarchy }}
                  </button>
                </div>
              </template>
            </Dropdown>
          </div>
        </div>
        <div class="flex items-center w-full text-white/50">
          <div class="p-3 text-center w-[12%] min-w-[12%]">Passaporte</div>
          <div class="p-3 text-left flex-1">Nome</div>
          <div class="p-3 text-center w-[20%] min-w-[20%]">Cargo</div>
          <div class="p-3 text-center w-[20%] min-w-[20%]">Atividade</div>
          <div class="p-3 text-center w-[14%] min-w-[14%]">Ações</div>
        </div>
        <Empty
          v-if="filteredEmployees.length <= 0"
          text="Nenhum funcionário encontrado."
        />
        <div
          v-else
          class="flex-1 flex flex-col gap-1 overflow-hidden overflow-y-auto scrollbar-hide"
        >
          <div
            v-for="(employee, i) in filteredEmployees"
            :key="i"
            class="flex items-center w-full odd:bg-white/5 odd:rounded-md"
          >
            <div class="p-3 text-center w-[12%] min-w-[12%] truncate">{{
              employee.Passport
            }}</div>
            <div class="p-3 text-left flex-1 truncate">{{ employee.Name }}</div>
            <div class="p-3 text-center w-[20%] min-w-[20%] truncate">{{
              settings.hierarchy[employee.Hierarchy - 1]
            }}</div>
            <div class="p-3 text-center w-[20%] min-w-[20%] truncate">{{
              employee.Status
            }}</div>
            <div
              class="p-3 text-center w-[14%] min-w-[14%] truncate flex items-center justify-center gap-1.5"
            >
              <ActionButton
                v-if="settings.player.Level === 1"
                type="primary"
                tooltip="Transferir Posse"
                :icon="Crown"
                :disabled="employee.Passport === settings.player.Passport"
                @click="openTransfer(true, employee.Passport)"
              />
              <ActionButton
                type="edit"
                tooltip="Promover"
                :icon="ArrowUp"
                :disabled="
                  !(
                    settings.permissions.Employees.Edit &&
                    settings.player.Passport != employee.Passport &&
                    employee.Hierarchy > settings.player.Level + 1
                  )
                "
                @click="hierarchyEmployee(employee.Passport, 'Promote')"
              />
              <ActionButton
                type="show"
                tooltip="Rebaixar"
                :icon="ArrowDown"
                :disabled="!canDemote(employee.Passport, employee.Hierarchy)"
                @click="hierarchyEmployee(employee.Passport, 'Demote')"
              />
              <ActionButton
                type="destroy"
                tooltip="Demitir"
                :icon="X"
                :disabled="!canDismiss(employee.Passport, employee.Hierarchy)"
                @click="openDismiss(true, employee.Passport)"
              />
            </div>
          </div>
        </div>
      </template>
    </div>

    <Dialog
      :show="showInvite"
      title="Adicionar funcionário"
      :icon="Plus"
      confirm-text="Adicionar"
      :loading="loadingInvite"
      @close="openInvite(false)"
      @confirm="confirmInvite"
    >
      <Input
        ref="inviteInputRef"
        v-model="invitePassport"
        v-maska="'########'"
        label="Passaporte"
        placeholder="Digite o passaporte"
        :disabled="loadingInvite"
      />
    </Dialog>

    <Dialog
      :show="showDismiss && !!target"
      title="Demitir funcionário"
      :icon="X"
      confirm-text="Sim"
      :loading="loadingDismiss"
      @close="openDismiss(false)"
      @confirm="confirmDismiss"
    >
      <div v-if="target" class="w-full flex flex-col items-center text-center">
        <p class="text-white/50">
          Você tem certeza que deseja demitir
          <strong
            class="font-extrabold"
            :class="theme.grayscale ? 'text-white' : 'text-main'"
            >#{{ target.Passport }} - {{ target.Name }}</strong
          >?
        </p>
      </div>
    </Dialog>

    <Dialog
      :show="
        showTransfer &&
        settings.player.Level === 1 &&
        settings.player.Passport !== target?.Passport
      "
      title="Transferir Posse"
      :icon="Crown"
      confirm-text="Sim"
      :loading="loadingTransfer"
      @close="openTransfer(false)"
      @confirm="confirmTransfer"
    >
      <div v-if="target" class="w-full flex flex-col items-center text-center">
        <p class="text-white/50">
          Você tem certeza que deseja transferir a posse<br />para
          <strong
            class="font-extrabold"
            :class="theme.grayscale ? 'text-white' : 'text-main'"
            >#{{ target.Passport }} - {{ target.Name }}</strong
          >?
        </p>
      </div>
    </Dialog>
  </div>
</template>
