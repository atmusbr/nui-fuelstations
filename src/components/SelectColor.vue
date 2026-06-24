<script setup>
defineProps({
  color: { type: String, required: false },
});
</script>

<template>
  <div
    class="rounded-full size-3 min-w-3"
    :style="{ backgroundColor: color }"
  ></div>
</template>
