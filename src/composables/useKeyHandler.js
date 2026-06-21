import { onMounted, onBeforeUnmount } from "vue";

const keydownHandlers = new Map();
const keyupHandlers = new Map();
let keydownCount = 0;
let keyupCount = 0;

function handleKeydown(event) {
  const arr = keydownHandlers.get(event.key.toLowerCase());
  if (arr) arr.forEach((fn) => fn(event));
}

function handleKeyup(event) {
  const arr = keyupHandlers.get(event.key.toLowerCase());
  if (arr) arr.forEach((fn) => fn(event));
}

/**
 * Registra um handler global de teclado. Auto-remove no unmount.
 * @param {string} key - Nome da tecla (ex.: "Escape").
 * @param {(event: KeyboardEvent) => void} callback
 * @param {boolean} [keyup=false] - Escutar "keyup" em vez de "keydown".
 */
export function useKeyHandler(key, callback, keyup = false) {
  const map = keyup ? keyupHandlers : keydownHandlers;
  const eventName = keyup ? "keyup" : "keydown";
  const handler = keyup ? handleKeyup : handleKeydown;
  let registered = false;

  onMounted(() => {
    const k = key.toLowerCase();
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(callback);
    registered = true;

    if (keyup) {
      keyupCount++;
      if (keyupCount === 1) window.addEventListener(eventName, handler);
    } else {
      keydownCount++;
      if (keydownCount === 1) window.addEventListener(eventName, handler);
    }
  });

  onBeforeUnmount(() => {
    if (!registered) return;
    const k = key.toLowerCase();
    const arr = map.get(k);
    if (!arr) return;
    const i = arr.indexOf(callback);
    if (i !== -1) arr.splice(i, 1);
    if (arr.length === 0) map.delete(k);

    if (keyup) {
      keyupCount--;
      if (keyupCount <= 0) {
        window.removeEventListener(eventName, handler);
        keyupCount = 0;
      }
    } else {
      keydownCount--;
      if (keydownCount <= 0) {
        window.removeEventListener(eventName, handler);
        keydownCount = 0;
      }
    }
    registered = false;
  });
}
