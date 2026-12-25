const number = new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 });

/** 1400 → "Rs 1,400" */
export const formatPrice = (amount: number) => `Rs ${number.format(amount)}`;

/** "923001234567" → "+92 300 1234567" */
export const formatPhone = (digits: string) =>
  digits.startsWith("92") && digits.length === 12 ? `+92 ${digits.slice(2, 5)} ${digits.slice(5)}` : `+${digits}`;
