import { reactive } from "vue";

const defaultTimeout = 5000;

const state = reactive({
  id: 0,
  toasts: [],
});

/** Lista reativa de toasts atualmente visíveis. */
export const toasts = state.toasts;

/**
 * Cria um novo toast de notificação.
 * @param {{ type?: string, title: string, text: string, timeout?: number }} payload
 */
export function notify({ type, title, text, timeout }) {
  let resolvedType = "amarelo";
  if (["amarelo", "verde", "vermelho"].includes(type)) resolvedType = type;

  const toast = {
    type: resolvedType,
    title,
    text,
    timeout: (timeout ?? defaultTimeout) + 50,
    id: state.id++,
  };

  state.toasts.push(toast);

  setTimeout(() => {
    const i = state.toasts.indexOf(toast);
    if (i > -1) state.toasts.splice(i, 1);
  }, timeout ?? defaultTimeout);
}
