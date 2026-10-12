<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { vMaska } from "maska/vue";
import fetchNui from "@utils/fetchNui";
import { formatNumber } from "@utils/formatNumber";
import formattedDate from "@utils/formattedDate";
import { theme } from "@stores/theme";
import { useSettingsStore } from "@stores/settings";
import { notify } from "@stores/notifications";
import PageTitle from "@components/PageTitle";
import Card from "@components/Card";
import Loading from "@components/Loading";
import Empty from "@components/Empty";
import ButtonNew from "@components/ButtonNew";
import Dialog from "@components/Dialog";
import Input from "@components/Input";
import Bank from "@icons/Bank";
import Deposit from "@icons/Deposit";
import Withdraw from "@icons/Withdraw";
import Transfer from "@icons/Transfer";
import Fuel from "@icons/Fuel";
import Upgrades from "@icons/Upgrades";
import Replenishment from "@icons/Replenishment";

const router = useRouter();
const settings = useSettingsStore();

const loading = ref(true);
const balance = ref(0);
const historical = ref([]);

const sortedHistorical = computed(() =>
  [...historical.value].sort((a, b) => b.Date - a.Date),
);

const typeHistorical = (type, mode) => {
  switch (type) {
    case "Deposit":
      if (mode == "icon") return Deposit;
      if (mode == "classBg") return "bg-green-500/20";
      if (mode == "classText") return "text-green-500";
      if (mode == "text") return "depositou";
      break;
    case "Withdraw":
      if (mode == "icon") return Withdraw;
      if (mode == "classBg") return "bg-red-500/20";
      if (mode == "classText") return "text-red-500";
      if (mode == "text") return "sacou";
      break;
    case "Transfer":
      if (mode == "icon") return Transfer;
      if (mode == "classBg") return "bg-amber-500/20";
      if (mode == "classText") return "text-amber-500";
      if (mode == "text") return "transferiu para";
      break;
    case "Fuel":
      if (mode == "icon") return Fuel;
      if (mode == "classBg") return "bg-white/10";
      if (mode == "classText") return "text-white";
      if (mode == "text") return "abasteceu o veículo";
      break;
    case "Upgrade":
      if (mode == "icon") return Upgrades;
      if (mode == "classBg") return "bg-white/10";
      if (mode == "classText") return "text-white";
      if (mode == "text") return "fez uma melhoria em";
      break;
    case "Import":
      if (mode == "icon") return Replenishment;
      if (mode == "classBg") return "bg-red-500/20";
      if (mode == "classText") return "text-red-500";
      if (mode == "text") return "importou";
      break;
    case "Export":
      if (mode == "icon") return Replenishment;
      if (mode == "classBg") return "bg-green-500/20";
      if (mode == "classText") return "text-green-500";
      if (mode == "text") return "exportou";
      break;
    case "Job":
      if (mode == "icon") return Replenishment;
      if (mode == "classBg") return "bg-red-500/20";
      if (mode == "classText") return "text-red-500";
      if (mode == "text") return "concluiu uma entrega de";
      break;
  }
};

// Depósito
const depositValue = ref("");
const showDeposit = ref(false);
const loadingDeposit = ref(false);
const depositInputRef = ref(null);
const openDeposit = (value) => {
  if (value) {
    depositValue.value = "";
    loadingDeposit.value = false;
    setTimeout(() => depositInputRef.value?.focus(), 100);
  }
  showDeposit.value = value;
};
const confirmDeposit = () => {
  if (
    !depositValue.value ||
    parseInt(depositValue.value) <= 0 ||
    isNaN(parseInt(depositValue.value))
  )
    return;
  loadingDeposit.value = true;
  fetchNui("DepositBank", { Value: parseInt(depositValue.value) })
    .then((ok) => {
      if (ok) {
        historical.value.push({
          Type: "Deposit",
          Player: {
            Passport: settings.player.Passport,
            Name: settings.player.Name,
          },
          Value: parseInt(depositValue.value),
          Date: Math.floor(Date.now() / 1000),
        });
        balance.value += parseInt(depositValue.value);
      }
    })
    .finally(() => openDeposit(false));
};

