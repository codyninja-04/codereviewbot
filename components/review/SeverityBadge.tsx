import type { IssueSeverity } from '@/lib/types';
import { SEVERITY_LABEL } from '@/lib/constants';

// The coloured severity chip. Colours come straight from the severity scale in
// tailwind.config.ts so a critical always looks the same wherever it appears.
const STYLES: Record<IssueSeverity, string> = {
  critical: 'bg-critical/15 text-critical border-critical/30',
  high: 'bg-high/15 text-high border-high/30',
  medium: 'bg-medium/15 text-medium border-medium/30',
  low: 'bg-low/20 text-muted border-low/40',
  info: 'bg-info/15 text-info border-info/30',
};

export function SeverityBadge({ severity }: { severity: IssueSeverity }) {
  return (
    <span
      className={`inline-flex items-center rounded border px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${STYLES[severity]}`}
    >
      {SEVERITY_LABEL[severity]}
    </span>
  );
}
