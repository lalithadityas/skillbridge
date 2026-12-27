import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import { getVerificationStatusMeta } from '@/utils/formatters';

export default function VerificationBadge({ status }) {
  const meta = getVerificationStatusMeta(status);
  const key = String(status || 'PENDING').toUpperCase();

  const Icon = key === 'VERIFIED' ? CheckCircle2 : key === 'REJECTED' ? XCircle : Clock;
  const badgeClass =
    key === 'VERIFIED'
      ? 'badge-success'
      : key === 'REJECTED'
      ? 'badge-error'
      : 'badge-warning';

  return (
    <span className={`badge ${badgeClass}`} title={`Organization status: ${meta.label}`}>
      <Icon size={13} />
      <span>{meta.label}</span>
    </span>
  );
}
