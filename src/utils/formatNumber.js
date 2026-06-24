const numberFormatter = new Intl.NumberFormat("pt-BR");
const percentFormatter = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 2,
});
const priceFormatter = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatNumber = (value) => numberFormatter.format(value);
export const formatPercent = (value) => percentFormatter.format(value);
export const formatPrice = (value) => priceFormatter.format(value);
