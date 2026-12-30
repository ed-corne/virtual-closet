# Plan: commit and push after each change

Status: approved.

## Changes

1. `CLAUDE.md`, line 11 (before `### Code`): add this section.

   ```
   ### Commit and push
   - After each approved change, commit it and push it to the remote repository.
   ```

2. `.gitignore` (new file, project root): ignore `.env*`, `node_modules/`, `.expo/`, `*.apk`, `*.keystore`, `.claude/settings.local.json`.

## Commands

1. `git init -b main`
2. `git add .gitignore CLAUDE.md "brief (2).md" plan.md design`
3. `git commit -m "Add project brief, mockups and working rules"`
4. `git remote add origin https://github.com/ed-corne/virtual-closet.git`
5. `git push -u origin main`
