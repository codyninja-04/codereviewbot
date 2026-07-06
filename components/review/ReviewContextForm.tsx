'use client';

import type { FocusArea } from '@/lib/types';
import { FOCUS_AREAS } from '@/lib/constants';

// The optional extras that make a review sharper: a sentence on what the code is
// meant to do, and a set of focus chips so the reviewer weighs, say, security
// more heavily. Both are optional, both meaningfully improve the output.
export function ReviewContextForm({
  context,
  focusAreas,
  onContextChange,
  onToggleFocus,
}: {
  context: string;
  focusAreas: FocusArea[];
  onContextChange: (v: string) => void;
  onToggleFocus: (f: FocusArea) => void;
}) {
  return (
    <div className="space-y-3">
      <div>
        <label className="mb-1 block text-sm font-medium text-ink">
          What does this code do?{' '}
          <span className="font-normal text-subtle">(optional)</span>
        </label>
        <textarea
          value={context}
          onChange={(e) => onContextChange(e.target.value)}
          rows={2}
          placeholder="e.g. Parses an uploaded CSV and writes rows to the orders table"
          className="w-full resize-none rounded-md border border-border bg-surface px-3 py-2 text-sm text-ink outline-none transition-colors placeholder:text-subtle focus:border-primary"
        />
      </div>

      <div>
        <span className="mb-1.5 block text-sm font-medium text-ink">Focus areas</span>
        <div className="flex flex-wrap gap-2">
          {FOCUS_AREAS.map((area) => {
            const active = focusAreas.includes(area.value);
            return (
              <button
                key={area.value}
                type="button"
                onClick={() => onToggleFocus(area.value)}
                className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                  active
                    ? 'border-primary bg-primary/15 text-primary'
                    : 'border-border bg-surface text-muted hover:border-primary/40 hover:text-ink'
                }`}
              >
                {area.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
