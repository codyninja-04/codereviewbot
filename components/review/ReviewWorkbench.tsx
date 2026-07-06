'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { FocusArea, ReviewResult } from '@/lib/types';
import { MAX_CODE_LENGTH } from '@/lib/constants';
import { CodeInput } from './CodeInput';
import { LanguageSelector } from './LanguageSelector';
import { ReviewContextForm } from './ReviewContextForm';
import { ReviewOutput } from './ReviewOutput';
import { ReviewSkeleton } from './ReviewSkeleton';

// The two panel review experience. Code and settings on the left, the review on
// the right (stacked on mobile). It owns all the form state and the single call
// to /api/review. The same component powers the signed in tool and the public
// demo, told apart only by the `demo` flag which changes the upsell copy.
export function ReviewWorkbench({
  demo = false,
  defaultLanguage = 'typescript',
  defaultFocus = [],
}: {
  demo?: boolean;
  defaultLanguage?: string;
  defaultFocus?: FocusArea[];
}) {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState(defaultLanguage);
  const [context, setContext] = useState('');
  const [focusAreas, setFocusAreas] = useState<FocusArea[]>(defaultFocus);

  const [loading, setLoading] = useState(false);
  const [review, setReview] = useState<ReviewResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [limitHit, setLimitHit] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);

  function toggleFocus(f: FocusArea) {
    setFocusAreas((prev) =>
      prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]
    );
  }

  async function submit() {
    if (!code.trim()) {
      setError('Paste some code first.');
      return;
    }
    if (code.length > MAX_CODE_LENGTH) {
      setError(`Code is too long. Max ${MAX_CODE_LENGTH.toLocaleString()} characters.`);
      return;
    }

    setLoading(true);
    setError(null);
    setLimitHit(false);
    setReview(null);

    try {
      const res = await fetch('/api/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, language, context: context || null, focusAreas }),
      });

      const json = await res.json();

      if (res.status === 429) {
        setLimitHit(true);
        setError(json.error || 'Review limit reached.');
        return;
      }
      if (!res.ok) {
        setError(json.error || 'Review failed. Please try again.');
        return;
      }

      setReview(json.data as ReviewResult);
      if (typeof json.remaining === 'number') setRemaining(json.remaining);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const overLength = code.length > MAX_CODE_LENGTH;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Left: input */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="card-label">Your code</h2>
          <LanguageSelector value={language} onChange={setLanguage} />
        </div>

        <CodeInput value={code} language={language} onChange={setCode} />

        <div className="flex items-center justify-between text-xs">
          <span className={overLength ? 'text-critical' : 'text-subtle'}>
            {code.length.toLocaleString()} / {MAX_CODE_LENGTH.toLocaleString()} chars
          </span>
        </div>

        <ReviewContextForm
          context={context}
          focusAreas={focusAreas}
          onContextChange={setContext}
          onToggleFocus={toggleFocus}
        />

        <button
          onClick={submit}
          disabled={loading || overLength}
          className="w-full rounded-md bg-primary px-4 py-3 font-semibold text-background transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Reviewing…' : 'Review my code →'}
        </button>

        {remaining !== null && !demo && (
          <p className="text-center text-xs text-subtle">
            {remaining.toLocaleString()} reviews left this month
          </p>
        )}
      </div>

      {/* Right: output */}
      <div className="space-y-4">
        <h2 className="card-label">Review</h2>

        {loading && <ReviewSkeleton />}

        {!loading && error && (
          <div className="rounded-lg border border-critical/30 bg-critical/[0.06] px-4 py-3 text-sm text-ink">
            <p>{error}</p>
            {limitHit && (
              <div className="mt-2">
                {demo ? (
                  <Link href="/login" className="font-medium text-primary hover:text-primary-hover">
                    Create a free account for more reviews →
                  </Link>
                ) : (
                  <Link href="/billing" className="font-medium text-primary hover:text-primary-hover">
                    Upgrade to Pro for unlimited reviews →
                  </Link>
                )}
              </div>
            )}
          </div>
        )}

        {!loading && !error && review && <ReviewOutput review={review} />}

        {!loading && !error && !review && (
          <div className="flex h-[420px] items-center justify-center rounded-lg border border-dashed border-border text-center text-sm text-subtle">
            <div className="max-w-xs px-6">
              Paste code on the left and hit review. You will get a score, a plain
              English summary, and every issue with a fix.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
