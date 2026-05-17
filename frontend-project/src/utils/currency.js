// Rwandan Franc formatter
export const formatRWF = (amount) => {
  if (isNaN(amount) || amount === null || amount === undefined) {
    return 'RWF 0';
  }
  return new Intl.NumberFormat('rw-RW', {
    style: 'currency',
    currency: 'RWF',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

// Format without currency symbol
export const formatNumber = (amount) => {
  return new Intl.NumberFormat('rw-RW').format(amount);
};

// Convert from USD to RWF (if needed)
export const usdToRWF = (usdAmount, rate = 2500) => {
  return usdAmount * rate;
};

// Convert from RWF to USD (if needed)
export const rwfToUSD = (rwfAmount, rate = 2500) => {
  return rwfAmount / rate;
};