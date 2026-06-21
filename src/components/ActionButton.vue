<script setup>
import { theme } from "@stores/theme";
import { vTooltip } from "@/directives/tooltip";
import Eye from "@icons/Eye";
import Edit from "@icons/Edit";
import Trash from "@icons/Trash";

const props = defineProps({
  type: { type: String, required: true },
  icon: { type: [Object, Function], required: false },
  to: { type: String, required: false },
  params: { type: Object, required: false },
  tooltip: { type: [String, Object], required: false },
  disabled: { type: Boolean, default: false },
});

let iconView = Eye;
let iconClasses =
  "bg-amber-500/20 text-amber-500 hover:bg-amber-500 hover:text-white";
let iconTooltip = "Mais detalhes";

switch (props.type) {
  case "primary":
    iconView = Eye;
    iconClasses = theme.value.grayscale
      ? "bg-white/20 text-white hover:bg-white hover:text-from"
      : "bg-main/20 text-main hover:bg-main hover:text-mainText";
    iconTooltip = "Mais detalhes";
    break;
  case "secondary":
    iconView = Eye;
    iconClasses =
      "bg-indigo-500/20 text-indigo-500 hover:bg-indigo-500 hover:text-white";
    iconTooltip = "Mais detalhes";
    break;
  case "show":
    iconView = Eye;
    iconClasses =
      "bg-amber-500/20 text-amber-500 hover:bg-amber-500 hover:text-white";
    iconTooltip = "Mais detalhes";
    break;
  case "edit":
    iconView = Edit;
    iconClasses =
      "bg-green-500/20 text-green-500 hover:bg-green-500 hover:text-white";
    iconTooltip = "Editar";
    break;
  case "destroy":
    iconView = Trash;
    iconClasses =
      "bg-red-500/20 text-red-500 hover:bg-red-500 hover:text-white";
    iconTooltip = "Remover";
    break;
}
</script>

<template>
  <component
    :is="to ? 'router-link' : 'button'"
    v-tooltip="tooltip || iconTooltip"
    :to="to ? { name: to, params } : undefined"
    class="w-7 h-7 min-w-7 rounded-md flex items-center justify-center transition-colors disabled:bg-white/10 disabled:text-white/30 disabled:hover:bg-white/15 disabled:cursor-not-allowed"
    :class="iconClasses"
    :disabled="disabled"
  >
    <component :is="props.icon || iconView" class="size-4" />
  </component>
</template>
