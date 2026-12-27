export function formatCurrencyINR(amount, currency = 'INR') {
  if (amount === null || amount === undefined || amount === '') return 'Unpaid / Not specified';
  const num = Number(amount);
  if (Number.isNaN(num)) return String(amount);
  if (num === 0) return 'Unpaid';
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency || 'INR',
      maximumFractionDigits: 0,
    }).format(num);
  } catch {
    return `${currency || 'INR'} ${num.toLocaleString('en-IN')}`;
  }
}

export function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatPercent(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '0%';
  return `${Math.round(Number(value))}%`;
}

export function getApplicationStatusMeta(status) {
  const key = String(status || 'APPLIED').toUpperCase().replace(/\s+/g, '_');
  const map = {
    APPLIED: { label: 'Applied', variant: 'blue' },
    UNDER_REVIEW: { label: 'Under Review', variant: 'purple' },
    SHORTLISTED: { label: 'Shortlisted', variant: 'warning' },
    INTERVIEW: { label: 'Interview', variant: 'primary' },
    SELECTED: { label: 'Selected', variant: 'success' },
    REJECTED: { label: 'Rejected', variant: 'error' },
  };
  return map[key] || { label: String(status || 'Applied'), variant: 'gray' };
}

export function getVerificationStatusMeta(status) {
  const key = String(status || 'PENDING').toUpperCase();
  const map = {
    VERIFIED: { label: 'Verified', variant: 'success' },
    PENDING: { label: 'Pending Verification', variant: 'warning' },
    REJECTED: { label: 'Rejected', variant: 'error' },
  };
  return map[key] || { label: key, variant: 'gray' };
}

export function getInternshipStatusMeta(status) {
  const key = String(status || 'UPCOMING').toUpperCase();
  const map = {
    UPCOMING: { label: 'Upcoming', variant: 'blue' },
    ONGOING: { label: 'Ongoing', variant: 'warning' },
    COMPLETED: { label: 'Completed', variant: 'success' },
  };
  return map[key] || { label: key, variant: 'gray' };
}

export function getGapSeverityMeta(severity) {
  const key = String(severity || 'LOW').toUpperCase();
  const map = {
    HIGH: { label: 'High Gap (>=30%)', shortLabel: 'High Gap', variant: 'error' },
    MODERATE: { label: 'Moderate Gap (15–30%)', shortLabel: 'Moderate Gap', variant: 'warning' },
    LOW: { label: 'Low Gap (0–15%)', shortLabel: 'Low Gap', variant: 'success' },
    SURPLUS: { label: 'Surplus (<=0%)', shortLabel: 'Surplus', variant: 'blue' },
  };
  return map[key] || { label: key, shortLabel: key, variant: 'gray' };
}

export function getOpportunityStatusMeta(status) {
  const key = String(status || 'OPEN').toUpperCase();
  if (key === 'OPEN') return { label: 'OPEN', variant: 'success' };
  if (key === 'CLOSED') return { label: 'CLOSED', variant: 'gray' };
  return { label: key, variant: 'gray' };
}
