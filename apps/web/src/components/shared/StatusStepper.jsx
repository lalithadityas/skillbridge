import { Check, X } from 'lucide-react';
import { APPLICATION_STATUS_ORDER } from '@/utils/constants';
import { getApplicationStatusMeta } from '@/utils/formatters';

export default function StatusStepper({ status }) {
  const normalized = String(status || 'APPLIED').toUpperCase();
  const isRejected = normalized === 'REJECTED';
  const currentIdx = APPLICATION_STATUS_ORDER.indexOf(normalized);

  if (isRejected) {
    return (
      <div className="status-stepper" aria-label="Application status: Rejected">
        <span className="status-step rejected">
          <X size={11} />
          Rejected
        </span>
      </div>
    );
  }

  return (
    <div className="status-stepper" aria-label={`Application status: ${getApplicationStatusMeta(normalized).label}`}>
      {APPLICATION_STATUS_ORDER.map((step, index) => {
        const meta = getApplicationStatusMeta(step);
        const isDone = currentIdx > index || normalized === 'SELECTED';
        const isCurrent = currentIdx === index && normalized !== 'SELECTED';

        return (
          <div key={step} className="inline-flex items-center gap-1">
            <span className={`status-step ${isDone ? 'done' : isCurrent ? 'current' : ''}`}>
              {isDone && <Check size={10} />}
              <span>{meta.label}</span>
            </span>
            {index < APPLICATION_STATUS_ORDER.length - 1 && (
              <span className={`status-step-connector ${isDone ? 'done' : ''}`} aria-hidden="true" />
            )}
          </div>
        );
      })}
    </div>
  );
}
