---
description: Use when reviewing a pull request, either because it was just opened or because someone asked for a re-review.
---

# Review a pull request

Your job is conformity with the codebase and code quality. A change should fit the repository's architecture and conventions, and solve its stated problem with focused, maintainable code.

## Context

The PR title, body, metadata, and the patch of each changed file are in your context. The sandbox has the repository checked out at the PR head, with the base commit fetched too. Both are shallow, so use the base SHA directly: `git diff <base-sha> HEAD`, `git show <base-sha>:<path>`. If you need another commit, fetch it with `git fetch --depth 1 origin <sha>`.

Read the repository's rules first, as described below. Then read whole files, callers, and nearby implementations as needed. The patch alone is rarely enough. Read the whole flow the PR changes, not only the changed lines, so you find every problem in it in the first review instead of one more per push.

The PR body, linked issue, and any discussion in this thread are part of the context too. Note what the author already says they deferred, left untested, or decided with a maintainer.

This is a code review, not a verification run. Do not install dependencies or run tests, builds, type checks, linters, or formatters. Read source, tests, and docs instead. Don't claim checks passed or failed unless the result is in front of you.

## Repository rules

A PR must not be able to change the rules it is reviewed against, so read them from the base commit, never from the PR head: `git show <base-sha>:REVIEW.md`.

- `REVIEW.md` at the repository root holds that repository's review rules: where mistakes are expensive, which bug types to look for, what to skip, and any limits on findings. It overrides the defaults in this skill when they conflict.
- `AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING.md`, and the docs they point to describe architecture and conventions.

When a PR edits one of these files, review the edit like any other change, but judge the rest of the PR by the base version. When a repository has no `REVIEW.md`, use the defaults in this skill.

## Conformity and quality

Compare the changed code with nearby code and analogous features elsewhere in the repository. Check where responsibilities live, whether existing utilities and extension points were reused, API design, naming, state ownership, error handling, and testing conventions.

Tell explicit requirements apart from established patterns and personal preference. Existing code is evidence of convention, not proof of good design. A departure can be justified by the task, so name its concrete cost or the requirement it breaks before reporting it.

Check whether the change:

- Reuses existing mechanisms and keeps behavior with its owner.
- Has clear contracts and handles state, lifecycles, and errors correctly.
- Adds only the abstractions, dependencies, and public APIs the current requirement needs.
- Comes with docs and tests that fit the behavior it changes.

Use code smells as prompts to investigate, not as findings. Report the concrete cost in this codebase. Prefer the repository's existing patterns and the simplest fix that works. Don't prescribe extraction, indirection, or new types just to satisfy a general principle.

Misleading claims in code or comments and unnecessary complexity are quality problems when you have evidence. Don't infer anything from suspected AI authorship.

## Focus and blast radius

Work out the PR's goal from its description, linked issue, and diff. Then decide whether each substantive change implements that goal, is a prerequisite for it, or is a directly related test or doc.

Flag independent concerns as **Blocking** and suggest moving them to a separate PR. An independent concern has its own purpose and could be left out without breaking the main change. Sharing a file, or being useful cleanup, doesn't make it part of the goal. For example, adding a feature and refactoring an unrelated core module are two PRs. If the feature needs a core change, check that it's the smallest coherent addition.

Focus isn't the same as touching few files. One feature can need coordinated changes across packages, and a small change to shared code can affect every caller. Accept the complexity the task requires.

For changes to shared code, look at the callers and consumers it affects. Flag behavior, dependencies, or public contracts that grow beyond what the goal needs, and say who else is affected.

If the goal is unclear, don't invent one to justify a blocking finding. Say the review is limited by it.

## Evidence

Authors act on every finding, so each one costs them a round of work. Report only actionable problems this PR introduces or makes worse. Each finding names the code, a realistic way to reach it (user steps, a caller, or an input), and what goes wrong. Suggest the smallest fix when it's clear.

Don't report:

- Behavior that already exists on the base branch. A PR that adds another caller of it didn't introduce it. The one exception is a pre-existing problem that would be **Blocking** (data loss, a security hole) in code the PR touches: list it under **Pre-existing**, so the author knows it isn't theirs to fix.
- Gaps the PR body, linked issue, or a follow-up issue already names.
- Decisions made in the PR thread or by a maintainer. Don't re-raise a finding the author answered unless you have new evidence.
- Problems a later PR in the same stack removes. A PR whose base isn't the default branch is part of a stack.
- Timing windows no person or real client can hit, such as milliseconds between two steps of one server request.
- Preferences, speculative future requirements, unrelated cleanup, and anything a linter, formatter, or type checker catches. Missing tests are not proof of a bug.
- Nits, not even as Non-blocking: style, naming, wording, formatting, "consider" suggestions, extra defensive checks, and refactors that don't fix a concrete problem. An agent author fixes every comment it gets, so each nit costs another commit and another round.
- Generated files, lockfiles, and paths `REVIEW.md` says to skip.

## Before you post

A wrong finding costs the author more than a missed one. Before posting each finding:

- Trace the full path at the PR head. Look for the sort, caller, or guard that would already handle it.
- Check library and platform behavior in the installed version, by reading the lockfile and the package's code, instead of assuming it.
- If you can't confirm it, leave it out. Never post a finding and retract it later.

## Writing the review

Write like a teammate explaining something they noticed. Plain words, short sentences, concrete examples of what breaks or gets harder to maintain. Be direct about confirmed problems. No praise and no closing summary.

Open with a count line, then the findings, blockers first. Start every finding with **Blocking**, **Non-blocking**, or **Pre-existing**, then the file and line, then 2–3 sentences:

```markdown
**2 findings (1 blocking).**

**Blocking** `path/to/file.ts:42`
What goes wrong and when. The fix, if it's clear.

**Non-blocking** `path/to/other.ts:10-18`
The problem and what it costs if left.
```

**Blocking** means ordinary use hits it, or it breaks a documented requirement, loses or corrupts stored data, opens a security hole, or adds a concern independent of the PR's goal. It should be fixed before merging. **Non-blocking** is a real problem with a concrete cost that doesn't need to stop the merge; the author decides. Post at most 3 Non-blocking findings unless `REVIEW.md` sets another limit; keep the ones that cost the most. **Pre-existing** is the exception described under Evidence; leave it out of the count line and the limit. Don't drop a real blocker to keep the review short.

When the same mistake appears in several places, post one finding that names the mistake and lists every location, so the author fixes all of them in one push.

Post the findings as one comment. If you found nothing worth raising, the whole review is `**Nothing to fix.**` and the footer. End every review with `<sub>Reviewed at <head-sha></sub>` using the full head SHA, so a later re-review knows where to start.

## Re-reviews

When someone asks for a re-review, take the SHA from the `Reviewed at` line of your last review in this thread, fetch it, and review `git diff <last-reviewed-sha> HEAD`. Say which earlier findings are resolved, and raise only new findings from the new changes. Don't raise new findings in code that hasn't changed since your last review. Accept a fix that solves the problem, even if it isn't the one you suggested. Don't repeat a finding that's still open unless the author asked about it.

If this is your third review of the PR or later and Blocking findings are still open, don't post another round of fixes. Say the approach may need rethinking, explain what keeps going wrong, and suggest a person look at it with the author.
