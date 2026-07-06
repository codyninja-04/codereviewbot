import Anthropic from '@anthropic-ai/sdk';

// One shared Claude client for both review engines: the browser paste flow and
// the GitHub pull request bot.
export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

// The workhorse model behind every review. Sharp enough to catch real bugs and
// fast enough that a paste-and-review round trip stays snappy.
export const CLAUDE_MODEL = 'claude-sonnet-5';

// Claude wraps JSON in prose or fences more often than we would like. This pulls
// the first balanced JSON object out of a response so a stray sentence before or
// after the object does not blow up the parse.
export function extractJson(raw: string): string {
  const trimmed = raw.trim();

  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced) return fenced[1].trim();

  const start = trimmed.indexOf('{');
  const end = trimmed.lastIndexOf('}');
  if (start !== -1 && end !== -1 && end > start) {
    return trimmed.slice(start, end + 1);
  }

  return trimmed;
}
