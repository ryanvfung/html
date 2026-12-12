# agents-baseline-review.md — Fresh-eyes sub-agent review

- Spin up a subagent with minimal context using a cheap model to review your changes for fresh-eyes problems.
- Carve-out: skip sub-agent review for trivial/low-risk changes (e.g., typo fixes, single-line docs edits) to avoid overengineering per `agents-baseline-quality-bar.md` (scope discipline).
- Model/cost bound: prefer the cheapest available model; one review subagent per change set; do not chain multiple reviewers unless findings conflict.
- A/B a prose prompt change on one real incident-shaped input before shipping it. A string-presence contract test says nothing about model behaviour.
- Reviewer-fabricates-unchosen-constants (pointer): forbid inventing constants, give a legal-vocabulary list, and require a spike when a value is unknown. The owning prompt rule lives in `review-plan-heavy/review_config.yaml`.
- Review the fixes too (pointer): re-review the fix delta and keep a per-finding resolution table with an evidence command. Owned by `verify-code` § Fix review (see the glossary entry on fix review).
