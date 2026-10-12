<script setup>
import { ref, onMounted } from "vue";
import fetchNui from "@utils/fetchNui";
import { useNuiEvent } from "@composables/useNuiEvent";
import { formatNumber } from "@utils/formatNumber";
import { theme } from "@stores/theme";
import PageTitle from "@components/PageTitle";
import Card from "@components/Card";
import Empty from "@components/Empty";
import Jobs from "@icons/Jobs";

const active = ref(null);
const jobs = ref([]);
const name = ref("");

useNuiEvent("JobFinished", (payload) => {
	active.value = null;
	if (payload?.Id) {
		jobs.value = jobs.value.filter((job) => job.Id !== payload.Id);
	}
});

const toggleJob = (id) => {
  if (active.value) {
    if (active.value === id) {
      fetchNui("FinishJob").then((r) => {
        if (r) active.value = null;
      });
    }
  } else {
    fetchNui("StartJob", { Id: id }).then((r) => {
      if (r) active.value = id;
    });
  }
};

onMounted(() => {
  fetchNui("Jobs").then((data) => {
    if (!data) return;
    const { Active, Name, Jobs: list } = data;
    active.value = Active;
    name.value = Name;
    jobs.value = list;
  });
});
</script>

<template>
  <div>
    <PageTitle
      :icon="Jobs"
      :title="name || 'Posto de Combustível'"
      description="Visualize as vagas disponíveis deste posto, selecione um emprego e comece sua jornada profissional."
    />
    <div
      class="flex-1 space-y-4 overflow-hidden overflow-y-auto scrollbar-hide"
    >
      <Empty
        v-if="jobs.length <= 0"
        text="Não há nenhuma vaga disponível no momento."
      />
      <template v-else>
        <Card
          v-for="job in jobs"
          :key="job.Id"
          class="flex items-center justify-between gap-4 p-6"
        >
          <div>
            <p class="text-lg text-white font-semibold">{{ job.Name }}</p>
            <p class="text-sm text-white/50">
              Faça a importação de
              <span class="text-white font-semibold"
                >{{ formatNumber(job.Amount) }} litro{{
                  job.Amount !== 1 ? "s" : ""
                }}</span
              >
              de combustível.
            </p>
          </div>
          <div>
            <button
              class="text-sm disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/50 w-full rounded-md tracking-widest font-medium transition-colors py-2 px-4 flex items-center justify-center gap-2"
              :class="
                theme.grayscale
                  ? 'bg-white !text-from hover:bg-neutral-300'
                  : active && job.Id === active
                    ? 'bg-red-500 hover:bg-red-400 text-white'
                    : 'bg-main hover:bg-mainHover text-mainText'
              "
              :disabled="
                (job.Working && job.Id !== active) ||
                !(!active || job.Id === active)
              "
              @click="toggleJob(job.Id)"
            >
              {{
                active && job.Id === active ? "Finalizar" : "Iniciar"
              }}
              serviço
            </button>
          </div>
        </Card>
      </template>
    </div>
  </div>
</template>
