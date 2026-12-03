#!/usr/bin/env bash
# Publishes the Practice #13 repository to GitHub with the same issue and PR numbers as in the report:
#   Issue #1, Issue #2, PR #3 (fix/duration-feedback), Issue #4, Issue #5, PR #6 (docs/practice-13).
# Requirements: git, GitHub CLI (gh) logged in with `gh auth login`.
# Usage (run in the folder with repository.bundle and the records/ folder):
#   bash records/publish_github.sh <repo-name> [teammate-github-login]
# Only run it on a NEW, empty repository name, or the numbers will not match.
set -euo pipefail
REPO=${1:-smart-campus-room-checker}
MATE=${2:-}
HERE=$(cd "$(dirname "$0")" && pwd)
body() { tail -n +2 "$HERE/$1"; }   # issue/PR text without the "# title" line

gh auth status >/dev/null
OWNER=$(gh api user --jq .login)

# 1. Repository from the bundle (all branches and tags)
rm -rf "$REPO" && git clone -q "$HERE/../repository.bundle" "$REPO"
cd "$REPO"
for b in fix/duration-feedback docs/practice-13; do git branch -q --track "$b" "origin/$b" 2>/dev/null || true; done
git checkout -q main
git remote remove origin
gh repo create "$OWNER/$REPO" --public --description "Smart Campus Room Availability Checker – Practice #13 team workflow" \
  --source . --remote origin --push
git push -q origin main fix/duration-feedback docs/practice-13 --tags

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
  --body "$(body pr-3.md)" --label enhancement --assignee "@me" ${MATE:+--reviewer "$MATE"}

# 4. Follow-up issues #4, #5 from the AI review
gh issue create --title "Campus view uses different wording for a duration over 120 minutes" --body "$(body issue-4.md)" \
  --label ux --label follow-up
gh issue create --title "Remove the unused Supabase dependency and update vulnerable packages" --body "$(body issue-5.md)" \
  --label security --label dependencies --label follow-up

# 5. AI review log as a PR comment (the human review is written by the teammate in the GitHub UI)
gh pr comment 3 --body "$(cat "$HERE/ai-review.md")"

# 6. PR #6: report, screenshots and records (separate from the code change)
gh pr create --base main --head docs/practice-13 --title "Practice #13: report, screenshots and workflow records" \
  --body "Report, screenshots and records (issues, PR text, AI review, agent task plan, merge gate). No code changes. Refs #1 #2" \
  --label documentation --assignee "@me" ${MATE:+--reviewer "$MATE"}

# 7. Protect main: pull request with 1 approval, no direct pushes, no force-push
gh api -X PUT "repos/$OWNER/$REPO/branches/main/protection" --input - <<'JSON' >/dev/null
{"required_status_checks": null, "enforce_admins": true,
 "required_pull_request_reviews": {"required_approving_review_count": 1, "dismiss_stale_reviews": true},
 "restrictions": null, "allow_force_pushes": false, "allow_deletions": false}
JSON

# 8. Teammate access (they accept the invitation, then review PR #3 and #6)
[ -n "$MATE" ] && gh api -X PUT "repos/$OWNER/$REPO/collaborators/$MATE" -f permission=push >/dev/null

echo "Done: https://github.com/$OWNER/$REPO  (issues #1 #2 #4 #5, pull requests #3 #6)"
echo "Next: the teammate reviews PR #3 (records/human-review-checklist.md); merge only after approval."
