// Shared shapes for the whole app. The review objects here match both the JSON
// Claude is asked to return and the columns on the code_reviews table, so the
// same type flows from the model all the way to the screen.

export type IssueSeverity = 'critical' | 'high' | 'medium' | 'low' | 'info';

export type IssueCategory =
  | 'security'
  | 'bug'
  | 'performance'
  | 'naming'
  | 'readability'
  | 'architecture'
  | 'type_safety'
  | 'error_handling'
  | 'best_practice'
  | 'dead_code';

export interface ReviewIssue {
  id: string;
  severity: IssueSeverity;
  category: IssueCategory;
  line_start: number | null;
  line_end: number | null;
  title: string;
  description: string;
  suggestion: string; // how to fix it
  code_before: string | null; // the problematic snippet
  code_after: string | null; // the suggested fix
  documentation_url: string | null; // link to relevant docs
}

// What the code reviewer returns, before it is persisted.
export interface ReviewResult {
  overall_score: number;
  overall_summary: string;
  issues: ReviewIssue[];
  refactored_code: string | null;
}

// What the PR reviewer returns, same as above plus a ready to post comment.
export interface PRReviewResult extends ReviewResult {
  pr_comment_markdown: string;
}

// A full row from code_reviews, as read back for history and detail pages.
export interface CodeReview {
  id: string;
  user_id: string;
  created_at: string;
  language: string;
  code_snippet: string;
  context: string | null;
  focus_areas: string[];
  overall_score: number;
  overall_summary: string;
  issues: ReviewIssue[];
  refactored_code: string | null;
  is_pr_review: boolean;
  github_repo: string | null;
  github_pr_number: number | null;
  review_duration_ms: number | null;
}

export type Plan = 'free' | 'pro' | 'team';

export interface UserProfile {
  user_id: string;
  github_username: string | null;
  github_app_installation_id: string | null;
  plan: Plan;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  plan_expires_at: string | null;
  reviews_this_month: number;
  reviews_total: number;
  last_review_at: string | null;
  default_review_focus: string[];
  default_language: string | null;
  receive_pr_reviews: boolean;
}

export interface GithubInstallation {
  id: string;
  installation_id: string;
  account_name: string;
  account_type: 'User' | 'Organization';
  installed_at: string;
  is_active: boolean;
}

// The focus areas a user can ask the reviewer to weigh more heavily.
export type FocusArea =
  | 'security'
  | 'performance'
  | 'naming'
  | 'error_handling'
  | 'architecture';
