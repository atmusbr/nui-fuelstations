<script setup>
import { ref, watch } from "vue";
import { useVModel, useMouseInElement, useEventListener } from "@vueuse/core";
import { theme } from "@stores/theme";

const props = defineProps({
  min: { type: Number, default: 0 },
  max: { type: Number, default: 100 },
  step: { type: Number, default: 1 },
  digits: { type: Number, default: 0 },
  modelValue: { required: false },
  disabled: { type: Boolean, default: false },
});
const emit = defineEmits(["update:modelValue"]);

const scrubber = ref();
const scrubbing = ref(false);
const rawValue = ref(0);

useEventListener("mouseup", () => (scrubbing.value = false));

const model = useVModel(props, "modelValue", emit);
const { elementX, elementWidth } = useMouseInElement(scrubber);

watch([scrubbing, elementX], () => {
  if (props.disabled) return;
  const pct = Math.max(0, Math.min(1, elementX.value / elementWidth.value));
  rawValue.value = props.min + pct * (props.max - props.min);
  const stepped =
    Math.round((rawValue.value - props.min) / props.step) * props.step +
    props.min;
  if (scrubbing.value) {
    model.value = parseFloat(
      Math.max(props.min, Math.min(props.max, stepped)).toFixed(props.digits),
    );
  }
});
</script>

<template>
  <div
    ref="scrubber"
    class="relative w-full h-1.5 rounded-md select-none"
    :class="{ 'cursor-pointer': !disabled }"
    @mousedown="scrubbing = true"
  >
    <div
      class="relative h-full w-full"
      :class="theme.grayscale ? 'bg-white/10' : 'bg-main/10'"
    >
      <div
        class="h-full"
        :class="theme.grayscale ? 'bg-white' : 'bg-main'"
        :style="{ width: ((model - min) / (max - min)) * 100 + '%' }"
      ></div>
      <div
        class="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-4 w-4 rounded"
        :class="theme.grayscale ? 'bg-white' : 'bg-main'"
        :style="{ left: ((model - min) / (max - min)) * 100 + '%' }"
      ></div>
    </div>
  </div>
</template>
