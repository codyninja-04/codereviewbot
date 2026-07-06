'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { FOCUS_AREAS, LANGUAGES } from '@/lib/constants';
import type { FocusArea } from '@/lib/types';

// Preferences that carry over to every new review: the language the editor opens
// in, the focus areas checked by default, and whether the PR bot may comment.
// Writes go straight to the profile row through RLS, no API route needed.
export function SettingsForm({
  initialLanguage,
  initialFocus,
  initialReceivePr,
}: {
  initialLanguage: string;
  initialFocus: FocusArea[];
  initialReceivePr: boolean;
}) {
  const [language, setLanguage] = useState(initialLanguage);
  const [focus, setFocus] = useState<FocusArea[]>(initialFocus);
  const [receivePr, setReceivePr] = useState(initialReceivePr);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  function toggleFocus(f: FocusArea) {
    setFocus((prev) => (prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]));
  }

  async function save() {
    setSaving(true);
    setSaved(false);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    await supabase
      .from('user_profiles')
      .update({
        default_language: language,
        default_review_focus: focus,
        receive_pr_reviews: receivePr,
      })
      .eq('user_id', user.id);

    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="space-y-6">
      <div>
        <label className="mb-1.5 block text-sm font-medium text-ink">Default language</label>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="rounded-md border border-border bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-primary"
        >
          {LANGUAGES.map((l) => (
            <option key={l.value} value={l.value}>
              {l.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <span className="mb-1.5 block text-sm font-medium text-ink">Default focus areas</span>
        <div className="flex flex-wrap gap-2">
          {FOCUS_AREAS.map((area) => {
            const active = focus.includes(area.value);
            return (
              <button
                key={area.value}
                type="button"
                onClick={() => toggleFocus(area.value)}
                className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                  active
                    ? 'border-primary bg-primary/15 text-primary'
                    : 'border-border bg-surface text-muted hover:text-ink'
                }`}
              >
                {area.label}
              </button>
            );
          })}
        </div>
      </div>

      <label className="flex items-center gap-3">
        <input
          type="checkbox"
          checked={receivePr}
          onChange={(e) => setReceivePr(e.target.checked)}
          className="h-4 w-4 accent-primary"
        />
        <span className="text-sm text-ink">
          Automatically review new pull requests on connected repos
        </span>
      </label>

      <div className="flex items-center gap-3">
        <button
          onClick={save}
          disabled={saving}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-background transition-colors hover:bg-primary-hover disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Save changes'}
        </button>
        {saved && <span className="text-sm text-score-great">Saved</span>}
      </div>
    </div>
  );
}
