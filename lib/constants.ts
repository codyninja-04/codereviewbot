import type { FocusArea, IssueSeverity } from './types';

// Languages the review UI offers. The value is what we pass to Claude and store,
// the label is what the dropdown shows, the monaco id maps to Monaco's own
// language ids for the editor.
export const LANGUAGES: { value: string; label: string; monaco: string }[] = [
  { value: 'typescript', label: 'TypeScript', monaco: 'typescript' },
  { value: 'javascript', label: 'JavaScript', monaco: 'javascript' },
  { value: 'react', label: 'React (JSX/TSX)', monaco: 'typescript' },
  { value: 'python', label: 'Python', monaco: 'python' },
  { value: 'go', label: 'Go', monaco: 'go' },
  { value: 'sql', label: 'SQL', monaco: 'sql' },
  { value: 'java', label: 'Java', monaco: 'java' },
  { value: 'ruby', label: 'Ruby', monaco: 'ruby' },
  { value: 'php', label: 'PHP', monaco: 'php' },
  { value: 'rust', label: 'Rust', monaco: 'rust' },
];

export const FOCUS_AREAS: { value: FocusArea; label: string }[] = [
  { value: 'security', label: 'Security' },
  { value: 'performance', label: 'Performance' },
  { value: 'naming', label: 'Naming' },
  { value: 'error_handling', label: 'Error handling' },
  { value: 'architecture', label: 'Architecture' },
];

// Severity ordering, most serious first. Used to sort issues so a junior never
// reads an info note before a critical security bug.
export const SEVERITY_ORDER: Record<IssueSeverity, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
  info: 4,
};

export const SEVERITY_LABEL: Record<IssueSeverity, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
  info: 'Info',
};

// Monthly review allowances. Anonymous is a lifetime-ish trial on the demo page,
// free resets monthly, pro is effectively unlimited.
export const LIMITS = {
  anonymous: 3,
  free: 10,
  pro: 999999,
  team: 999999,
} as const;

// Separate cap on automatic PR reviews for the free tier.
export const FREE_PR_LIMIT = 5;

export const MAX_CODE_LENGTH = 50000;

export const PRO_PRICE_LABEL = '$12/mo';
