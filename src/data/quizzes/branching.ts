import type { QuizQuestion } from "@/types";

export const branchingQuizzes: Record<string, QuizQuestion[]> = {
  "branch-basics": [
    {
      question:
        "You are on `main` and want to start working on a new feature without affecting `main`. Which command creates a new branch called `feature/login` AND switches to it in one step?",
      options: [
        "git branch feature/login",
        "git switch -c feature/login",
        "git checkout feature/login",
        "git new feature/login",
      ],
      correctIndex: 1,
      explanation:
        "`git switch -c <name>` (the modern syntax, available since Git 2.23) creates a new branch and immediately checks it out. `git branch feature/login` only creates the branch without switching. `git checkout -b feature/login` is the older equivalent that many developers still use.",
    },
    {
      question:
        "You run `git branch` and see `* main` and `feature/login`. What does the asterisk (`*`) indicate?",
      options: [
        "The branch has unpushed commits",
        "The branch is the default branch of the remote",
        "The branch is currently checked out (HEAD points to it)",
        "The branch is protected and cannot be deleted",
      ],
      correctIndex: 2,
      explanation:
        "The asterisk in `git branch` output marks the currently checked-out branch — the one HEAD is pointing to. Any commits you make will advance this branch. There is always exactly one asterisk in the local branch listing unless you are in detached HEAD state.",
    },
    {
      question:
        "You finished a feature branch and want to delete it locally after merging. Which command deletes the branch safely (refusing to delete if it has unmerged commits)?",
      options: [
        "git branch -D feature/login",
        "git branch -d feature/login",
        "git switch --delete feature/login",
        "git branch --remove feature/login",
      ],
      correctIndex: 1,
      explanation:
        "`git branch -d` (lowercase) is the safe delete: it checks whether the branch has been fully merged into its upstream or HEAD before deleting. If there are unmerged commits, it refuses and shows a warning. `-D` (uppercase) is a force delete that skips this safety check and can cause work loss.",
    },
    {
      question:
        "You are on `feature/payments` and run `git switch main`. Your working tree has uncommitted changes. What does Git do?",
      options: [
        "Git switches to main and discards all your uncommitted changes silently",
        "Git switches to main and carries uncommitted changes along if they do not conflict",
        "Git always refuses to switch branches when there are uncommitted changes",
        "Git automatically creates a stash and switches branches",
      ],
      correctIndex: 1,
      explanation:
        "Git will switch branches with uncommitted changes if the changes do not conflict with files that differ between the two branches. If a conflict exists, Git refuses the switch and tells you to commit or stash first. This means a clean, conflict-free working tree is not always required for switching.",
    },
    {
      question:
        "You want to see which local branches have already been merged into `main` so you can clean them up. Which command lists them?",
      options: [
        "git branch --merged main",
        "git log --merged main",
        "git branch --status main",
        "git branch -v --merged",
      ],
      correctIndex: 0,
      explanation:
        "`git branch --merged <branch>` lists all branches whose tip commits are reachable from the specified branch — meaning they have been merged in. You can safely delete these with `git branch -d`. `git branch --no-merged` does the opposite: lists branches with work not yet merged.",
    },
    {
      question:
        "You checkout an old commit hash directly with `git checkout abc1234`. Git warns you that you are in 'detached HEAD' state. What does this mean?",
      options: [
        "The repository is corrupted and HEAD is missing",
        "HEAD points directly to a commit instead of to a branch, so new commits will not belong to any branch",
        "You cannot make any commits in this state",
        "The commit is orphaned and cannot be reached from any branch",
      ],
      correctIndex: 1,
      explanation:
        "Detached HEAD means HEAD contains a commit SHA directly instead of a symbolic reference to a branch. You CAN make commits in this state, but those commits will not advance any branch. If you switch away without creating a branch pointing to them, Git will eventually garbage-collect those commits.",
    },
    {
      question:
        "You are in detached HEAD state at commit `abc1234` and decide to keep the work you just did. What must you do before switching away?",
      options: [
        "Run `git commit --attach` to reattach HEAD",
        "Run `git switch -c new-branch-name` to create a branch at the current commit",
        "Nothing — the commits are already safe in the object store",
        "Run `git push` to save the commits to the remote",
      ],
      correctIndex: 1,
      explanation:
        "`git switch -c <name>` (or `git checkout -b <name>`) creates a new branch at the current commit and attaches HEAD to it. Without this step, the commits made in detached HEAD state become unreferenced and eligible for garbage collection after about 30 days (or sooner if you run `git gc`).",
    },
    {
      question:
        "You want to rename your local branch `old-name` to `new-name`. Which command does this?",
      options: [
        "git branch -r old-name new-name",
        "git branch -m old-name new-name",
        "git switch --rename old-name new-name",
        "git mv branch old-name new-name",
      ],
      correctIndex: 1,
      explanation:
        "`git branch -m <old> <new>` renames a branch. If you are already on the branch you want to rename, you can omit the old name: `git branch -m new-name`. Note that renaming only affects the local repository; if the old branch was pushed to a remote, you need to delete the old remote branch and push the renamed one.",
    },
    {
      question:
        "You want to list all remote-tracking branches visible in your local repository. Which command shows them?",
      options: [
        "git branch",
        "git branch -r",
        "git remote list",
        "git fetch --list",
      ],
      correctIndex: 1,
      explanation:
        "`git branch -r` lists all remote-tracking branches (e.g., `origin/main`, `origin/feature/login`). These are local read-only snapshots of what was on the remote the last time you fetched. `git branch -a` shows both local and remote-tracking branches together.",
    },
    {
      question:
        "Your team uses a branch named `release/2.0`. You want to create your own local tracking branch from it and switch to it. Which is the correct command?",
      options: [
        "git branch release/2.0 origin/release/2.0",
        "git switch release/2.0",
        "git checkout -b release/2.0 origin/release/2.0",
        "Both B and C work correctly and produce the same result",
      ],
      correctIndex: 3,
      explanation:
        "Modern Git is smart enough that `git switch release/2.0` will automatically create a local tracking branch from `origin/release/2.0` if no local branch with that name exists but a unique remote-tracking branch does (DWIM — 'Do What I Mean'). `git checkout -b release/2.0 origin/release/2.0` does the same thing explicitly. Both produce identical results.",
    },
  ],

  "merge-fast-forward": [
    {
      question:
        "You are on `main`. You created `feature` from `main` and made two commits on it. `main` has had no new commits since. You run `git merge feature`. What happens?",
      options: [
        "Git creates a merge commit because two branches are involved",
        "Git performs a fast-forward merge, moving the `main` pointer forward to `feature`'s tip",
        "Git rejects the merge because `feature` is ahead of `main`",
        "Git creates a squash commit combining the two feature commits",
      ],
      correctIndex: 1,
      explanation:
        "A fast-forward merge is possible when the target branch (main) has not diverged from the source (feature) — meaning main's tip is a direct ancestor of feature's tip. Instead of creating a merge commit, Git simply advances the main pointer to feature's tip. The history stays linear.",
    },
    {
      question:
        "You want to ensure a merge ONLY happens if it can be done as a fast-forward, and fails otherwise. Which flag enforces this?",
      options: [
        "git merge --fast",
        "git merge --ff-only feature",
        "git merge --linear feature",
        "git merge --no-merge-commit feature",
      ],
      correctIndex: 1,
      explanation:
        "`git merge --ff-only` aborts the merge with an error if a fast-forward is not possible (i.e., if there have been diverging commits). This is useful in CI scripts or workflows where you want to guarantee a linear history and fail loudly instead of silently creating a merge commit.",
    },
    {
      question:
        "After a fast-forward merge of `feature` into `main`, you look at `git log --oneline`. How does the history look?",
      options: [
        "You see a merge commit at the top with two parent references",
        "The history is linear — main's commits are followed by feature's commits as if they were always on main",
        "The feature commits are squashed into a single commit",
        "The feature commits appear on a separate line in the graph",
      ],
      correctIndex: 1,
      explanation:
        "A fast-forward merge produces a perfectly linear history. Git moves the branch pointer; it does not create any new commit. The feature branch commits become part of main's history as if the branching never happened, which makes the log cleaner but loses the explicit record of when the feature branch existed.",
    },
    {
      question:
        "You run `git merge --ff-only feature` and get the error: 'fatal: Not possible to fast-forward, aborting.' What caused this?",
      options: [
        "`feature` has no commits",
        "`main` has received commits since `feature` was created, causing the histories to diverge",
        "The files in `feature` and `main` are identical",
        "You are not on a branch",
      ],
      correctIndex: 1,
      explanation:
        "A fast-forward is only possible when the current branch's tip is a direct ancestor of the branch being merged. If `main` received commits after `feature` branched off, the two histories have diverged and a true merge (with a merge commit) or a rebase is needed. `--ff-only` reports this clearly instead of silently creating a merge commit.",
    },
    {
      question:
        "Your team wants clean linear history on `main` but also wants to use `--ff-only`. A feature branch has diverged from `main`. What should a developer do before merging?",
      options: [
        "Run `git merge --ff-only` and ignore the error",
        "Rebase the feature branch onto the current tip of `main`, then fast-forward merge",
        "Use `git merge --squash` instead",
        "Force push `main` to match the feature branch",
      ],
      correctIndex: 1,
      explanation:
        "Rebasing the feature branch onto the latest `main` replays the feature commits on top of any new main commits, making feature's tip a direct descendant of main's tip. After the rebase, a `--ff-only` merge will succeed and history stays linear. This rebase-then-fast-forward pattern is common in teams that prize linear history.",
    },
    {
      question:
        "What is the key structural difference between a fast-forward merge and a three-way merge in terms of the commit graph?",
      options: [
        "A fast-forward merge creates a new commit; a three-way merge does not",
        "A fast-forward merge creates no new commit — it only moves a pointer; a three-way merge creates a new merge commit with two parents",
        "They are identical in the resulting graph",
        "A fast-forward merge creates two new commits; a three-way merge creates one",
      ],
      correctIndex: 1,
      explanation:
        "In a fast-forward merge, no new commit object is created — Git simply advances the branch reference. In a three-way merge, Git creates a new merge commit that has two parent pointers: one to the tip of each branch being merged. This is the fundamental structural distinction between the two merge types.",
    },
    {
      question:
        "You are automating a deployment pipeline that should only deploy if `main` can be fast-forwarded to `release`. If it cannot, the pipeline should halt for human review. Which git command in the script achieves this gate?",
      options: [
        "git merge release && echo 'ok'",
        "git merge --ff-only release || exit 1",
        "git diff --exit-code main release",
        "git rebase release main",
      ],
      correctIndex: 1,
      explanation:
        "`git merge --ff-only release` exits with a non-zero code if the merge cannot be fast-forwarded. Chaining with `|| exit 1` causes the script to halt and return a failure code, which most CI systems interpret as a pipeline failure requiring human intervention. This is a robust, idiomatic pattern for enforcing linear merges in automation.",
    },
    {
      question:
        "After a fast-forward merge, you want to undo it and restore `main` to where it was before the merge. Which command achieves this cleanly (assuming you have not pushed)?",
      options: [
        "git revert HEAD",
        "git reset --hard ORIG_HEAD",
        "git merge --abort",
        "git checkout main~1",
      ],
      correctIndex: 1,
      explanation:
        "Git stores the previous tip of the current branch in `ORIG_HEAD` before a merge operation. `git reset --hard ORIG_HEAD` moves main back to where it was before the merge, discarding the fast-forward. `git merge --abort` only works if the merge is still in progress (e.g., paused due to conflicts), not after a completed merge.",
    },
    {
      question:
        "You are on `main` and run `git merge feature` with no extra flags. The branches have not diverged (fast-forward is possible). Git defaults to performing a fast-forward. How can you confirm this happened?",
      options: [
        "The output says 'Merge made by the recursive strategy'",
        "The output says 'Fast-forward' and no new merge commit appears in `git log`",
        "A MERGE_HEAD file is left in `.git/`",
        "The `feature` branch is automatically deleted",
      ],
      correctIndex: 1,
      explanation:
        "When a fast-forward merge succeeds, Git prints 'Fast-forward' in the output and lists the files that changed. Running `git log --oneline` afterward will show the feature's commits directly in main's history with no additional merge commit. A merge commit would show 'Merge made by the ort strategy' (or 'recursive') in the output.",
    },
    {
      question:
        "A colleague argues that fast-forward merges are always better because the history is linear. What is the main counterargument?",
      options: [
        "Fast-forward merges are slower than three-way merges",
        "Fast-forward merges cannot handle binary files",
        "Fast-forward merges erase the record of when a feature branch existed, making it harder to identify which commits belonged to a feature",
        "Fast-forward merges require the branches to have the same author",
      ],
      correctIndex: 2,
      explanation:
        "When a fast-forward merge occurs, the feature branch's commits are indistinguishable from direct commits on main in the log. There is no explicit record of when the branch was created or merged. A merge commit with `--no-ff` would mark the integration point explicitly, making it easier to revert an entire feature or understand when it shipped.",
    },
  ],

  "merge-three-way": [
    {
      question:
        "You are on `main` and run `git merge feature`. Both `main` and `feature` have diverged from their common ancestor. What kind of merge will Git perform?",
      options: [
        "A fast-forward merge, because Git prefers it",
        "A three-way merge, creating a new merge commit with two parents",
        "A rebase merge",
        "Git will refuse to merge diverged branches",
      ],
      correctIndex: 1,
      explanation:
        "When the two branch tips have diverged — meaning neither is a direct ancestor of the other — a fast-forward is impossible and Git performs a three-way merge. Git finds the common ancestor (merge base), computes the diffs from that ancestor to each tip, combines those diffs, and creates a new merge commit with two parent pointers.",
    },
    {
      question:
        "What is the 'merge base' in a three-way merge, and why does Git need it?",
      options: [
        "The most recent common commit shared by both branches, used as the reference point for combining changes",
        "The commit at the tip of the branch being merged in",
        "A special branch that Git creates automatically to store merge state",
        "The first commit in the repository, used as a universal starting point",
      ],
      correctIndex: 0,
      explanation:
        "The merge base is the most recent commit that is an ancestor of both branch tips. Git needs it to determine what changed on each side independently. By comparing both branches to the same ancestor, Git can distinguish 'this side changed a line' from 'both sides changed the same line', which drives the conflict detection logic.",
    },
    {
      question:
        "After a successful three-way merge, you inspect the merge commit with `git cat-file -p HEAD`. How many parent entries does it have?",
      options: [
        "Zero — merge commits are special and have no parents",
        "One — the branch that was merged in",
        "Two — the previous tip of each branch",
        "Three — one for each branch plus the merge base",
      ],
      correctIndex: 2,
      explanation:
        "A standard merge commit has exactly two parent entries: the commit at the tip of the branch you were on, and the commit at the tip of the branch you merged in. The merge base is not directly referenced in the commit object — Git uses heuristics to compute it on demand. Octopus merges (merging 3+ branches at once) can have more than two parents.",
    },
    {
      question:
        "You perform a three-way merge and Git produces a merge commit automatically without any conflict. What condition made this possible?",
      options: [
        "The branches changed the exact same lines in the same files",
        "Each branch changed different parts of the codebase, so the diffs did not overlap",
        "The branches were on different remote repositories",
        "One branch made no commits since branching",
      ],
      correctIndex: 1,
      explanation:
        "Git's three-way merge succeeds automatically when changes on each branch affect different lines (or different files). Git applies both sets of changes independently onto the merge base. A conflict only arises when both branches modified the same region of the same file and the changes cannot be combined unambiguously.",
    },
    {
      question:
        "You want to verify which commit Git chose as the merge base when merging `feature` into `main`. Which command shows this?",
      options: [
        "git merge-base main feature",
        "git log main...feature",
        "git ancestor main feature",
        "git diff main feature --base",
      ],
      correctIndex: 0,
      explanation:
        "`git merge-base main feature` outputs the SHA of the best common ancestor commit used as the merge base. This is useful when debugging complex merge conflicts — understanding the starting point helps you reason about what each side changed relative to the shared history.",
    },
    {
      question:
        "A three-way merge created a merge commit on `main`. A week later you realize the entire `feature` branch introduced a bug and you want to revert all of it. What is the most appropriate command?",
      options: [
        "git reset --hard HEAD~1",
        "git revert -m 1 <merge-commit-sha>",
        "git branch -d feature",
        "git checkout main~1",
      ],
      correctIndex: 1,
      explanation:
        "`git revert -m 1 <merge-commit-sha>` creates a new revert commit that undoes the changes introduced by the merge. The `-m 1` flag specifies 'mainline parent 1' — the parent that was the tip of `main` before the merge. This is the safe way to undo a merge in a shared history because it does not rewrite existing commits.",
    },
    {
      question:
        "You run `git log --graph --oneline` after a series of merges and see commits with two lines of descent converging into one. What are those convergence points?",
      options: [
        "Tags",
        "Rebase checkpoints",
        "Merge commits — commits that have two parents",
        "Stash recovery points",
      ],
      correctIndex: 2,
      explanation:
        "In the `--graph` output, lines converging into a single node represent merge commits. Each incoming line corresponds to one parent. The visual V-shape (or diamond for the full branch lifecycle) shows exactly where diverged histories were unified. This makes three-way merges visually distinct from fast-forward merges in the graph.",
    },
    {
      question:
        "Your team's `main` branch received commits from two feature branches merged in parallel. Now a third feature needs to merge into `main`. Git will compute the merge base between the feature and `main`. Where will that merge base be?",
      options: [
        "At the very first commit of the repository",
        "At the tip of `main` at the time the third feature branched off",
        "At the most recent merge commit on `main`",
        "At the oldest of the two previous merge commits",
      ],
      correctIndex: 1,
      explanation:
        "The merge base is the most recent common ancestor between the two branches being merged. For the third feature, this is the commit on `main` from which the third feature branch was created — regardless of what has happened on `main` since. Later commits on `main` are not ancestors of the feature branch.",
    },
    {
      question:
        "You are about to run `git merge feature` on `main`. Both branches modified `README.md` but in completely different sections. Will Git conflict on that file?",
      options: [
        "Yes — any file modified on both branches always causes a conflict",
        "No — Git's three-way merge can combine non-overlapping changes in the same file automatically",
        "Yes — Git only auto-merges if the files are on different paths",
        "It depends on whether the files are binary or text",
      ],
      correctIndex: 1,
      explanation:
        "Git's three-way merge works at the hunk level, not the file level. If `main` modified lines 1-10 and `feature` modified lines 50-60, Git applies both hunks independently and produces a merged file with no conflict. A conflict only occurs when both branches touched the same lines or adjacent lines that cannot be combined unambiguously.",
    },
    {
      question:
        "After a three-way merge, your `git log` shows the merge commit but you want to see what the merged-in branch contributed as a diff. Which command shows only the changes introduced by the merged branch (not main's changes)?",
      options: [
        "git show <merge-commit-sha>",
        "git diff <merge-commit-sha>^1 <merge-commit-sha>^2",
        "git log main..feature",
        "git diff HEAD~1 HEAD",
      ],
      correctIndex: 1,
      explanation:
        "`<commit>^1` is the first parent (the branch you merged into) and `<commit>^2` is the second parent (the branch you merged in). `git diff <sha>^1 <sha>^2` shows the diff between those two branch tips, which is essentially what the feature branch contributed. `git show` on a merge commit can be confusing because it shows a combined diff by default.",
    },
  ],

  "merge-conflicts": [
    {
      question:
        "You run `git merge feature` and Git reports 'CONFLICT (content): Merge conflict in src/config.ts'. What should your immediate next step be?",
      options: [
        "Run `git merge --abort` to cancel the merge",
        "Run `git commit` to finalize the merge as-is",
        "Open `src/config.ts`, find the conflict markers, edit the file to the desired state, and stage it",
        "Run `git reset --hard HEAD` to discard the merge",
      ],
      correctIndex: 2,
      explanation:
        "During a conflict, Git pauses the merge and marks conflicted regions in the affected files with `<<<<<<<`, `=======`, and `>>>>>>>` markers. Your job is to open each conflicted file, decide what the final content should be (keeping one side, the other, or a combination), remove the markers, then `git add` the file to mark it resolved.",
    },
    {
      question:
        "You open a conflicted file and see this block:\n\n<<<<<<< HEAD\nconst timeout = 5000;\n=======\nconst timeout = 10000;\n>>>>>>> feature\n\nWhat does each section represent?",
      options: [
        "`HEAD` section is the remote change; `feature` section is your local change",
        "`HEAD` section is the current branch's version; `feature` section is the incoming branch's version",
        "`HEAD` is the original file before any changes; `feature` is the new version",
        "Both sections are identical — Git just shows them twice for clarity",
      ],
      correctIndex: 1,
      explanation:
        "The section between `<<<<<<< HEAD` and `=======` is the version from your current branch (HEAD). The section between `=======` and `>>>>>>> feature` is the version from the branch you are merging in. You must decide which value to keep — or write a third version — then delete all three marker lines.",
    },
    {
      question:
        "You resolved two conflicted files by editing them. Now you need to tell Git they are resolved and finish the merge. What is the correct sequence?",
      options: [
        "git merge --continue",
        "git add <file1> <file2>, then git commit",
        "git resolve <file1> <file2>, then git merge --finish",
        "git add <file1> <file2>, then git merge --continue",
      ],
      correctIndex: 1,
      explanation:
        "After manually resolving conflicts, you stage each resolved file with `git add` to mark it as resolved, then run `git commit` to create the merge commit. Git will pre-populate the commit message with merge information. `git merge --continue` is also valid in newer Git versions (it calls commit internally), but the `git add` step is required either way.",
    },
    {
      question:
        "You started a merge but realize you are not ready to resolve the conflicts now. How do you safely abort the merge and return to the pre-merge state?",
      options: [
        "git reset --hard HEAD",
        "git merge --abort",
        "git checkout HEAD",
        "git clean -fd",
      ],
      correctIndex: 1,
      explanation:
        "`git merge --abort` stops the in-progress merge and restores the working tree, index, and HEAD to their state before the merge started. It reads the original state from `.git/ORIG_HEAD`. `git reset --hard HEAD` would also restore your branch but may not clean up all the merge state files in `.git/`, making `--abort` the cleaner and more explicit choice.",
    },
    {
      question:
        "You want to use a visual diff tool (like VS Code) to resolve conflicts instead of editing the file manually. Which git command launches the configured merge tool for each conflicted file?",
      options: [
        "git diff --conflict",
        "git mergetool",
        "git conflict --resolve",
        "git merge --tool",
      ],
      correctIndex: 1,
      explanation:
        "`git mergetool` iterates over all conflicted files and opens each one in the tool configured with `merge.tool` in your Git config (e.g., `vimdiff`, `meld`, `code --wait`). After you close the tool, Git checks whether the conflict markers are gone and marks the file as resolved if they are.",
    },
    {
      question:
        "During a merge, you decide that for a particular conflicted file you always want to keep YOUR current branch's version and discard the incoming changes entirely. Which command does this for `api.ts`?",
      options: [
        "git checkout --ours api.ts",
        "git checkout --theirs api.ts",
        "git merge --keep-mine api.ts",
        "git resolve --ours api.ts",
      ],
      correctIndex: 0,
      explanation:
        "`git checkout --ours <file>` (or `git restore --source HEAD <file>`) populates the file with the version from your current branch (HEAD), discarding the incoming changes. `--theirs` does the opposite. After running either, you still need to `git add <file>` to mark it resolved before committing.",
    },
    {
      question:
        "You resolved all conflicts and ran `git add` on all affected files. You now run `git status` and see 'All conflicts fixed but you are still merging'. What does this mean?",
      options: [
        "Some conflicts were missed — run `git diff` to find them",
        "The working tree still has conflict markers — Git detected them",
        "All conflicts are resolved and you just need to run `git commit` to finalize the merge",
        "Git requires you to run `git merge --finish` before committing",
      ],
      correctIndex: 2,
      explanation:
        "'All conflicts fixed but you are still merging' is Git's way of confirming that all conflicted files have been staged. The merge is paused, waiting for you to create the merge commit. Simply run `git commit` (or `git merge --continue`) to produce the merge commit and complete the operation.",
    },
    {
      question:
        "A file was deleted on `main` but modified on `feature`. When you merge `feature` into `main`, Git reports a conflict. What are your two resolution options?",
      options: [
        "Keep the deletion or restore the file with the feature's modifications",
        "Keep the deletion or keep the original unmodified file",
        "Apply only the feature modifications without resolving",
        "Git cannot handle delete/modify conflicts — you must abort",
      ],
      correctIndex: 0,
      explanation:
        "In a delete/modify conflict, one side deleted the file and the other side changed it. You must decide: keep the deletion (`git rm <file>` to mark resolved) or restore the modified version (`git add <file>` after checking out the feature version). There is no automatic resolution because Git cannot know which intent was correct.",
    },
    {
      question:
        "After resolving a difficult merge conflict, you want to check that no conflict markers (`<<<<<<<`) remain in any tracked file before committing. Which command finds any remaining markers?",
      options: [
        "git diff --check",
        "git status --conflicts",
        "git verify",
        "git merge --check",
      ],
      correctIndex: 0,
      explanation:
        "`git diff --check` reports lines that introduce conflict markers or trailing whitespace. It exits with a non-zero status if any are found, making it useful in pre-commit hooks or scripts to catch accidentally committed conflict markers. Running it before `git commit` is a good safety habit after a complex merge.",
    },
    {
      question:
        "You are resolving merge conflicts on a critical branch and want to understand the common ancestor's version of the conflicted file as a reference. Which command shows the merge base version?",
      options: [
        "git show :1:conflicted-file.ts",
        "git show HEAD:conflicted-file.ts",
        "git diff --base conflicted-file.ts",
        "Both A and C show the merge base version",
      ],
      correctIndex: 3,
      explanation:
        "During a merge conflict, Git stores three versions in the index at stages 1, 2, and 3: stage 1 is the merge base (common ancestor), stage 2 is 'ours' (HEAD), and stage 3 is 'theirs' (the incoming branch). `git show :1:<file>` displays the stage-1 (base) content. `git diff --base <file>` shows a diff of the working tree against the merge base. Both methods are valid.",
    },
  ],

  "merge-strategies": [
    {
      question:
        "Your team's policy is that every feature branch merge must appear as an explicit merge commit in `main`'s history, even when a fast-forward is possible. Which flag enforces this?",
      options: [
        "git merge --merge feature",
        "git merge --no-ff feature",
        "git merge --commit feature",
        "git merge --preserve-branch feature",
      ],
      correctIndex: 1,
      explanation:
        "`git merge --no-ff` forces a merge commit to be created even when a fast-forward would be possible. The resulting merge commit explicitly records when the feature branch was integrated, who merged it, and what it contained. This is valuable for audit trails, feature-level reverts, and understanding the project timeline.",
    },
    {
      question:
        "You want to incorporate all the commits from a `feature` branch into `main` as a single, clean commit — discarding the individual commit history of the feature. Which strategy achieves this?",
      options: [
        "git merge --no-ff feature",
        "git merge --squash feature",
        "git rebase feature",
        "git cherry-pick feature",
      ],
      correctIndex: 1,
      explanation:
        "`git merge --squash feature` takes all the changes from the feature branch and stages them on the current branch as a single set of changes, which you then commit manually with a clean message. The feature branch commits are NOT added as history and the merge commit has only one parent. It produces a cleaner log but loses granular authorship history.",
    },
    {
      question:
        "After running `git merge --squash feature`, you check `git status` and see staged changes but no commit yet. What is the next required step?",
      options: [
        "Run `git merge --finish` to finalize",
        "Run `git commit` with an appropriate message to create the squash commit",
        "Run `git add .` to complete the staging",
        "Run `git push` — squash merges are committed automatically on push",
      ],
      correctIndex: 1,
      explanation:
        "`git merge --squash` deliberately does NOT auto-commit. It stages the combined changes and leaves you to write the commit message, giving you the opportunity to craft a well-worded summary of the entire feature. If you forget to commit, the staged changes will just sit in the index indefinitely.",
    },
    {
      question:
        "You used `git merge --squash feature` to merge a feature into `main`. Now `feature` still exists as a branch. When you try `git merge --squash feature` again later, what happens?",
      options: [
        "Nothing — Git detects it was already merged and skips it",
        "Git creates a duplicate squash commit with no changes",
        "Git may show 'Already up to date' or try to re-apply all changes again, causing confusion",
        "Git deletes the feature branch automatically",
      ],
      correctIndex: 2,
      explanation:
        "Because `--squash` does not create a true merge commit (it has only one parent), Git does not know that `feature` was integrated. If you try to squash-merge again, Git may re-present all the same changes or behave unexpectedly. After a squash merge, you should delete the feature branch (`git branch -d` will warn about unmerged commits — use `-D`) to prevent accidental re-merging.",
    },
    {
      question:
        "Your CI pipeline should only accept merges to `main` if the source branch is directly rebased on top of `main` (strict linear history). Which merge command enforces this?",
      options: [
        "git merge --ff-only feature",
        "git merge --no-ff feature",
        "git merge --rebase feature",
        "git merge --linear feature",
      ],
      correctIndex: 0,
      explanation:
        "`git merge --ff-only` refuses to merge if a fast-forward is not possible, effectively requiring that the source branch has been rebased on top of the target. If the branches have diverged, the developer must rebase first before the merge is accepted. This enforces a strictly linear history without squashing.",
    },
    {
      question:
        "A long-running release branch has diverged significantly from `main`. You need to merge it and want to preserve the full commit history of both sides, including an explicit merge commit. Which strategy is most appropriate?",
      options: [
        "git merge --squash release",
        "git merge --ff-only release",
        "git merge --no-ff release",
        "git rebase main release",
      ],
      correctIndex: 2,
      explanation:
        "`git merge --no-ff release` performs a three-way merge and ensures a merge commit is created, preserving the full history of the release branch and recording the integration point explicitly. For long-lived branches, squashing would lose valuable history, and `--ff-only` would fail because the branches have diverged.",
    },
    {
      question:
        "A developer argues: 'We should always use --squash so our main branch log is clean.' What is the strongest counterargument?",
      options: [
        "--squash is slower than --no-ff for large branches",
        "--squash prevents Git from ever detecting conflicts automatically",
        "--squash discards the granular commit history, losing bisect precision, per-commit authorship, and the ability to cherry-pick individual changes from the feature",
        "--squash creates multiple merge commits instead of one",
      ],
      correctIndex: 2,
      explanation:
        "Squashing collapses all feature commits into one, which hides who wrote which change, makes `git bisect` less useful (the bug could be anywhere in the squashed commit), and prevents cherry-picking of individual fixes from the feature. The trade-off is a cleaner top-level log at the cost of granularity.",
    },
    {
      question:
        "You are on `main` and run `git merge --no-ff feature` with no conflicts. After the merge, you run `git log --oneline --graph`. What will the graph show?",
      options: [
        "A linear sequence of commits with no divergence",
        "A diamond shape: main and feature diverge from a common point and converge at the merge commit",
        "Two separate columns with no connecting lines",
        "The feature commits are hidden and only the merge commit is visible",
      ],
      correctIndex: 1,
      explanation:
        "A `--no-ff` merge produces a diamond (or V-shape) in the graph: the lines diverge where the feature branch was created from main, and converge at the merge commit. This visual record is exactly what `--no-ff` is designed to produce — an explicit, traceable record of the branch's lifetime in the history graph.",
    },
    {
      question:
        "Your project uses the GitHub Flow model where PRs are merged with squash commits. A bug is discovered that was introduced in a PR. How would you identify which PR introduced it using `git bisect`?",
      options: [
        "`git bisect` works perfectly because squash commits are single units representing a whole feature",
        "`git bisect` still works, but it can only identify the squash commit — you cannot bisect within the original feature commits since they were discarded",
        "`git bisect` cannot work with squash commits at all",
        "You would use `git blame` on the affected line to trace back to the squash commit",
      ],
      correctIndex: 1,
      explanation:
        "`git bisect` can narrow down the bad squash commit but cannot go further, since the feature's individual commits no longer exist in the main history. This is a real cost of squash merges: when a bug is inside a large squash commit, you must debug the entire feature's changes at once rather than bisecting individual commits.",
    },
    {
      question:
        "Your team wants the best of both worlds: a clean `main` history AND the full commit history available for inspection. Which workflow achieves this?",
      options: [
        "Use `--squash` for all merges, no exceptions",
        "Use `--no-ff` and maintain the feature branches after merging so full history is accessible via the branch",
        "Use `--ff-only` and never create branches",
        "Use `--squash` for merges but also push the feature branches to remote for archive purposes",
      ],
      correctIndex: 3,
      explanation:
        "Squashing for main keeps the top-level log clean while pushing and archiving feature branches to the remote preserves the granular commit history. Reviewers can inspect the full feature history on the remote branch at any time. `--no-ff` with retained branches also works but produces a busier graph on main itself.",
    },
  ],
};
