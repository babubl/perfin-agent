// ─── Theme & Type Config ───

export const assetTypes = {
  equity:     { label: 'Equity',        color: '#38BDF8', icon: 'TrendingUp' },
  mutualFund: { label: 'Mutual Funds',  color: '#A78BFA', icon: 'PieChart' },
  realEstate: { label: 'Real Estate',   color: '#FBBF24', icon: 'Home' },
  gold:       { label: 'Gold & Silver', color: '#F5C542', icon: 'Award' },
  fd:         { label: 'Fixed Deposits', color: '#34D399', icon: 'Lock' },
  bonds:      { label: 'Bonds',         color: '#FB923C', icon: 'FileText' },
  ppfEpf:     { label: 'PPF / EPF',     color: '#60A5FA', icon: 'Shield' },
  nps:        { label: 'NPS',           color: '#F472B6', icon: 'Landmark' },
  cash:       { label: 'Cash / Savings', color: '#94A3B8', icon: 'Wallet' },
  lending:    { label: 'Lending',        color: '#FB7185', icon: 'HandCoins' },
  ulip:       { label: 'ULIP',          color: '#C084FC', icon: 'Shield' },
};

export const loanTypes = {
  home:      { label: 'Home Loan',     color: '#FBBF24' },
  car:       { label: 'Car Loan',      color: '#38BDF8' },
  personal:  { label: 'Personal Loan', color: '#FB7185' },
  education: { label: 'Education Loan', color: '#A78BFA' },
  credit:    { label: 'Credit Card',   color: '#FB923C' },
};

export const expenseCategories = {
  housing: { label: 'Housing', color: '#FBBF24' },
  food: { label: 'Food & Dining', color: '#34D399' },
  transport: { label: 'Transport', color: '#38BDF8' },
  utilities: { label: 'Utilities', color: '#60A5FA' },
  medical: { label: 'Medical', color: '#FB7185' },
  education: { label: 'Education', color: '#A78BFA' },
  entertainment: { label: 'Entertainment', color: '#FB923C' },
  shopping: { label: 'Shopping', color: '#F472B6' },
  insurance: { label: 'Insurance', color: '#34D399' },
  emi: { label: 'EMIs', color: '#FBBF24' },
  investment: { label: 'Investments', color: '#818CF8' },
  other: { label: 'Other', color: '#94A3B8' },
};

export const getHealthColor = (score) => {
  if (score >= 80) return '#34D399';
  if (score >= 60) return '#38BDF8';
  if (score >= 40) return '#FBBF24';
  return '#FB7185';
};

export const getHealthLabel = (score) => {
  if (score >= 80) return 'Excellent';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Needs Attention';
  return 'Critical';
};
