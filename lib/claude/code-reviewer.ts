import { randomUUID } from 'crypto';
import { anthropic, CLAUDE_MODEL, extractJson } from './client';
import type { ReviewIssue, ReviewResult } from '../types';

// Per language nudges bolted onto the system prompt. They point Claude at the
// mistakes that actually bite in each language rather than generic advice.
const LANGUAGE_CONTEXT: Record<string, string> = {
  typescript:
    'Focus on type safety, proper TypeScript patterns (avoid `any`), and interfaces vs types. Check for missing null checks, unhandled promise rejections, and improper async/await usage.',
  javascript:
    'Focus on modern ES6+ patterns, promise handling, var/let/const usage, and runtime errors from missing null checks.',
  python:
    'Focus on Pythonic patterns, exception handling, type hints, and common anti-patterns. Watch for mutable default arguments, bare excepts, and misuse of global variables.',
  sql: 'Focus on SQL injection, missing indexes, N+1 patterns, inefficient joins, and missing WHERE clauses on UPDATE/DELETE.',
  react:
    'Focus on React specifics: missing useEffect dependencies, improper key props, unnecessary re-renders, state mutation, and over-complex components.',
  go: 'Focus on error handling (ignoring errors is critical in Go), goroutine leaks, defer usage, and idiomatic Go.',
  java: 'Focus on null handling, resource leaks (unclosed streams), exception swallowing, and mutable shared state.',
  ruby: 'Focus on Ruby idioms, nil safety, unsafe metaprogramming, and N+1 queries in ActiveRecord style code.',
  php: 'Focus on injection risks, unsanitised input, loose comparisons (== vs ===), and error suppression with @.',
  rust: 'Focus on unnecessary clones, unwrap/expect on fallible results, lifetime clarity, and idiomatic error handling with Result.',
};

function buildSystemPrompt(langContext: string, focusInstruction: string): string {
  return `You are a senior software engineer conducting a thorough code review. You review code the way the best engineers do: honest, specific, educational and constructive.

Language-specific guidance: ${langContext || 'Apply general best practices for the language.'}

Review categories and severity levels:
- CRITICAL: Security vulnerabilities (SQL injection, XSS, exposed secrets, auth bypass), crashes, data loss
- HIGH: Logic bugs that cause incorrect behaviour, missing error handling that fails in production, significant performance issues
- MEDIUM: Code smells, naming issues, unnecessary complexity, missing edge case handling
- LOW: Style inconsistencies, minor naming improvements, optional refactors
- INFO: Learning opportunities, alternative approaches worth knowing, documentation suggestions

${focusInstruction}

For each issue:
- Be specific: "line 23: the SQL query is vulnerable to injection because..." not "SQL injection risk"
- Show the fix: always provide a concrete code_after example
- Explain why: junior developers need the reasoning, not just the fix
- Link docs when genuinely helpful, otherwise use null

Score the code 1-10:
1-3: critical issues that would not pass review or would fail in production
4-5: works but has significant problems to fix before merge
6-7: decent code with some issues worth addressing
8-9: good code with minor improvements possible
10: excellent, production ready (rare, there is almost always something)

If the code is genuinely short and simple with no real issues, say so. Do not invent problems.

Return ONLY valid JSON matching this exact structure, no prose before or after:
{
  "overall_score": number,
  "overall_summary": string (3-4 sentences: what the code does, overall quality, top priority to fix),
  "issues": [
    {
      "id": string (uuid),
      "severity": "critical" | "high" | "medium" | "low" | "info",
      "category": "security" | "bug" | "performance" | "naming" | "readability" | "architecture" | "type_safety" | "error_handling" | "best_practice" | "dead_code",
      "line_start": number | null,
      "line_end": number | null,
      "title": string (short, specific),
      "description": string (explain the problem clearly),
      "suggestion": string (how to fix it),
      "code_before": string | null (the exact problematic snippet),
      "code_after": string | null (the fixed version),
      "documentation_url": string | null
    }
  ],
  "refactored_code": string | null (full refactored version if there are significant improvements, else null)
}`;
}

// Make sure every issue has the fields the UI relies on, whatever Claude sent
// back. A missing id would break React keys, so we backfill one.
function normaliseIssues(raw: unknown): ReviewIssue[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((issue) => {
    const i = (issue ?? {}) as Partial<ReviewIssue>;
    return {
      id: i.id || randomUUID(),
      severity: i.severity || 'info',
      category: i.category || 'best_practice',
      line_start: typeof i.line_start === 'number' ? i.line_start : null,
      line_end: typeof i.line_end === 'number' ? i.line_end : null,
      title: i.title || 'Issue',
      description: i.description || '',
      suggestion: i.suggestion || '',
      code_before: i.code_before || null,
      code_after: i.code_after || null,
      documentation_url: i.documentation_url || null,
    };
  });
}

export async function reviewCode(params: {
  code: string;
  language: string;
  context: string | null;
  focusAreas: string[];
}): Promise<ReviewResult> {
  const langContext = LANGUAGE_CONTEXT[params.language.toLowerCase()] ?? '';
  const focusInstruction =
    params.focusAreas.length > 0
      ? `Pay particular attention to: ${params.focusAreas.join(', ')}.`
      : 'Give a balanced review covering all categories.';

  const response = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 4000,
    system: buildSystemPrompt(langContext, focusInstruction),
    messages: [
      {
        role: 'user',
        content: `Language: ${params.language}
${params.context ? `Context: ${params.context}` : ''}

Code to review:
\`\`\`${params.language}
${params.code}
\`\`\``,
      },
    ],
  });

  const raw = response.content[0]?.type === 'text' ? response.content[0].text : '';

  let parsed: Partial<ReviewResult>;
  try {
    parsed = JSON.parse(extractJson(raw));
  } catch {
    throw new Error('Review generation returned malformed JSON');
  }

  const score = Number(parsed.overall_score);
  return {
    overall_score: Number.isFinite(score) ? Math.min(10, Math.max(1, Math.round(score))) : 5,
    overall_summary: parsed.overall_summary || 'Review completed.',
    issues: normaliseIssues(parsed.issues),
    refactored_code: parsed.refactored_code || null,
  };
}
