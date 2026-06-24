<script setup>
import { computed } from "vue";
import { theme } from "@stores/theme";
import { formatPercent } from "@utils/formatNumber";

const props = defineProps({
  percentage: { type: Number, default: 0 },
});
const clamped = computed(() => Math.min(100, Math.max(0, props.percentage)));
</script>

<template>
  <div class="size-full flex flex-col justify-end relative">
    <p
      class="absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 mt-12 text-5xl z-10 drop-shadow-light font-extrabold tracking-normal bg-from/30 p-2 rounded-md"
    >
      {{ formatPercent(clamped) }}%
    </p>
    <div
      class="relative"
      :class="theme.grayscale ? 'bg-neutral-100' : 'bg-main'"
      :style="{
        height: clamped == 100 ? `${clamped}%` : `calc(${clamped}% - 1.5rem)`,
      }"
    >
      <svg
        v-if="clamped > 0 && clamped < 100"
        class="waves absolute -top-8 left-0"
        xmlns="http://www.w3.org/2000/svg"
        xmlns:xlink="http://www.w3.org/1999/xlink"
        viewBox="0 24 150 28"
        preserveAspectRatio="none"
        shape-rendering="auto"
      >
        <defs>
          <path
            id="gentle-wave"
            d="M-160 44c30 0 58-18 88-18s 58 18 88 18 58-18 88-18 58 18 88 18 v44h-352z"
          />
        </defs>
        <g class="parallax">
          <use
            :class="theme.grayscale ? 'fill-neutral-100/70' : 'fill-main/70'"
            xlink:href="#gentle-wave"
            x="48"
            y="0"
          />
          <use
            :class="theme.grayscale ? 'fill-neutral-100/50' : 'fill-main/50'"
            xlink:href="#gentle-wave"
            x="48"
            y="3"
          />
          <use
            :class="theme.grayscale ? 'fill-neutral-100/30' : 'fill-main/30'"
            xlink:href="#gentle-wave"
            x="48"
            y="5"
          />
          <use
            :class="theme.grayscale ? 'fill-neutral-100' : 'fill-main'"
            xlink:href="#gentle-wave"
            x="48"
            y="7"
          />
        </g>
      </svg>
    </div>
  </div>
</template>

<style scoped>
.waves {
  position: relative;
  width: 100%;
  height: 2rem;
  margin-bottom: -0.4375rem;
}
.parallax > use {
  animation: move-forever 25s cubic-bezier(0.55, 0.5, 0.45, 0.5) infinite;
}
.parallax > use:nth-child(1) {
  animation-delay: -2s;
  animation-duration: 2.45s;
}
.parallax > use:nth-child(2) {
  animation-delay: -3s;
  animation-duration: 3.5s;
}
.parallax > use:nth-child(3) {
  animation-delay: -4s;
  animation-duration: 4.55s;
}
.parallax > use:nth-child(4) {
  animation-delay: -5s;
  animation-duration: 7s;
}
@keyframes move-forever {
  0% {
    transform: translate3d(-90px, 0, 0);
  }
  100% {
    transform: translate3d(85px, 0, 0);
  }
}
</style>
