'use client';

import { useState } from 'react';

// A tiny copy to clipboard button used on code blocks and the refactor output.
// It flips to a confirmation for a beat so the click clearly registered.
export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard can be blocked by permissions, nothing useful to do here.
    }
  }

  return (
    <button
      onClick={copy}
      className="rounded border border-border bg-raised px-2 py-1 text-xs font-medium text-muted transition-colors hover:border-primary/40 hover:text-ink"
    >
      {copied ? 'Copied' : label}
    </button>
  );
}
