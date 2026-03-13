import { QuizQuestion } from "@/types";

export const undoingQuizzes: Record<string, QuizQuestion[]> = {
  "restore-unstage": [
    {
      question:
        "You edited `config.json` and accidentally introduced a syntax error. You haven't staged or committed the change. How do you discard the working tree change and restore the file to the last committed state?",
      options: [
        "git reset HEAD config.json",
        "git restore config.json",
        "git checkout HEAD -- config.json",
        "Both B and C work correctly",
      ],
      correctIndex: 3,
      explanation:
        "`git restore config.json` is the modern command for discarding working tree changes; `git checkout HEAD -- config.json` is the older equivalent and still works. Both restore the file to its last committed state. `git reset HEAD` would unstage a staged file, not discard working changes.",
    },
    {
      question:
        "You run `git add auth.ts` and then realize you're not ready to commit that file yet. You want to unstage it but keep your changes in the working tree. What command do you use?",
      options: [
        "git restore --staged auth.ts",
        "git restore auth.ts",
        "git reset --hard HEAD auth.ts",
        "git checkout -- auth.ts",
      ],
      correctIndex: 0,
      explanation:
        "`git restore --staged auth.ts` removes the file from the staging area (index) while leaving your working tree changes intact. `git restore auth.ts` (without `--staged`) would discard the working tree changes entirely — the opposite of what you want.",
    },
    {
      question:
        "You ran `git add .` and staged 10 files. You want to unstage all of them at once without losing any working tree changes. What command does this?",
      options: [
        "git restore --staged .",
        "git reset HEAD",
        "git reset --mixed HEAD",
        "All of the above work",
      ],
      correctIndex: 3,
      explanation:
        "All three commands unstage all staged changes while preserving working tree modifications. `git reset HEAD` and `git reset --mixed HEAD` are equivalent (mixed is the default mode). `git restore --staged .` is the modern preferred syntax. Choose whichever your team's workflow prefers.",
    },
    {
      question:
        "You've been editing `README.md` but you want to see what the file looked like two commits ago without changing your current working state. What command lets you view the historical version?",
      options: [
        "git restore --source HEAD~2 README.md",
        "git show HEAD~2:README.md",
        "git restore README.md --from HEAD~2",
        "git checkout HEAD~2 README.md",
      ],
      correctIndex: 1,
      explanation:
        "`git show HEAD~2:README.md` prints the file content from two commits ago to stdout without modifying your working tree. If you actually want to restore the file to that older state in your working tree, `git restore --source HEAD~2 README.md` would do that — but the question asks to view without changing.",
    },
    {
      question:
        "You want to restore a specific file to the version from a particular commit SHA `a1b2c3d`. Which command is correct?",
      options: [
        "git restore --source=a1b2c3d -- filename.txt",
        "git restore filename.txt a1b2c3d",
        "git reset a1b2c3d filename.txt",
        "git checkout filename.txt a1b2c3d",
      ],
      correctIndex: 0,
      explanation:
        "`git restore --source=<commit> -- <file>` restores the file from the specified commit into your working tree (and optionally the index with `--staged`). The `--` separator is important when filenames could be mistaken for branch names. `git reset <commit> <file>` affects only the index, not the working tree.",
    },
    {
      question:
        "A teammate tells you to run `git checkout -- .` to discard all working tree changes. You have 20 modified files. What will happen and what is a safer modern alternative?",
      options: [
        "`git checkout -- .` will prompt for confirmation; the modern alternative is `git restore --staged .`",
        "`git checkout -- .` will discard ALL working tree changes immediately with no undo; the modern alternative is `git restore .`",
        "`git checkout -- .` will stash the changes first; the modern alternative is `git stash drop`",
        "`git checkout -- .` only discards tracked files; use `git clean -fd` to also remove untracked files",
      ],
      correctIndex: 1,
      explanation:
        "`git checkout -- .` immediately discards all working tree modifications with no confirmation or undo — the changes are gone permanently. The modern equivalent is `git restore .`. Neither removes untracked files; use `git clean -fd` for that. Always be certain before running this command.",
    },
    {
      question:
        "You accidentally deleted `src/utils/helpers.ts` from your working tree. The file is tracked and the deletion is not yet staged. How do you recover it?",
      options: [
        "git restore src/utils/helpers.ts",
        "git checkout -- src/utils/helpers.ts",
        "git reset HEAD src/utils/helpers.ts",
        "Both A and B recover the file",
      ],
      correctIndex: 3,
      explanation:
        "`git restore <file>` and `git checkout -- <file>` both restore a tracked file that has been deleted (or modified) in the working tree from the index/HEAD. Since the deletion hasn't been staged, both commands bring the file back from the index.",
    },
    {
      question:
        "You staged a deletion: `git rm important.config`. Before committing, you realize it was a mistake. How do you undo both the staging and restore the file?",
      options: [
        "git restore important.config",
        "git restore --staged important.config && git restore important.config",
        "git reset HEAD important.config",
        "git checkout HEAD -- important.config",
      ],
      correctIndex: 1,
      explanation:
        "When a file is staged for deletion, you need two steps: `git restore --staged important.config` unstages the deletion (restoring the file to the index), then `git restore important.config` restores it to the working tree. `git checkout HEAD -- important.config` also accomplishes both in one step.",
    },
    {
      question:
        "You want to discard changes in your working tree for all files in the `src/` directory but keep changes to files outside it. Which command achieves this?",
      options: [
        "git restore src/",
        "git checkout -- src/",
        "git restore --worktree src/",
        "Both A and B work correctly",
      ],
      correctIndex: 3,
      explanation:
        "`git restore src/` and `git checkout -- src/` both accept a path argument (directory or glob) and only discard changes within that path. The `--worktree` flag is the default for `git restore`, so it's redundant. Files outside `src/` are untouched.",
    },
    {
      question:
        "You ran `git restore --staged --worktree auth.ts`. What does this command do?",
      options: [
        "Unstages `auth.ts` but leaves working tree changes intact",
        "Discards working tree changes in `auth.ts` but leaves it staged",
        "Both unstages `auth.ts` AND discards working tree changes, restoring it fully to HEAD",
        "Creates a backup of `auth.ts` before restoring",
      ],
      correctIndex: 2,
      explanation:
        "Using both `--staged` and `--worktree` flags together restores the file to HEAD in both the index and the working tree — a full discard of all changes. This is equivalent to `git checkout HEAD -- auth.ts`. It's the nuclear option for a single file.",
    },
  ],

  "commit-amend": [
    {
      question:
        "You just committed but noticed a typo in the commit message. No one else has pulled this branch. How do you fix just the message without changing any files?",
      options: [
        "git commit --amend -m 'Corrected message'",
        "git rebase -i HEAD~1 and change 'pick' to 'reword'",
        "git reset --soft HEAD~1 && git commit -m 'Corrected message'",
        "All three approaches work",
      ],
      correctIndex: 3,
      explanation:
        "All three methods fix the commit message. `--amend -m` is the fastest for simple message fixes. `rebase -i reword` opens your editor for the message. `reset --soft + recommit` is the manual equivalent. Since no one has pulled, rewriting this commit is safe.",
    },
    {
      question:
        "You committed your changes and immediately realized you forgot to include `tests/auth.test.ts` in the commit. How do you add it to the last commit?",
      options: [
        "git add tests/auth.test.ts && git commit --amend --no-edit",
        "git add tests/auth.test.ts && git commit --fix HEAD",
        "git cherry-pick HEAD && git add tests/auth.test.ts",
        "git commit --patch tests/auth.test.ts HEAD",
      ],
      correctIndex: 0,
      explanation:
        "`git add tests/auth.test.ts` stages the forgotten file, then `git commit --amend --no-edit` adds it to the last commit while keeping the original commit message unchanged. This is clean and avoids cluttering history with a 'forgot to add' fix commit.",
    },
    {
      question:
        "You used `git commit --amend` to fix a commit that you already pushed to a shared `main` branch that 5 other developers are actively using. What is the consequence?",
      options: [
        "No consequence; GitHub handles amended commits gracefully",
        "The amended commit has a new SHA; other developers' local histories will diverge, causing confusion and merge conflicts",
        "The amendment automatically propagates to all developers' local repositories",
        "Git will refuse to amend a commit that has already been pushed",
      ],
      correctIndex: 1,
      explanation:
        "Amending a commit rewrites it with a new SHA. Other developers who pulled the original commit now have a different history. When they try to push or pull, they'll see conflicts between the original and amended commit. Never amend published commits on shared branches — use a new fixup commit instead.",
    },
    {
      question:
        "You want to amend the last commit to change both the files and the commit message. What is the correct procedure?",
      options: [
        "git add <changed-files> && git commit --amend",
        "git commit --amend --all",
        "git add <changed-files> && git commit --amend --no-edit && git commit --amend -m 'New message'",
        "git stage --amend <changed-files> && git commit",
      ],
      correctIndex: 0,
      explanation:
        "`git add <changed-files>` stages the additional changes, then `git commit --amend` (without `--no-edit`) opens your editor with the previous commit message pre-filled, letting you edit both the staged content and the message simultaneously in one command.",
    },
    {
      question:
        "You're on a personal feature branch that you've already pushed to the remote. You want to amend the last commit to clean it up before requesting review. What is the right approach?",
      options: [
        "Avoid amending pushed commits; instead create a new fixup commit",
        "git commit --amend && git push --force-with-lease origin feature",
        "git commit --amend && git push origin feature (regular push will work)",
        "git revert HEAD && git commit with the corrected changes",
      ],
      correctIndex: 1,
      explanation:
        "On a personal feature branch (not yet reviewed or depended on by others), amending and force-pushing with `--force-with-lease` is acceptable workflow hygiene. `--force-with-lease` protects against accidentally overwriting someone else's push to the same branch. A regular push would be rejected due to diverged history.",
    },
    {
      question:
        "You have a commit with an incorrect author email. You want to fix it in the last commit only. Which command corrects the author information?",
      options: [
        "git commit --amend --author='Name <correct@email.com>'",
        "git config user.email correct@email.com && git commit --amend --no-edit",
        "git commit --amend --reset-author",
        "A is correct for setting a specific author; C is correct for using current git config identity",
      ],
      correctIndex: 3,
      explanation:
        "`--author='Name <email>'` sets a specific author explicitly. `--reset-author` reuses the committer identity from your current git config (after you've corrected it). Both are valid depending on whether you want to set a specific value or infer from config. Option B would also work.",
    },
    {
      question:
        "A developer runs `git commit --amend` on a merge commit by mistake. What happened?",
      options: [
        "Nothing; git refuses to amend merge commits",
        "The merge commit was rewritten with a new SHA, potentially breaking the branch structure for anyone who had pulled it",
        "The merge was undone and both parent branches were separated again",
        "Only the commit message changed; the merge structure was preserved",
      ],
      correctIndex: 1,
      explanation:
        "`git commit --amend` works on merge commits just as it does on regular commits — it rewrites the commit (even a merge commit) with a new SHA. The two-parent structure is preserved, but the SHA changes. Anyone who pulled the original merge commit now has diverging history.",
    },
    {
      question:
        "You want to amend the last commit but you're worried about accidentally changing the commit timestamp and affecting reproducibility. What flag preserves the original commit date?",
      options: [
        "git commit --amend --no-date",
        "git commit --amend --reset-author (which keeps timestamps)",
        "git commit --amend --date=now",
        "git commit --amend --date=\"$(git log -1 --format=%cd)\"",
      ],
      correctIndex: 3,
      explanation:
        "There's no built-in flag to preserve the original date automatically. You explicitly pass the original date with `--date=\"$(git log -1 --format=%cd)\"` which reads the previous commit's committer date and reuses it. This is useful in release workflows where commit timestamps matter.",
    },
    {
      question:
        "You accidentally staged and committed a 50MB binary file. It's the most recent commit on your local branch that hasn't been pushed. What is the fastest way to undo this?",
      options: [
        "git rm --cached largefile.bin && git commit --amend --no-edit",
        "git reset --soft HEAD~1 && git restore --staged largefile.bin && git commit",
        "git revert HEAD to undo the commit",
        "Both A and B achieve the same result",
      ],
      correctIndex: 3,
      explanation:
        "Both approaches remove the binary file from the last commit. Option A (`git rm --cached` + `--amend`) does it in-place. Option B (`reset --soft` + unstage + recommit) takes an extra step but gives you more control over the final commit. Since it hasn't been pushed, either is fine.",
    },
    {
      question:
        "Your team uses a CI system that tags each commit with a build number via a post-commit hook. After running `git commit --amend`, the CI tag is missing on the amended commit. Why?",
      options: [
        "Amend only updates the commit message, not the associated metadata",
        "`--amend` creates a completely new commit object; post-commit hooks do not automatically re-run on the amended commit in all git versions",
        "The CI system caches commit SHAs and ignores amended commits",
        "Post-commit hooks never run on amended commits by design",
      ],
      correctIndex: 1,
      explanation:
        "`git commit --amend` rewrites the commit but the behavior of hooks during an amend can vary — in many configurations the post-commit hook does run, but the new commit SHA won't match what CI already tagged. CI systems track commit SHAs, and the amended commit has a new SHA, orphaning any existing build associations.",
    },
  ],

  "reset-modes": [
    {
      question:
        "You made 3 commits on a feature branch that you want to squash into one before merging. You want to keep all the file changes staged. Which reset mode do you use?",
      options: [
        "git reset --hard HEAD~3",
        "git reset --mixed HEAD~3",
        "git reset --soft HEAD~3",
        "git reset --keep HEAD~3",
      ],
      correctIndex: 2,
      explanation:
        "`git reset --soft HEAD~3` moves the branch pointer back 3 commits but leaves all changes from those 3 commits staged in the index. You can then run `git commit` to create a single squash commit. `--mixed` unstages the changes; `--hard` discards them entirely.",
    },
    {
      question:
        "You committed some debug logging statements you forgot to remove. You want to undo the last commit, unstage everything, and have the changes sitting in your working tree so you can clean them up. Which command does this?",
      options: [
        "git reset --soft HEAD~1",
        "git reset --mixed HEAD~1",
        "git reset --hard HEAD~1",
        "git revert HEAD",
      ],
      correctIndex: 1,
      explanation:
        "`git reset --mixed HEAD~1` (the default mode) moves the branch pointer back one commit and unstages the changes, placing them back in the working tree as unstaged modifications. You can then edit the files, stage only what you want, and recommit.",
    },
    {
      question:
        "You committed experimental code that you now want to completely discard — the changes are wrong and you don't need them at all. The commit has not been pushed. Which command discards everything?",
      options: [
        "git reset --soft HEAD~1",
        "git reset --mixed HEAD~1",
        "git reset --hard HEAD~1",
        "git revert HEAD",
      ],
      correctIndex: 2,
      explanation:
        "`git reset --hard HEAD~1` moves the branch pointer back one commit AND discards all changes in both the staging area and working tree. The experimental code is gone from your working directory. Use with caution — there is no easy undo (though `git reflog` can recover the lost commit).",
    },
    {
      question:
        "A developer runs `git reset --hard origin/main` on their local `main` branch. What exactly happens?",
      options: [
        "The local branch is moved to match `origin/main` exactly; all local commits not in `origin/main` are lost from the working tree",
        "The local branch is moved to match `origin/main` but local commits are stashed automatically",
        "Only the staging area is reset; the working tree is unchanged",
        "Git prompts for confirmation before discarding local commits",
      ],
      correctIndex: 0,
      explanation:
        "`git reset --hard origin/main` moves the local branch pointer to `origin/main` and resets both the index and working tree to match — any local commits and working tree modifications not in `origin/main` are discarded without warning. This is a destructive operation with no built-in confirmation.",
    },
    {
      question:
        "You want to unstage all files you've added with `git add` but keep your working tree changes. You don't want to move the branch pointer at all. What mode achieves this?",
      options: [
        "git reset --soft HEAD",
        "git reset --mixed HEAD",
        "git reset --hard HEAD",
        "git reset --keep HEAD",
      ],
      correctIndex: 1,
      explanation:
        "`git reset --mixed HEAD` resets the index to match HEAD (effectively unstaging everything) while leaving the working tree untouched. Since HEAD doesn't move (you're resetting to HEAD itself), no commit history changes. This is a common 'unstage all' operation.",
    },
    {
      question:
        "You used `git reset --hard HEAD~5` to go back 5 commits, but immediately realize you reset too far. How can you recover the 5 commits?",
      options: [
        "You cannot recover them; `--hard` permanently deletes commits",
        "Run `git reset --hard ORIG_HEAD` to return to the state before the reset",
        "Run `git reflog` to find the SHA of the original HEAD, then `git reset --hard <SHA>`",
        "Both B and C work to recover the commits",
      ],
      correctIndex: 3,
      explanation:
        "Git keeps a special ref `ORIG_HEAD` after destructive operations like reset, making `git reset --hard ORIG_HEAD` a quick undo. Alternatively, `git reflog` shows the full history of HEAD movements and you can reset to any previous SHA. The commits are not immediately deleted — they exist in the object store until garbage collection.",
    },
    {
      question:
        "What is the key difference between `git reset --soft HEAD~1` and `git reset --mixed HEAD~1`?",
      options: [
        "`--soft` keeps changes staged; `--mixed` unstages changes but keeps them in the working tree",
        "`--soft` keeps changes in the working tree; `--mixed` discards all changes",
        "`--soft` moves only the HEAD pointer; `--mixed` also moves the branch pointer",
        "`--soft` works on single files; `--mixed` operates on the entire repository",
      ],
      correctIndex: 0,
      explanation:
        "Both `--soft` and `--mixed` preserve your working tree changes and move the branch pointer. The difference is the index: `--soft` leaves the changes staged (ready to commit), while `--mixed` unstages them into the working tree. Neither mode deletes any file content.",
    },
    {
      question:
        "You have uncommitted changes in your working tree and you try `git reset --hard HEAD`. What happens to your uncommitted changes?",
      options: [
        "They are stashed automatically before the reset",
        "They are discarded permanently — the working tree is reset to match HEAD",
        "Git aborts the reset because you have uncommitted changes",
        "Only staged changes are discarded; unstaged changes are preserved",
      ],
      correctIndex: 1,
      explanation:
        "`git reset --hard HEAD` discards ALL uncommitted changes — both staged and unstaged — in the working tree without any confirmation. This is equivalent to `git restore .` combined with `git restore --staged .`. If the changes are untracked files, `--hard` does NOT remove them; use `git clean` for that.",
    },
    {
      question:
        "Your local branch has 2 commits that diverged from `origin/main`. You want to discard your 2 commits AND any local modifications and exactly match the remote. What is the correct sequence?",
      options: [
        "git fetch origin && git reset --hard origin/main",
        "git pull origin main --force",
        "git reset --hard origin/main (without fetching first)",
        "git checkout origin/main",
      ],
      correctIndex: 0,
      explanation:
        "`git fetch origin` first ensures your `origin/main` tracking ref is up to date with the actual remote. Then `git reset --hard origin/main` moves your local branch to match it exactly. Without fetching first, `origin/main` might be stale and you'd reset to an outdated state.",
    },
    {
      question:
        "You run `git reset --soft HEAD~2` and then `git commit -m 'Combined feature commit'`. What is the net result?",
      options: [
        "The last 2 commits are deleted and a new commit is created with an empty diff",
        "The last 2 commits are squashed: all their changes are staged and recommitted as one new commit",
        "Only the commit messages are merged; the file changes remain as two separate commits",
        "A merge commit is created combining the two previous commits",
      ],
      correctIndex: 1,
      explanation:
        "`git reset --soft HEAD~2` moves the branch pointer back 2 commits while keeping all changes from those commits staged. Running `git commit` then packages all those staged changes into one new commit. This is manual squashing and produces the same result as `git rebase -i` with `squash`.",
    },
  ],

  "revert-commit": [
    {
      question:
        "A bug was introduced by commit `a4f8e21` on the `main` branch three days ago. Ten developers have pulled since then. How do you safely undo that commit without rewriting shared history?",
      options: [
        "git reset --hard a4f8e21~1 && git push --force origin main",
        "git revert a4f8e21",
        "git cherry-pick -R a4f8e21",
        "git checkout a4f8e21~1 -- . && git commit",
      ],
      correctIndex: 1,
      explanation:
        "`git revert a4f8e21` creates a NEW commit that applies the inverse of the changes introduced by that commit, leaving the original commit intact in history. This is safe for shared branches because it doesn't rewrite history — other developers can simply pull the revert commit.",
    },
    {
      question:
        "You run `git revert HEAD`. What happens to your repository state?",
      options: [
        "The last commit is deleted from history",
        "A new commit is created that reverses the changes from the last commit; HEAD moves forward to the revert commit",
        "The last commit is moved to a 'reverted' branch automatically",
        "The working tree is reset to the state before the last commit but no new commit is created",
      ],
      correctIndex: 1,
      explanation:
        "`git revert HEAD` creates a new commit that undoes all changes introduced by HEAD. The original commit remains in history. HEAD advances to point to the new revert commit. Your working tree reflects the state as if that last commit was never applied.",
    },
    {
      question:
        "You need to revert three consecutive commits (`c1`, `c2`, `c3` from oldest to newest, where `c3` is HEAD). You want to produce a single revert commit rather than three separate ones. How do you do this?",
      options: [
        "git revert c1..c3 --no-commit && git commit -m 'Revert c1 through c3'",
        "git revert HEAD~3..HEAD --no-commit && git commit -m 'Revert three commits'",
        "git revert HEAD~2..HEAD --no-commit && git commit -m 'Revert three commits'",
        "git revert -n HEAD~3..HEAD && git commit -m 'Revert three commits'",
      ],
      correctIndex: 2,
      explanation:
        "`HEAD~2..HEAD` is a range covering 3 commits (HEAD~2, HEAD~1, HEAD). The `-n` / `--no-commit` flag stages all the reversals without creating intermediate commits, so you can then create one summary revert commit. `HEAD~3..HEAD` would cover 4 commits.",
    },
    {
      question:
        "While reverting commit `abc1234`, you encounter a conflict. What should you do?",
      options: [
        "Run `git revert --abort` and use `git reset --hard` instead",
        "Resolve the conflict, stage the resolved files, then run `git revert --continue`",
        "Run `git revert --skip` to skip the conflicting revert",
        "Resolve the conflict, then run `git commit` to complete the revert",
      ],
      correctIndex: 1,
      explanation:
        "When `git revert` encounters a conflict, it pauses and leaves conflict markers in the file. Resolve the conflict manually, stage the resolved files with `git add`, then run `git revert --continue` to complete the revert and create the revert commit.",
    },
    {
      question:
        "You want to undo a commit that's in the middle of the history — not the most recent one. Specifically, you want to undo commit `b2f1a9` which is 5 commits back. What is the safest approach on a shared branch?",
      options: [
        "git reset --hard b2f1a9~1 && git cherry-pick b2f1a9~1..HEAD",
        "git rebase -i b2f1a9~1 and delete the commit",
        "git revert b2f1a9",
        "git checkout b2f1a9~1 -- . && git commit -m 'Undo b2f1a9'",
      ],
      correctIndex: 2,
      explanation:
        "`git revert b2f1a9` is the safest option on shared branches because it adds a new commit that reverses the specific commit's changes without touching history. Rebase and reset rewrite history, which is dangerous when others have pulled. The revert may conflict with subsequent changes — resolve those as part of the revert.",
    },
    {
      question:
        "A developer asks: 'When should I use `git revert` vs `git reset` to undo a commit?' What is the correct guiding principle?",
      options: [
        "Use `git revert` for large changes and `git reset` for small ones",
        "Use `git revert` for commits on shared/public branches; use `git reset` only for local unpublished commits",
        "Use `git reset` when you want to keep the changes in your working tree; `git revert` discards them permanently",
        "`git revert` is for reverting merges; `git reset` is for reverting regular commits",
      ],
      correctIndex: 1,
      explanation:
        "`git revert` is safe for shared/published branches because it preserves history. `git reset` rewrites history, which breaks the workflow of anyone who has pulled. Use `git reset` freely on local branches that haven't been shared, and `git revert` on any branch that others have access to.",
    },
    {
      question:
        "You revert a merge commit with `git revert -m 1 <merge-commit-sha>`. What does the `-m 1` flag mean?",
      options: [
        "It reverts only the first file changed in the merge commit",
        "It specifies parent number 1 as the mainline, reverting the changes introduced by the other parent",
        "It creates the revert commit in 1 step without opening an editor",
        "It limits the revert to only 1 commit back in history",
      ],
      correctIndex: 1,
      explanation:
        "Merge commits have two parents. `-m 1` tells git which parent is the 'mainline' — the branch you merged INTO. The revert undoes everything the merged branch introduced relative to that mainline. Without this flag, git doesn't know which side of the merge to consider the baseline.",
    },
    {
      question:
        "After reverting a commit that introduced a feature, a product manager asks to re-introduce the same feature two weeks later. A developer tries `git revert <revert-commit-sha>`. Does this work?",
      options: [
        "No, you cannot revert a revert — use `git cherry-pick` instead",
        "Yes, reverting the revert commit reapplies the original changes, effectively re-introducing the feature",
        "Only partially; some files may be restored but others will conflict",
        "No, the original feature commit must be cherry-picked directly",
      ],
      correctIndex: 1,
      explanation:
        "Reverting a revert commit is perfectly valid — it creates a new commit that undoes the revert, reapplying the original changes. This is standard practice: `git revert <revert-sha>` brings the feature back. Any conflicts with code changes made in the interim must be resolved.",
    },
    {
      question:
        "You run `git revert HEAD --no-edit`. What does `--no-edit` do in this context?",
      options: [
        "Skips staging the reverted changes so you can review them first",
        "Uses the auto-generated revert message without opening the editor",
        "Reverts the commit without creating a new commit (stages only)",
        "Prevents the revert from modifying any files in the working tree",
      ],
      correctIndex: 1,
      explanation:
        "`--no-edit` tells git to use the automatically generated revert commit message (e.g., 'Revert \"original commit message\"') without opening your editor. Useful in scripts, CI pipelines, or when the auto-message is sufficient. Use without `--no-edit` when you need to write a detailed explanation for the revert.",
    },
    {
      question:
        "After reverting a commit on `main`, a junior developer re-introduces the same bug because they started their feature branch before the revert. When they merge, the reverted commit is not in their branch's history. What does git do?",
      options: [
        "Git detects the conflict with the revert and asks which version to keep",
        "The merge brings back the bug because from git's perspective, the original commit's changes were never in the feature branch to be reversed",
        "Git automatically applies the revert to their branch during the merge",
        "The merge fails with an error about conflicting reverts",
      ],
      correctIndex: 1,
      explanation:
        "This is a known gotcha with `git revert`. If a feature branch started before the revert, it doesn't contain the revert commit. When merged, git sees the original bug-introducing changes as new and applies them again. The solution is to rebase the feature branch onto `main` after the revert before merging.",
    },
  ],

  stash: [
    {
      question:
        "You're halfway through implementing a feature when your manager asks you to fix a critical bug on `main` immediately. Your working tree is messy with uncommitted changes. What do you do?",
      options: [
        "Commit the incomplete work with a 'WIP' message, switch to main, fix the bug, then come back",
        "git stash, checkout main, fix the bug, commit and push, then git checkout feature && git stash pop",
        "git reset --hard to clean up, then switch to main",
        "Open a new terminal and clone the repo again to fix the bug in isolation",
      ],
      correctIndex: 1,
      explanation:
        "`git stash` saves your uncommitted changes (both staged and unstaged) onto a stack and reverts your working tree to HEAD, letting you switch branches cleanly. After fixing the bug, `git stash pop` restores your changes and removes them from the stash stack.",
    },
    {
      question:
        "You run `git stash` but later realize you need to apply the stashed changes to a different branch. How do you apply the stash to the new branch?",
      options: [
        "git stash move <branch>",
        "git checkout <branch> && git stash pop",
        "git stash branch <branch> stash@{0}",
        "Both B and C work; C additionally creates the branch if it doesn't exist",
      ],
      correctIndex: 3,
      explanation:
        "`git checkout <branch> && git stash pop` works if the branch already exists. `git stash branch <branchname>` creates a NEW branch from the commit where you stashed, applies the stash, and drops it — very useful when you realize the changes belong on a new branch.",
    },
    {
      question:
        "You have 4 items in your stash. How do you list them to find the one you need?",
      options: [
        "git stash show --all",
        "git stash list",
        "git stash log",
        "git log stash@{0..4}",
      ],
      correctIndex: 1,
      explanation:
        "`git stash list` shows all stash entries with their reference names (e.g., `stash@{0}`, `stash@{1}`) and the branch/commit context they were created from. To see the actual diff of a specific entry, use `git stash show -p stash@{n}`.",
    },
    {
      question:
        "What is the difference between `git stash pop` and `git stash apply`?",
      options: [
        "`pop` applies the stash and creates a commit; `apply` only stages the changes",
        "`pop` applies the stash and removes it from the stash list; `apply` applies it but keeps it in the stash list",
        "`apply` only works on the most recent stash; `pop` can target any stash entry",
        "`pop` fails if there are conflicts; `apply` forces the application",
      ],
      correctIndex: 1,
      explanation:
        "`git stash pop` = apply + drop: it restores the stash and removes the entry from the stack. `git stash apply` restores the stash but keeps the entry, allowing you to apply the same stash to multiple branches or keep it as a safety net. Both can be given a specific `stash@{n}` reference.",
    },
    {
      question:
        "You stash your changes, pull the latest from remote, and then `git stash pop` produces a conflict. What should you do?",
      options: [
        "Run `git stash pop --force` to override the conflict",
        "Resolve the conflict markers manually, then `git add` the resolved files (the stash has already been applied)",
        "Run `git stash pop --abort` to cancel and start over",
        "Run `git stash apply --no-conflict` to skip conflicting files",
      ],
      correctIndex: 1,
      explanation:
        "When `git stash pop` conflicts, the stash entry is NOT automatically dropped (unlike a clean pop). The conflicting files have conflict markers. Resolve them manually, then `git add` the resolved files. The stash entry remains in the list until you explicitly `git stash drop stash@{0}`.",
    },
    {
      question:
        "You want to save your stash with a descriptive name so you can identify it later in `git stash list`. How do you create a named stash?",
      options: [
        "git stash --name 'WIP: user auth refactor'",
        "git stash save 'WIP: user auth refactor'",
        "git stash push -m 'WIP: user auth refactor'",
        "Both B and C work; push -m is the newer preferred syntax",
      ],
      correctIndex: 3,
      explanation:
        "Both `git stash save 'message'` (older) and `git stash push -m 'message'` (newer, preferred) create a stash with a custom message. The message appears in `git stash list`. `git stash push` also supports additional flags like `--keep-index` and path specs, making it more versatile.",
    },
    {
      question:
        "You have untracked new files in your working tree along with modified tracked files. You run `git stash`. What happens to the untracked files?",
      options: [
        "Untracked files are stashed along with modified files by default",
        "Untracked files are NOT stashed by default; they remain in the working tree",
        "Untracked files are deleted from the working tree",
        "Git asks whether to include untracked files before stashing",
      ],
      correctIndex: 1,
      explanation:
        "By default, `git stash` only stashes tracked modified files and staged changes. Untracked (new) files are left in place. To include untracked files, use `git stash push --include-untracked` (or `-u`). To also include ignored files, add `--all`.",
    },
    {
      question:
        "You want to apply only some of your stashed changes, not all of them. Specifically, you want to interactively pick which hunks from `stash@{0}` to apply. How do you do this?",
      options: [
        "git stash apply --partial stash@{0}",
        "There is no way to partially apply a stash; apply it fully then unstage what you don't need",
        "git stash apply -p stash@{0}",
        "git checkout stash@{0} -- <specific-file>",
      ],
      correctIndex: 3,
      explanation:
        "`git checkout stash@{0} -- <file>` lets you selectively restore specific files from the stash. For hunk-level control, the stash doesn't have a direct `-p` apply mode, but you can apply the full stash, then use `git restore -p` to unstage the unwanted portions.",
    },
    {
      question:
        "You want to stash only your staged changes, keeping your unstaged working tree modifications as-is. Which flag achieves this?",
      options: [
        "git stash push --staged",
        "git stash push --only-staged",
        "git stash --index",
        "git stash push --keep-index (combined with what's staged)",
      ],
      correctIndex: 0,
      explanation:
        "`git stash push --staged` stashes only the staged changes and leaves unstaged modifications in the working tree. This is useful when you have a mix of ready and not-ready changes and want to temporarily set aside only the staged portion.",
    },
    {
      question:
        "You have 6 stash entries accumulated over weeks. You want to permanently delete `stash@{3}` without applying it. What command does this?",
      options: [
        "git stash remove stash@{3}",
        "git stash drop stash@{3}",
        "git stash delete stash@{3}",
        "git stash pop stash@{3} && git restore .",
      ],
      correctIndex: 1,
      explanation:
        "`git stash drop stash@{3}` permanently deletes the specified stash entry from the stash list without applying it. To delete ALL stash entries at once, use `git stash clear`. Note that `stash@{n}` references shift down after a drop, so indices of subsequent entries change.",
    },
  ],

  reflog: [
    {
      question:
        "You accidentally deleted a local branch `feature/payments` that you hadn't pushed to remote. Is there any way to recover it?",
      options: [
        "No, deleted branches cannot be recovered without a remote backup",
        "Yes, `git reflog` shows recent HEAD movements and you can reset to the branch's last commit SHA",
        "Yes, but only if you have `git fsck` enabled in your config",
        "Yes, use `git branch --recover feature/payments`",
      ],
      correctIndex: 1,
      explanation:
        "`git reflog` records every movement of HEAD, including commits made on deleted branches. Run `git reflog`, find the SHA of the last commit on the deleted branch, then `git checkout -b feature/payments <SHA>` to recreate it. The commits remain in the object store until garbage collection.",
    },
    {
      question:
        "You run `git reflog` and see entries like `HEAD@{0}`, `HEAD@{1}`, `HEAD@{2}`. What does the number in curly braces represent?",
      options: [
        "The commit's position in the current branch history",
        "How many operations ago HEAD was at that position (0 is the most recent)",
        "The number of branches that reference that commit",
        "The number of seconds since that reflog entry was recorded",
      ],
      correctIndex: 1,
      explanation:
        "In reflog notation, `HEAD@{n}` means 'where HEAD was n operations ago'. `HEAD@{0}` is the current position (same as HEAD), `HEAD@{1}` is where HEAD was one operation ago, etc. You can use any `HEAD@{n}` expression wherever git accepts a commit reference.",
    },
    {
      question:
        "You ran `git reset --hard HEAD~5` by mistake. The reflog shows the SHA before the reset as `abc1234`. How do you recover?",
      options: [
        "git revert HEAD~5",
        "git reset --hard abc1234",
        "git checkout abc1234",
        "git cherry-pick HEAD@{1}",
      ],
      correctIndex: 1,
      explanation:
        "`git reset --hard abc1234` moves the branch pointer back to `abc1234` and restores the working tree, effectively undoing the mistaken reset. The 5 'lost' commits are still in the object store because reflog references kept them alive. You can also use `git reset --hard HEAD@{1}` if the reflog entry is at index 1.",
    },
    {
      question:
        "How long does git keep reflog entries by default before they expire?",
      options: [
        "7 days for all entries",
        "30 days for reachable commits and 90 days for unreachable commits",
        "90 days for all entries",
        "Indefinitely, until you run `git gc --prune`",
      ],
      correctIndex: 1,
      explanation:
        "Git's default reflog expiry is controlled by `gc.reflogExpire` (default 90 days for unreachable commits) and `gc.reflogExpireUnreachable` (default 30 days for commits not reachable from a branch/tag). Reachable commits are kept longer since they're not at risk of being garbage collected.",
    },
    {
      question:
        "You want to see the reflog for a specific branch `feature/auth`, not just HEAD. Which command shows this?",
      options: [
        "git reflog HEAD --branch feature/auth",
        "git reflog feature/auth",
        "git log --reflog feature/auth",
        "git reflog show refs/heads/feature/auth",
      ],
      correctIndex: 1,
      explanation:
        "`git reflog feature/auth` (or equivalently `git reflog show feature/auth`) shows all recorded movements of the `feature/auth` branch pointer, including commits, resets, and rebases. This is separate from the HEAD reflog and shows only the branch ref's history.",
    },
    {
      question:
        "After a complicated interactive rebase, your branch looks wrong. You want to completely undo the rebase and return to the state before you ran it. How do you find the pre-rebase state?",
      options: [
        "git rebase --undo",
        "git reflog to find the entry just before the rebase started, then git reset --hard to that SHA",
        "git reset --hard REBASE_HEAD",
        "git checkout ORIG_HEAD",
      ],
      correctIndex: 1,
      explanation:
        "The reflog records the exact SHA where your branch was before the rebase. Run `git reflog`, identify the entry before the first 'rebase' operation, and `git reset --hard <sha>` to restore to that state. `ORIG_HEAD` also works for simple rebases — it's set to the pre-rebase tip.",
    },
    {
      question:
        "You ran `git commit --amend` on the wrong branch and want to get the original commit back. The original commit SHA is visible in the reflog as `d3f9a12`. What do you do?",
      options: [
        "git revert d3f9a12",
        "git reset --hard d3f9a12",
        "git cherry-pick d3f9a12",
        "git checkout d3f9a12 -- .",
      ],
      correctIndex: 1,
      explanation:
        "`git reset --hard d3f9a12` moves the current branch back to the original pre-amend commit, restoring the state as if the amend never happened. The amended commit still exists in the object store (reflog keeps it alive temporarily) but your branch no longer points to it.",
    },
    {
      question:
        "A colleague asks: 'Can I use the reflog to recover commits from someone else's machine?' What is the correct answer?",
      options: [
        "Yes, reflogs are stored in the remote repository and can be fetched",
        "No, the reflog is a local-only log stored in `.git/logs/` and is not shared or pushed to remotes",
        "Yes, but only if the colleague pushes their `.git/logs/` directory",
        "Yes, use `git fetch --reflog` to download remote reflogs",
      ],
      correctIndex: 1,
      explanation:
        "The reflog is stored locally in `.git/logs/` and is specific to each clone. It is never pushed to or pulled from remotes. This means the reflog is only useful for recovering your own local history — you cannot access a colleague's reflog unless you have access to their machine's `.git/` directory.",
    },
    {
      question:
        "You want to check what state your repository was in exactly 2 hours ago using the reflog. What syntax lets you do this?",
      options: [
        "git show HEAD@{2hours}",
        "git show HEAD@{2.hours.ago}",
        "git checkout HEAD@{2 hours ago}",
        "git show 'HEAD@{2 hours ago}'",
      ],
      correctIndex: 3,
      explanation:
        "Git's reflog accepts time-based references with the syntax `HEAD@{<time>}`. Examples: `HEAD@{2 hours ago}`, `HEAD@{yesterday}`, `HEAD@{1 week ago}`. Quoting the expression (single quotes) is important in the shell to prevent interpretation of special characters. `git show` or `git log` can then display that state.",
    },
    {
      question:
        "After a `git gc` (garbage collection) runs, some of the commits visible in your reflog become unreachable. What happens to them?",
      options: [
        "They remain in the reflog indefinitely and can always be recovered",
        "Commits that have expired per the reflog expiry config are pruned from the object store and can no longer be recovered",
        "They are moved to a 'deleted commits' area that can be restored with `git fsck`",
        "`git gc` never removes commits that appear in the reflog",
      ],
      correctIndex: 1,
      explanation:
        "`git gc` respects the reflog expiry configuration. When unreachable commits pass their expiry time (default 30 days), the reflog entries are pruned and the underlying commit objects are deleted from the object store. After deletion, they cannot be recovered. This is why prompt recovery using the reflog after accidents is important.",
    },
  ],
};
