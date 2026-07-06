import { randomUUID } from 'crypto';
import { anthropic, CLAUDE_MODEL, extractJson } from './client';
import type { PRReviewResult, ReviewIssue } from '../types';

// A slightly different reviewer for pull requests. It reads diffs, not whole
// files, and it also hands back a ready to post markdown comment so the webhook
// can drop it straight onto the PR.
const PR_SYSTEM_PROMPT = `You review GitHub pull request diffs as a senior engineer. You understand unified diff format and focus on the changes, not existing code.

Pull request specific guidance:
- Focus only on the changed lines. Do not critique unchanged code unless it is directly tied to a bug in the new code.
- Check that the PR does what the title and description say.
- Look for missing test coverage signals (new functions with no matching test file changes).
- Flag config files being changed that might affect production unexpectedly.
- For database changes: watch for missing migrations and schema changes without backward compatibility.
- Security focus: new environment variable usage, new API endpoints without auth, new file upload paths.

Return ONLY valid JSON, no prose around it, with this structure:
{
  "overall_score": number (1-10),
  "overall_summary": string (3-4 sentences),
  "issues": [
    {
      "id": string (uuid),
      "severity": "critical" | "high" | "medium" | "low" | "info",
      "category": "security" | "bug" | "performance" | "naming" | "readability" | "architecture" | "type_safety" | "error_handling" | "best_practice" | "dead_code",
      "line_start": number | null,
      "line_end": number | null,
      "title": string,
      "description": string,
      "suggestion": string,
      "code_before": string | null,
      "code_after": string | null,
      "documentation_url": string | null
    }
  ],
  "refactored_code": null,
  "pr_comment_markdown": string (a proper GitHub PR review comment with emoji, short headers and code blocks, grouped by severity, that a developer would be glad to receive)
}`;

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

export async function reviewPRDiff(params: {
  prTitle: string;
  prDescription: string;
  diff: string;
  repoLanguage: string;
}): Promise<PRReviewResult> {
  const response = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 3000,
    system: PR_SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: `PR: "${params.prTitle}"
Description: ${params.prDescription || 'No description provided'}
Language: ${params.repoLanguage}

Diff:
${params.diff.slice(0, 8000)}`,
      },
    ],
  });

  const raw = response.content[0]?.type === 'text' ? response.content[0].text : '{}';

  let parsed: Partial<PRReviewResult>;
  try {
    parsed = JSON.parse(extractJson(raw));
  } catch {
    throw new Error('PR review generation returned malformed JSON');
  }

  const score = Number(parsed.overall_score);
  const normalisedScore = Number.isFinite(score)
    ? Math.min(10, Math.max(1, Math.round(score)))
    : 5;

  return {
    overall_score: normalisedScore,
    overall_summary: parsed.overall_summary || 'Pull request reviewed.',
    issues: normaliseIssues(parsed.issues),
    refactored_code: null,
    pr_comment_markdown:
      parsed.pr_comment_markdown || parsed.overall_summary || 'No blocking issues found.',
  };
}
