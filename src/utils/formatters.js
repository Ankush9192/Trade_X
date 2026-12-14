/**
 * Utility functions for currency, percentage, and date formatting
 */

export const formatINR = (amount, decimals = 2) => {
  if (amount === undefined || amount === null || isNaN(amount)) return '₹0.00';
  
  const isNegative = amount < 0;
  const absAmount = Math.abs(amount);
  
  // Format to standard Indian rupee format
  const formatted = absAmount.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return `${isNegative ? '-' : ''}₹${formatted}`;
};

export const formatPercent = (percent, decimals = 2) => {
  if (percent === undefined || percent === null || isNaN(percent)) return '0.00%';
  const sign = percent > 0 ? '+' : '';
  return `${sign}${percent.toFixed(decimals)}%`;
};

export const formatDate = (dateInput) => {
  if (!dateInput) return '';
  const date = new Date(dateInput);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatTime = (dateInput) => {
  if (!dateInput) return '';
  const date = new Date(dateInput);
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
};
