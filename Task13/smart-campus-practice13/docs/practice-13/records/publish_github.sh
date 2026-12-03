#!/usr/bin/env bash
# Publishes the Practice #13 repository to GitHub with the same issue and PR numbers as in the report:
#   Issue #1, Issue #2, PR #3 (fix/duration-feedback), Issue #4, Issue #5, PR #6 (docs/practice-13),
#   both pull requests merged with the reviewed merge commits from the bundle.
# Requirements: git, GitHub CLI (gh) logged in with `gh auth login`.
# Usage (run in the folder with repository.bundle and the records/ folder):
#   bash records/publish_github.sh [repo-name]
# Only run it on a NEW, empty repository name, or the numbers will not match.
set -euo pipefail
REPO=${1:-smart-campus-room-checker}
HERE=$(cd "$(dirname "$0")" && pwd)
body() { tail -n +2 "$HERE/$1"; }   # issue/PR text without the "# title" line

gh auth status >/dev/null
OWNER=$(gh api user --jq .login)

# 1. Repository from the bundle. main is first pushed at the baseline (47d8728) so that the
#    pull requests show their real diffs; the merge commits are pushed in step 6.
rm -rf "$REPO" && git clone -q "$HERE/../repository.bundle" "$REPO"
cd "$REPO"
for b in main fix/duration-feedback docs/practice-13; do git branch -q -f "$b" "origin/$b" 2>/dev/null || true; done
git checkout -q main
git remote remove origin
gh repo create "$OWNER/$REPO" --public --description "Smart Campus Room Availability Checker – Practice #13 team workflow"
gh auth setup-git
git remote add origin "https://github.com/$OWNER/$REPO.git"
git push -q origin p13-baseline:refs/heads/main
git push -q origin fix/duration-feedback docs/practice-13 p13-baseline

# 2. Labels
for l in "enhancement:a2eeef" "ux:fbca04" "validation:1d76db" "priority: medium:d93f0b" "test:0e8a16" \
         "regression:0e8a16" "follow-up:8250df" "security:b60205" "dependencies:0366d6" "documentation:0075ca"; do
  gh label create "${l%%:*}" --color "${l##*:}" --force >/dev/null
done

# 3. Issues #1, #2 and PR #3 (numbers are shared by issues and pull requests)
gh issue create --title "Improve feedback for a duration over 120 minutes" --body "$(body issue-1.md)" \
  --label enhancement --label ux --label validation --label "priority: medium" --assignee "@me"
gh issue create --title "Add a regression test for a 121-minute request" --body "$(body issue-2.md)" \
  --label test --label regression --label "priority: medium" --assignee "@me"
gh pr create --base main --head fix/duration-feedback --title "Clearer feedback for a duration over 120 minutes" \
  --body "$(body pr-3.md)" --label enhancement --assignee "@me"

# 4. Follow-up issues #4, #5 from the AI review, then PR #6 with the report
gh issue create --title "Campus view uses different wording for a duration over 120 minutes" --body "$(body issue-4.md)" \
  --label ux --label follow-up
gh issue create --title "Remove the unused Supabase dependency and update vulnerable packages" --body "$(body issue-5.md)" \
  --label security --label dependencies --label follow-up
gh pr create --base main --head docs/practice-13 --title "Practice #13: report, screenshots and workflow records" \
  --body "Report, screenshots and records (issues, PR text, reviews, agent task plan, merge gate). No code changes. Refs #1 #2" \
  --label documentation --assignee "@me"

# 5. Review records as PR comments (AI review in three roles, review 2 with both rounds)
gh pr comment 3 --body "$(cat "$HERE/ai-review.md")"
gh pr comment 3 --body "$(cat "$HERE/review-2-pr-3.md")"
gh pr comment 6 --body "$(cat "$HERE/review-pr-6.md")"

# 6. Push the approved merge commits: GitHub marks PR #3 and PR #6 as merged and
#    closes #1 and #2 ("Fixes #1, closes #2" in the merge commit message).
git push -q origin main p13-final

# 7. Protect main from now on: pull request with 1 approval, no direct or force pushes
gh api -X PUT "repos/$OWNER/$REPO/branches/main/protection" --input - <<'JSON' >/dev/null
{"required_status_checks": null, "enforce_admins": true,
 "required_pull_request_reviews": {"required_approving_review_count": 1, "dismiss_stale_reviews": true},
 "restrictions": null, "allow_force_pushes": false, "allow_deletions": false}
JSON

echo "Done: https://github.com/$OWNER/$REPO  (issues #1 #2 #4 #5, pull requests #3 #6)"
