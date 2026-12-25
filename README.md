# Solution journal and weekly mocks

## Setup (browser only)
1. Create a public repo and upload these files. Branch: `main`.
2. If `.github/workflows/site.yml` didn't upload, use **Add file > Create new file**, type that path, and paste the contents.
3. **Settings > Pages > Source: GitHub Actions**.
4. **Actions > Journal and mocks > Run workflow**.

## Add a solution
Copy `journal/_template.md` to a new file such as `journal/my-first-proof.md` and edit it.
Files starting with `_` are not published.

## Add problems for mocks
Upload a CSV to `data/` with these column names:

`title,subject,difficulty,statement,aops`

`source` works instead of `title`, and `link` instead of `aops`. A missing subject counts as combinatorics.
Each row needs a statement or a link. You can also use `data/problems.json` with the same field names.

Difficulty used: combinatorics 4-6, geometry 6-8, number theory 4-8.
A mock has one problem per subject, never repeats one, and runs every Saturday.
GitHub can start scheduled runs late, and pauses schedules after 60 days without repo activity.

The repo is public, so your journal and problem bank are visible to everyone.
