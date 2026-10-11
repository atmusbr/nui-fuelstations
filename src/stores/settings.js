import { defineStore } from "pinia";
import { ref, computed } from "vue";
import fetchNui from "@utils/fetchNui";

export const useSettingsStore = defineStore("settings", () => {
  const display = ref(false);
  const maxGroup = ref(0);
  const hierarchy = ref([]);
  const player = ref({
    Name: "",
    Level: 0,
    Avatar: "",
    Passport: 0,
  });
  const permissions = ref({
    Update: false,
    Stock: { View: false, Edit: false },
    Replenishment: { View: false, Import: false, Export: false },
    OfferJobs: { View: false, Create: false, Edit: false, Destroy: false },
    Bank: { View: false, Deposit: false, Withdraw: false, Transfer: false },
    Upgrades: false,
    Employees: { View: false, Create: false, Edit: false, Dismiss: false },
  });
  const hierarchyOptions = computed(() =>
    hierarchy.value.map((label, index) => ({
      Label: label,
      Value: (index + 1).toString(),
    })),
  );

  const close = () => {
    fetchNui("Close");
    display.value = false;
  };

  return {
    display,
    maxGroup,
    hierarchy,
    hierarchyOptions,
    player,
    permissions,
    close,
  };
});
