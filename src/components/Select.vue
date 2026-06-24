<script setup>
import {
  ref,
  computed,
  watch,
  nextTick,
  inject,
  onMounted,
  onUnmounted,
  useTemplateRef,
} from "vue";
import { useWindowSize, useElementBounding } from "@vueuse/core";
import { theme } from "@stores/theme";
import Spinner from "@components/Spinner";
import ChevronSelectorVertical from "@icons/ChevronSelectorVertical";

const props = defineProps({
  disabled: { type: Boolean, default: false },
  options: { type: Array, default: () => [] },
  placeholder: { type: String, default: "Selecione uma opção" },
  searchPlaceholder: { type: String, required: false },
  params: { type: Object, default: () => [] },
  hideSearch: { type: Boolean, default: false },
  modelValue: { required: false },
  sort: {
    type: Function,
    default: (a, b) => a.Label.localeCompare(b.Label),
  },
  required: { type: Boolean, default: false },
});
const emit = defineEmits(["update:modelValue"]);

const inputSearch = useTemplateRef("inputSearch");
const selectRef = useTemplateRef("selectRef");
const dropdownRef = useTemplateRef("dropdownRef");

const loading = ref(false);
const internalOptions = ref(props.options || []);
const search = ref("");
const selected = ref(null);
const open = ref(false);
const dialogIgnore = inject("dialogIgnore", []);

const setSelected = (value) => {
  if (value === undefined) {
    selected.value = null;
    return;
  }
  const found = internalOptions.value.find((o) => o.Value === value);
  selected.value = found || null;
};

watch(
  () => props.modelValue,
  (value) => {
    if (value !== undefined) setSelected(value);
  },
  { immediate: true },
);
watch(
  () => props.options,
  (value) => {
    internalOptions.value = [...value];
  },
);

const isSelected = (option) =>
  selected.value && selected.value.Value == option.Value;

const filtered = computed(() =>
  internalOptions.value.filter((o) =>
    o.Label.toLowerCase().includes(search.value),
  ),
);

const sortedOptions = computed(() =>
  (props.options ? filtered.value : internalOptions.value)
    .slice()
    .sort(props.sort),
);

const { width: windowWidth, height: windowHeight } = useWindowSize();
const { top, bottom, left, width } = useElementBounding(selectRef);

const dropdownStyle = ref({});
const updatePosition = () => {
  if (selectRef.value) {
    const rect = selectRef.value.getBoundingClientRect();
    dropdownStyle.value = {
      top: `${rect.bottom}px`,
      left: `${rect.left}px`,
      width: `${rect.width}px`,
    };
  }
};

const toggleDropdown = async (event) => {
  if (
    !props.disabled &&
    event.currentTarget instanceof HTMLElement &&
    event.currentTarget.id != "remove-item"
  ) {
    open.value = !open.value;
    if (open.value) {
      await nextTick();
      updatePosition();
    }
  }
};

const handleClickOutside = (event) => {
  if (
    event.target instanceof Node &&
    selectRef.value &&
    dropdownRef.value &&
    !selectRef.value.contains(event.target) &&
    !dropdownRef.value.contains(event.target)
  ) {
    open.value = false;
  }
};

const selectOption = (option) => {
  selected.value = option;
  open.value = false;
  emit("update:modelValue", option.Value);
};

onMounted(() => {
  if (props.modelValue !== undefined) setSelected(props.modelValue);
  document.addEventListener("mousedown", handleClickOutside);
});

onUnmounted(() => {
  document.removeEventListener("mousedown", handleClickOutside);
  const el = dropdownRef.value;
  if (el) {
    const i = dialogIgnore.indexOf(el);
    if (i !== -1) dialogIgnore.splice(i, 1);
  }
});

watch([windowWidth, windowHeight, top, bottom, left, width], () => {
  if (open.value) updatePosition();
});

watch(open, async (value) => {
  await nextTick();
  const el = dropdownRef.value;
  if (el) {
    if (value) {
      dialogIgnore.push(el);
      updatePosition();
      if (!props.hideSearch && inputSearch.value) inputSearch.value.focus();
    } else {
      const i = dialogIgnore.indexOf(el);
      if (i !== -1) dialogIgnore.splice(i, 1);
    }
    search.value = "";
  }
});
</script>

<template>
  <div ref="selectRef" class="w-full relative">
    <div
      class="relative z-0 w-full flex items-center"
      :class="[disabled ? '' : 'cursor-pointer']"
      @click="toggleDropdown"
    >
      <div
        class="w-full pr-6 truncate"
        :class="{
          'text-white/50':
            !selected || Array.isArray(selected) || !selected.Label,
        }"
      >
        {{
          selected && !Array.isArray(selected) && selected.Label
            ? selected.Label
            : placeholder
        }}
      </div>
      <div class="absolute inset-y-0 right-0 flex items-center">
        <ChevronSelectorVertical
          class="size-4 text-white/50"
          aria-hidden="true"
        />
      </div>
    </div>
    <Transition name="fade-down" mode="out-in">
      <Teleport v-if="open" to="body">
        <div
          ref="dropdownRef"
          :style="dropdownStyle"
          class="absolute z-[9999] bg-from ring-1 p-2 ring-white/5 after:absolute after:top-0 after:left-0 after:w-full after:h-full after:bg-white/[0.025] after:z-0 space-y-1 animate-fade-in rounded-lg mt-2 flex flex-col items-stretch max-h-64"
        >
          <div v-if="(!hideSearch && filtered.length > 7) || search">
            <input
              ref="inputSearch"
              v-model="search"
              type="text"
              class="relative z-10 w-full bg-white/[0.025] ring-1 ring-white/5 rounded-md py-1.5 px-3 placeholder:text-white/50"
              :placeholder="searchPlaceholder"
            />
          </div>
          <div
            v-if="loading"
            class="w-full h-24 flex items-center justify-center text-center gap-4 text-white/50"
          >
            <Spinner class="w-6 h-6 min-w-6" />
            <p>Buscando</p>
          </div>
          <div
            v-else-if="
              search && (options ? filtered : internalOptions).length <= 0
            "
            class="w-full h-24 flex items-center justify-center text-center text-white/50"
          >
            Nada encontrado
          </div>
          <div
            v-else
            class="flex-1 overflow-hidden overflow-y-auto scrollbar-hide space-y-0.5"
          >
            <div
              v-for="(option, i) in sortedOptions"
              :key="i"
              class="relative z-10 rounded-md py-1.5 px-3 cursor-pointer ring-1 transition overflow-hidden flex items-center gap-2"
              :class="
                isSelected(option)
                  ? theme.grayscale
                    ? 'bg-white text-from ring-white'
                    : 'bg-main ring-main text-mainText'
                  : theme.grayscale
                    ? 'text-white/50 ring-transparent hover:bg-white/10 hover:ring-white/50 hover:text-white'
                    : 'text-white/50 ring-transparent hover:bg-main/10 hover:ring-main/50 hover:text-white'
              "
              @click="selectOption(option)"
            >
              <component
                :is="option.Prepend.Component"
                v-if="
                  option.Prepend &&
                  typeof option.Prepend === 'object' &&
                  option.Prepend.Component
                "
                v-bind="option.Prepend.Props"
              />
              <div v-else-if="option.Prepend" v-html="option.Prepend"></div>
              <span class="flex-1 truncate">{{ option.Label }}</span>
            </div>
          </div>
        </div>
      </Teleport>
    </Transition>
  </div>
</template>
