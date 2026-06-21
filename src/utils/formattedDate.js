/**
 * Formata um timestamp (em segundos) ou objeto Date para "dd/mm/aaaa hh:mm:ss".
 * @param {number|Date} input - Timestamp em segundos ou objeto Date.
 * @returns {string}
 */
export default function formattedDate(input) {
  if (!input) return "";

  let date;
  if (typeof input === "number") date = new Date(input * 1000);
  else if (input instanceof Date) date = input;
  else throw new Error("O argumento deve ser um timestamp ou um objeto Date.");

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");

  return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
}
