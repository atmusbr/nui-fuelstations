<script setup>
defineProps({
  src: { type: String, required: false },
});
</script>

<template>
  <img class="size-5 min-w-5" :src="src" />
</template>
