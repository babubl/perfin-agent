// ─── Formatting Utilities ───

export const formatINR = (amount, compact = false) => {
  if (amount == null || isNaN(amount)) return '₹0';
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (compact) {
    if (abs >= 1e7) return `${sign}₹${(abs / 1e7).toFixed(2)} Cr`;
    if (abs >= 1e5) return `${sign}₹${(abs / 1e5).toFixed(2)} L`;
    if (abs >= 1e3) return `${sign}₹${(abs / 1e3).toFixed(1)}K`;
  }
  return `${sign}₹${abs.toLocaleString('en-IN')}`;
};

export const formatPct = (value, decimals = 1) => {
  if (value == null || isNaN(value)) return '0%';
  return `${(value * 100).toFixed(decimals)}%`;
};

export const formatTenure = (months) => {
  if (!months) return '0 mo';
  const y = Math.floor(months / 12), m = months % 12;
  if (y === 0) return `${m}mo`;
  if (m === 0) return `${y}yr`;
  return `${y}yr ${m}mo`;
};

export const generateId = () => `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
