// Kalkulator murni DompetKeluarga — tanpa DOM, mudah diuji.
export function emergencyFund(monthlyExpense, months) {
  const m = Math.max(0, Number(monthlyExpense) || 0);
  const n = Math.max(0, Number(months) || 0);
  return Math.round(m * n);
}

export function monthlyInstallment(principal, annualRatePct, tenorMonths) {
  const p = Math.max(0, Number(principal) || 0);
  const n = Math.max(1, Math.round(Number(tenorMonths) || 1));
  const r = Math.max(0, Number(annualRatePct) || 0) / 100 / 12;
  if (r === 0) return p / n;
  return (p * r) / (1 - Math.pow(1 + r, -n));
}

export function installmentSummary(principal, annualRatePct, tenorMonths) {
  const monthly = monthlyInstallment(principal, annualRatePct, tenorMonths);
  const n = Math.max(1, Math.round(Number(tenorMonths) || 1));
  const total = monthly * n;
  return { monthly: Math.round(monthly), total: Math.round(total), interest: Math.round(total - Number(principal || 0)) };
}