// Saque
const withdrawValue = ref("");
const showWithdraw = ref(false);
const loadingWithdraw = ref(false);
const withdrawInputRef = ref(null);
const openWithdraw = (value) => {
  if (value) {
    withdrawValue.value = "";
    loadingWithdraw.value = false;
    setTimeout(() => withdrawInputRef.value?.focus(), 100);
  }
  showWithdraw.value = value;
};
const confirmWithdraw = () => {
  if (
    !withdrawValue.value ||
    parseInt(withdrawValue.value) <= 0 ||
    isNaN(parseInt(withdrawValue.value))
  )
    return;
  if (parseInt(withdrawValue.value) > balance.value)
    return notify({
      type: "vermelho",
      title: "Erro",
      text: "Saldo insuficiente.",
    });
  loadingWithdraw.value = true;
  fetchNui("WithdrawBank", { Value: parseInt(withdrawValue.value) })
    .then((ok) => {
      if (ok) {
        historical.value.push({
          Type: "Withdraw",
          Player: {
            Passport: settings.player.Passport,
            Name: settings.player.Name,
          },
          Value: parseInt(withdrawValue.value),
          Date: Math.floor(Date.now() / 1000),
        });
        balance.value -= parseInt(withdrawValue.value);
      }
    })
    .finally(() => openWithdraw(false));
};

// Transferência
const transferPassport = ref("");
const transferValue = ref("");
const showTransfer = ref(false);
const loadingTransfer = ref(false);
const transferInputRef = ref(null);
const openTransfer = (value) => {
  if (value) {
    transferPassport.value = "";
    transferValue.value = "";
    loadingTransfer.value = false;
    setTimeout(() => transferInputRef.value?.focus(), 100);
  }
  showTransfer.value = value;
};
const confirmTransfer = () => {
  if (
    !transferPassport.value ||
    parseInt(transferPassport.value) <= 0 ||
    isNaN(parseInt(transferPassport.value)) ||
    !transferValue.value ||
    parseInt(transferValue.value) <= 0 ||
    isNaN(parseInt(transferValue.value))
  )
    return;
  if (parseInt(transferValue.value) > balance.value)
    return notify({
      type: "vermelho",
      title: "Erro",
      text: "Saldo insuficiente.",
    });
  loadingTransfer.value = true;
  fetchNui("TransferBank", {
    Passport: parseInt(transferPassport.value),
    Value: parseInt(transferValue.value),
  })
    .then((to) => {
      if (to) {
        historical.value.push({
          Type: "Transfer",
          Player: {
            Passport: settings.player.Passport,
            Name: settings.player.Name,
          },
          To: to,
          Value: parseInt(transferValue.value),
          Date: Math.floor(Date.now() / 1000),
        });
        balance.value -= parseInt(transferValue.value);
      }
    })
    .finally(() => openTransfer(false));
};

