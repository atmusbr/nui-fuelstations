<script setup>
import { theme } from "@stores/theme";
import Spinner from "@components/Spinner";
import Save from "@icons/Save";
import Edit from "@icons/Edit";

defineProps({
  edit: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
});
</script>

<template>
  <button
    class="cursor-pointer w-full rounded-md p-2 tracking-widest flex items-center justify-center gap-2 transition disabled:cursor-not-allowed"
    :class="
      edit
        ? theme.grayscale
          ? 'bg-white text-from [&:not(:disabled)]:hover:bg-neutral-300 disabled:bg-white/50'
          : 'bg-main text-mainText [&:not(:disabled)]:hover:bg-mainHover disabled:bg-main/50'
        : 'bg-white/15 ' +
          (theme.grayscale
            ? 'hover:bg-white hover:text-from'
            : 'hover:bg-main hover:text-mainText')
    "
    :disabled="loading"
  >
    <component :is="edit ? (loading ? Spinner : Save) : Edit" class="size-4" />
    {{ edit ? (loading ? "Salvando..." : "Salvar") : "Editar" }}
  </button>
</template>
