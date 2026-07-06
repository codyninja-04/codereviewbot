import { Fragment, type ReactNode } from 'react';

// A deliberately small markdown renderer for the review prose Claude produces:
// paragraphs, bullet lists, inline `code`, **bold**, headings and fenced code
// blocks. That is everything the summaries and PR comments actually use, and it
// avoids pulling a full markdown dependency into the bundle.

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  // Split on inline code first, then bold inside the plain segments.
  const parts = text.split(/(`[^`]+`)/g);
  parts.forEach((part, i) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      nodes.push(
        <code
          key={`${keyPrefix}-c-${i}`}
          className="rounded bg-raised px-1 py-0.5 font-mono text-[0.85em] text-primary"
        >
          {part.slice(1, -1)}
        </code>
      );
      return;
    }
    const boldParts = part.split(/(\*\*[^*]+\*\*)/g);
    boldParts.forEach((bp, j) => {
      if (bp.startsWith('**') && bp.endsWith('**')) {
        nodes.push(
          <strong key={`${keyPrefix}-b-${i}-${j}`} className="font-semibold text-ink">
            {bp.slice(2, -2)}
          </strong>
        );
      } else if (bp) {
        nodes.push(<Fragment key={`${keyPrefix}-t-${i}-${j}`}>{bp}</Fragment>);
      }
    });
  });
  return nodes;
}

export function Markdown({ content }: { content: string }) {
  const lines = content.split('\n');
  const blocks: ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block.
    if (line.trim().startsWith('```')) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        code.push(lines[i]);
        i++;
      }
      i++; // skip closing fence
      blocks.push(
        <pre
          key={key++}
          className="my-3 overflow-x-auto rounded-md border border-border bg-background p-3 font-mono text-[13px] leading-relaxed text-ink"
        >
          <code>{code.join('\n')}</code>
        </pre>
      );
      continue;
    }

    // Headings.
    const heading = line.match(/^(#{1,4})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      blocks.push(
        <p
          key={key++}
          className={`mt-4 mb-1 font-semibold text-ink ${level <= 2 ? 'text-base' : 'text-sm'}`}
        >
          {renderInline(heading[2], `h-${key}`)}
        </p>
      );
      i++;
      continue;
    }

    // Bullet list.
    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, ''));
        i++;
      }
      blocks.push(
        <ul key={key++} className="my-2 list-disc space-y-1 pl-5 text-sm text-muted">
          {items.map((it, idx) => (
            <li key={idx}>{renderInline(it, `li-${key}-${idx}`)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Blank line.
    if (line.trim() === '') {
      i++;
      continue;
    }

    // Plain paragraph.
    blocks.push(
      <p key={key++} className="my-2 text-sm leading-relaxed text-muted">
        {renderInline(line, `p-${key}`)}
      </p>
    );
    i++;
  }

  return <div>{blocks}</div>;
}
