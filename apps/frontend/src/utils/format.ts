const numberFormatter = new Intl.NumberFormat('fr-FR');

export const formatNumber = (value: number | string) =>
  numberFormatter.format(Number(value) || 0);

export const formatCurrency = (
  value: number | string,
  currency = 'FCFA',
) => `${formatNumber(value)} ${currency}`;

export const formatDate = (
  value: string | number | Date,
  options: Intl.DateTimeFormatOptions = {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  },
) => new Intl.DateTimeFormat('fr-FR', options).format(new Date(value));
