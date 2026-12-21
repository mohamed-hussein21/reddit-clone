# Git workflow

## Branches

- `main` → always working. Only the integrator merges into it, after a review.
- One branch per member: `mohamed`, `fatma`, `reem`, `youssef`, `omar`, `mark`.

## Daily flow

```bash
# 1) Start from the latest main
git checkout <your-name>
git fetch origin
git merge origin/main --no-edit

# 2) Work, then commit and push to your own branch
git add <files>
git commit -m "feat(votes): add vote endpoint"
git push origin <your-name>
```

Then tell the integrator the branch is ready for review.

## Review and merge (integrator)

```bash
git fetch origin
git log --stat --oneline origin/main..origin/<name>     # what is new
git merge-base --is-ancestor origin/main origin/<name>  # is it up to date with main?

git checkout main
git pull origin main
git merge --ff-only origin/<name>
git push origin main
```

- Merges are **fast-forward only**, so `main` keeps a straight history and each commit keeps its author.
- If the branch is behind `main`, its owner runs `git merge origin/main --no-edit` and pushes again before the merge.
- If the review finds a problem, the owner fixes it in a new commit on the same branch.

## Commit messages (Conventional Commits)

`feat:` new feature · `fix:` bug fix · `docs:` docs · `style:` formatting · `refactor:` · `test:` · `chore:`

## Rules

- Never commit `.env` or any key or password.
- Merge `origin/main` into your branch before starting new work.
- Use `git merge`, never `git rebase` or `git push --force` on a branch that was already pushed.
- Edit only the files of your part. To change a teammate's file, ask them first.
