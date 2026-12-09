export const formatCurrency = (amount) => {
  const val = Math.round(Number(amount) || 0);
  return `₹${val.toLocaleString('en-IN')}`;
};

export const formatSVP = (amount) => {
  const val = Math.round(Number(amount) || 0);
  return `₹${val.toLocaleString('en-IN')}`;
};
