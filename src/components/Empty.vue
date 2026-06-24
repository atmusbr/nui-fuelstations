<script setup>
import Empty from "@icons/Empty";

defineProps({
  text: { type: String, default: "Nada encontrado." },
});
</script>

<template>
  <div
    class="size-full flex flex-col items-center justify-center gap-4 text-white/50"
  >
    <Empty class="size-10" />
    <p>{{ text }}</p>
  </div>
</template>
