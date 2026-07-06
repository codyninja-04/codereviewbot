import { CopyButton } from './CopyButton';

// A read only code panel with a light chrome header. We keep syntax rendering
// simple and reliable: monospace on the dark surface, optional line numbers,
// horizontal scroll instead of wrapping so indentation stays honest.
export function CodeBlock({
  code,
  title,
  showLineNumbers = false,
  copyable = false,
  tone = 'default',
}: {
  code: string;
  title?: string;
  showLineNumbers?: boolean;
  copyable?: boolean;
  tone?: 'default' | 'removed' | 'added';
}) {
  const lines = code.replace(/\n$/, '').split('\n');

  const toneClasses =
    tone === 'removed'
      ? 'border-critical/25 bg-critical/[0.06]'
      : tone === 'added'
        ? 'border-score-great/25 bg-score-great/[0.06]'
        : 'border-border bg-background';

  return (
    <div className={`overflow-hidden rounded-md border ${toneClasses}`}>
      {(title || copyable) && (
        <div className="flex items-center justify-between border-b border-border/70 bg-surface px-3 py-1.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-subtle">
            {title}
          </span>
          {copyable && <CopyButton text={code} />}
        </div>
      )}
      <pre className="overflow-x-auto p-3 font-mono text-[13px] leading-relaxed text-ink">
        <code>
          {lines.map((line, i) => (
            <div key={i} className="whitespace-pre">
              {showLineNumbers && (
                <span className="mr-4 inline-block w-6 select-none text-right text-subtle">
                  {i + 1}
                </span>
              )}
              {line || ' '}
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
}
