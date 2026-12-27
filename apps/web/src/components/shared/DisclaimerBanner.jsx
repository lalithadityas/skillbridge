import { Info } from 'lucide-react';
import { SKILL_COVERAGE_DISCLAIMER } from '@/utils/constants';

export default function DisclaimerBanner({ className = '' }) {
  return (
    <div className={`disclaimer-note ${className}`} role="note">
      <Info size={15} className="flex-shrink-0 mt-0.5 text-indigo-600" />
      <span>{SKILL_COVERAGE_DISCLAIMER}</span>
    </div>
  );
}
