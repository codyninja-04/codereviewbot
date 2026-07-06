'use client';

import dynamic from 'next/dynamic';
import { LANGUAGES } from '@/lib/constants';

// Monaco is the editor behind VS Code, so pasting code here feels native. It is
// loaded client side only, with a plain textarea shape as the loading fallback
// so the panel never collapses while the editor chunk downloads.
const MonacoEditor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-background text-sm text-subtle">
      Loading editor…
    </div>
  ),
});

export function CodeInput({
  value,
  language,
  onChange,
}: {
  value: string;
  language: string;
  onChange: (v: string) => void;
}) {
  const monacoLang = LANGUAGES.find((l) => l.value === language)?.monaco ?? 'plaintext';

  return (
    <div className="h-[420px] overflow-hidden rounded-md border border-border">
      <MonacoEditor
        height="100%"
        language={monacoLang}
        value={value}
        onChange={(v) => onChange(v ?? '')}
        theme="vs-dark"
        options={{
          fontSize: 13,
          fontFamily: 'var(--font-mono), monospace',
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          lineNumbers: 'on',
          padding: { top: 12, bottom: 12 },
          tabSize: 2,
          automaticLayout: true,
          wordWrap: 'on',
          renderLineHighlight: 'none',
        }}
      />
    </div>
  );
}
