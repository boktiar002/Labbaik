export const taka = (amount: number) =>
  `BDT ${amount.toLocaleString('en-IN')}`;

export const date = (value: string) =>
  new Date(value).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });