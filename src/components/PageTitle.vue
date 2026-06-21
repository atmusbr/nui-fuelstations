<script setup>
import { theme } from "@stores/theme";
import Left from "@icons/Left";

defineProps({
  title: { type: String, required: true },
  description: { type: String, required: false },
  icon: { required: true },
  back: { type: [String, null], default: null },
  params: { type: Object, required: false },
});
</script>

<template>
  <div class="flex items-center justify-between gap-2">
    <div class="flex flex-col gap-2">
      <div class="flex items-center gap-4">
        <component
          :is="icon"
          class="w-6 h-6 min-w-6 min-h-6"
          :class="theme.grayscale ? 'text-white/30' : 'text-main'"
        />
        <h1 class="text-xl font-semibold">{{ title }}</h1>
      </div>
      <p class="text-white/50">{{ description }}</p>
    </div>
    <slot v-if="!back" name="append" />
    <router-link
      v-if="back"
      :to="{ name: back, params }"
      class="text-sm rounded-md bg-white/[0.025] ring-1 ring-white/5 text-white/50 py-1 px-2 transition-colors hover:bg-white/5 hover:text-white/75 flex items-center justify-center gap-2"
    >
      <Left class="w-4 h-4 min-w-4 min-h-4" />
      <p>Voltar</p>
    </router-link>
  </div>
</template>