onMounted(() => {
  loading.value = true;
  if (!settings.permissions.Bank.View) return router.push({ name: "Home" });
  fetchNui("Bank")
    .then((data) => {
      if (!data) return;
      const { Balance, Historical } = data;
      balance.value = Balance;
      historical.value = Historical;
    })
    .finally(() => (loading.value = false));
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Bank"
      title="Banco"
      description="Acompanhe o saldo do seu posto de combustível e registre todas as transações financeiras em um só lugar."
    />
    <div class="flex-1 flex flex-col overflow-hidden gap-6">
      <Card class="py-4 px-6 flex items-center justify-between">
        <div class="space-y-1">
          <p class="text-white/50">Saldo disponível</p>
          <h2 class="text-4xl font-semibold">
            {{ theme.currency }}{{ formatNumber(balance) }}
          </h2>
        </div>
        <div class="flex items-center gap-2">
          <ButtonNew
            text="Depósito"
            :icon="Deposit"
            @click="openDeposit(true)"
          />
          <ButtonNew
            text="Saque"
            :icon="Withdraw"
            @click="openWithdraw(true)"
          />
          <ButtonNew
            text="Transferência"
            :icon="Transfer"
            @click="openTransfer(true)"
          />
        </div>
      </Card>
      <Card class="flex-1 py-4 px-6 flex flex-col gap-2 overflow-hidden">
        <h2 class="text-xl font-semibold">Histórico</h2>
        <Loading v-if="loading" text="Buscando histórico no sistema." />
        <Empty
          v-else-if="historical.length <= 0"
          text="Não há nenhum histórico de transação."
        />
        <div v-else class="flex-1 space-y-2 overflow-y-auto scrollbar-hide">
          <div
            v-for="(historic, i) in sortedHistorical"
            :key="i"
            class="flex items-center justify-between gap-2 border-b border-b-white/15 border-dashed pb-2 last:pb-0 last:border-b-0"
          >
            <div class="flex items-center gap-2">
              <div
                class="rounded-md w-8 h-8 min-w-8 flex items-center justify-center"
                :class="typeHistorical(historic.Type, 'classBg')"
              >
                <component
                  :is="typeHistorical(historic.Type, 'icon')"
                  class="w-5 h-5"
                  :class="typeHistorical(historic.Type, 'classText')"
                />
              </div>
              <div>
                <p class="text-white/80 text-sm">
                  <span
                    class="bg-white/[0.025] ring-1 ring-white/5 rounded px-1 text-white/50 text-xs mr-1"
                    >#{{ historic.Player.Passport }}</span
                  >{{ historic.Player.Name }}
                  <span class="text-white/50">{{
                    typeHistorical(historic.Type, "text")
                  }}</span>
                  <span v-if="historic.Type == 'Transfer'">
                    <span
                      class="bg-white/[0.025] ring-1 ring-white/5 rounded px-1 text-white/50 text-xs mx-1"
                      >#{{ historic.To.Passport }}</span
                    >{{ historic.To.Name }}
                  </span>
                  <span
                    v-if="
                      historic.Type == 'Import' ||
                      historic.Type == 'Export' ||
                      historic.Type == 'Job'
                    "
                    class="ml-1"
                    >{{ formatNumber(historic.Amount) }} litro{{
                      historic.Amount != 1 ? "s" : ""
                    }}
                    de combustível</span
                  >
                  <span v-if="historic.Type == 'Upgrade'"
                    >{{ historic.Upgrade }} para o nível
                    {{ historic.Level }}</span
                  >
                </p>
                <p class="text-white/30 text-xs">{{
                  formattedDate(historic.Date)
                }}</p>
              </div>
            </div>
            <p class="whitespace-nowrap">
              {{
                ["Deposit", "Fuel", "Export"].includes(historic.Type)
                  ? "+"
                  : "-"
              }}
              {{ theme.currency }}{{ formatNumber(historic.Value) }}
            </p>
          </div>
        </div>
      </Card>
    </div>

    <Dialog
      :show="showDeposit && settings.permissions.Bank.Deposit"
      title="Depósito"
      :icon="Deposit"
      confirm-text="Depositar"
      :loading="loadingDeposit"
      @close="openDeposit(false)"
      @confirm="confirmDeposit"
    >
      <Input
        ref="depositInputRef"
        v-model="depositValue"
        v-maska="'###################'"
        label="Valor"
        placeholder="Digite o valor desejado"
        :disabled="loadingDeposit"
      />
    </Dialog>

    <Dialog
      :show="showWithdraw && settings.permissions.Bank.Withdraw"
      title="Saque"
      :icon="Withdraw"
      confirm-text="Sacar"
      :loading="loadingWithdraw"
      @close="openWithdraw(false)"
      @confirm="confirmWithdraw"
    >
      <Input
        ref="withdrawInputRef"
        v-model="withdrawValue"
        v-maska="'###################'"
        label="Valor"
        placeholder="Digite o valor desejado"
        :disabled="loadingWithdraw"
      />
    </Dialog>

    <Dialog
      :show="showTransfer && settings.permissions.Bank.Transfer"
      title="Transferência"
      :icon="Transfer"
      confirm-text="Transferir"
      :loading="loadingTransfer"
      @close="openTransfer(false)"
      @confirm="confirmTransfer"
    >
      <Input
        ref="transferInputRef"
        v-model="transferPassport"
        v-maska="'###################'"
        label="Passaporte"
        placeholder="Digite o passaporte para quem deseja transferir"
        :disabled="loadingTransfer"
      />
      <Input
        v-model="transferValue"
        v-maska="'###################'"
        class="mt-4"
        label="Valor"
        placeholder="Digite o valor desejado"
        :disabled="loadingTransfer"
      />
    </Dialog>
  </div>
</template>
