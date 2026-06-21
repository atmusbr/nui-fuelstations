import { ref } from "vue";

/**
 * Estado reativo de tema, compartilhado por toda a aplicação.
 * Preenchido por `registerTheme` (cores dinâmicas, moeda, escala de cinza).
 */
export const theme = ref({
  currency: "$",
  grayscale: false,
});
