-- CodeReviewBot initial schema.
-- Profiles, reviews, GitHub installations and monthly usage, all locked down
-- with row level security so a signed in user only ever touches their own rows.

create extension if not exists "uuid-ossp";

-- One row per user: their plan, GitHub link and rolling usage counters.
create table user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  updated_at timestamptz default now(),
  github_username text,
  github_access_token text,               -- OAuth token, treat as a secret
  github_app_installation_id text,        -- for the PR bot
  -- Subscription
  plan text default 'free' check (plan in ('free', 'pro', 'team')),
  stripe_customer_id text,
  stripe_subscription_id text,
  plan_expires_at timestamptz,
  -- Usage tracking
  reviews_this_month integer default 0,
  reviews_total integer default 0,
  last_review_at timestamptz,
  -- Preferences
  default_review_focus text[] default '{}',  -- ['security', 'performance', 'naming']
  default_language text,
  receive_pr_reviews boolean default true
);

-- Every review, whether pasted in the browser or triggered by a pull request.
create table code_reviews (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz default now(),
  -- Input
  language text not null,
  code_snippet text not null,
  context text,                           -- what the code is supposed to do
  focus_areas text[] default '{}',
  -- Output
  overall_score integer check (overall_score between 1 and 10),
  overall_summary text,
  issues jsonb not null default '[]',     -- array of ReviewIssue objects
  refactored_code text,
  -- Metadata
  tokens_used integer,
  model_used text default 'claude-sonnet-5',
  review_duration_ms integer,
  -- GitHub PR context, only set when triggered via the bot
  github_pr_id text,
  github_repo text,
  github_pr_number integer,
  github_comment_id text,
  is_pr_review boolean default false
);

-- Which GitHub App installations belong to which user.
create table github_installations (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  installation_id text unique not null,
  account_name text not null,
  account_type text check (account_type in ('User', 'Organization')),
  installed_at timestamptz default now(),
  is_active boolean default true
);

-- Durable per month usage, a backstop to the Redis counters.
create table monthly_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  year_month text not null,               -- '2025-01'
  review_count integer default 0,
  primary key (user_id, year_month)
);

-- Indexes
create index idx_reviews_user on code_reviews(user_id, created_at desc);
create index idx_reviews_github on code_reviews(github_repo, github_pr_number)
  where is_pr_review = true;

-- Row level security
alter table user_profiles enable row level security;
alter table code_reviews enable row level security;
alter table github_installations enable row level security;
alter table monthly_usage enable row level security;

create policy "own_profile" on user_profiles for all using (auth.uid() = user_id);
create policy "own_reviews" on code_reviews for all using (auth.uid() = user_id);
create policy "own_installations" on github_installations for all using (auth.uid() = user_id);
create policy "own_usage" on monthly_usage for all using (auth.uid() = user_id);

-- Create a profile automatically the moment a user signs up, so the app never
-- has to special case a missing row.
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.user_profiles (user_id)
  values (new.id)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- Bump the usage counters for a user in one round trip. Runs as definer so the
-- service role webhook can call it, and it also rolls the monthly counter over
-- when the calendar month changes.
create or replace function increment_review_count(user_uuid uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  ym text := to_char(now(), 'YYYY-MM');
begin
  update public.user_profiles
  set
    reviews_total = coalesce(reviews_total, 0) + 1,
    reviews_this_month = case
      when to_char(coalesce(last_review_at, now() - interval '40 days'), 'YYYY-MM') = ym
        then coalesce(reviews_this_month, 0) + 1
      else 1
    end,
    last_review_at = now()
  where user_id = user_uuid;

  insert into public.monthly_usage (user_id, year_month, review_count)
  values (user_uuid, ym, 1)
  on conflict (user_id, year_month)
  do update set review_count = public.monthly_usage.review_count + 1;
end;
$$;
