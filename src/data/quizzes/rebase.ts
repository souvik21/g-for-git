import type { QuizQuestion } from "@/types";

export const rebaseQuizzes: Record<string, QuizQuestion[]> = {
  "rebase-basic": [
    {
      question:
        "You are on the `feature` branch and want to bring it up to date with `main` so your commits appear after the latest changes on `main`. Which command achieves this?",
      options: [
        "git merge main",
        "git rebase main",
        "git pull origin main",
        "git reset --hard main",
      ],
      correctIndex: 1,
      explanation:
        "`git rebase main` replays your feature branch commits on top of the current tip of `main`, producing a linear history. Unlike `git merge`, it does not create a merge commit, making the project history cleaner and easier to follow.",
    },
    {
      question:
        "After running `git rebase main` on your feature branch, you notice the commit hashes have changed compared to before the rebase. Why does this happen?",
      options: [
        "Git detected corruption and re-hashed the commits",
        "Rebase creates new commit objects with new parent pointers, so SHA-1 hashes differ",
        "Git automatically amends the author date, forcing new hashes",
        "The working tree content changed, causing new blobs and therefore new hashes",
      ],
      correctIndex: 1,
      explanation:
        "A commit's SHA-1 hash is derived from its content, tree, author, committer, and—critically—its parent commit hash. Because rebase rewrites each commit onto a new parent, every replayed commit gets a new hash even if the diff is identical.",
    },
    {
      question:
        "Your teammate warns you: 'Never rebase commits that have been pushed to a shared branch.' What is the primary reason for this rule?",
      options: [
        "Rebase permanently deletes commits from the remote repository",
        "Rebase rewrites history; collaborators who pulled the old commits will have diverged histories and will face confusing conflicts",
        "GitHub and GitLab reject rebased pushes by default",
        "Rebase only works on local branches; it fails silently on remote-tracking refs",
      ],
      correctIndex: 1,
      explanation:
        "When you rebase and force-push, you replace the shared history with new commit objects. Anyone who already fetched the original commits now has a branch that has diverged from the rewritten one, causing painful merge conflicts and confusion when they next push or pull.",
    },
    {
      question:
        "You run `git rebase main` on your feature branch and hit a conflict in `src/auth.ts`. After resolving the conflict manually, what is the correct sequence of commands to continue?",
      options: [
        "git commit -m 'resolved' && git rebase --continue",
        "git add src/auth.ts && git rebase --continue",
        "git rebase --skip",
        "git merge --continue",
      ],
      correctIndex: 1,
      explanation:
        "After resolving a conflict during rebase, you stage the fixed file with `git add`, then call `git rebase --continue` to replay the remaining commits. You do not create a new commit manually—the rebase machinery handles that for you.",
    },
    {
      question:
        "You want to cancel a rebase mid-way because the conflicts are too complex and you want to return to the state before you started. Which command should you run?",
      options: [
        "git rebase --skip",
        "git rebase --quit",
        "git rebase --abort",
        "git reset --hard HEAD",
      ],
      correctIndex: 2,
      explanation:
        "`git rebase --abort` stops the ongoing rebase and restores your branch to the exact state it was in before you ran `git rebase`. It is the safe escape hatch when a rebase becomes unmanageable.",
    },
    {
      question:
        "Your `feature` branch has 5 commits that are ahead of `main`. After `git rebase main`, how many commits are replayed and in what order?",
      options: [
        "All 5, newest first (reverse chronological)",
        "All 5, oldest first (chronological), replayed on top of main's tip",
        "Only the most recent commit is replayed; earlier ones are squashed",
        "Only commits that differ from main are replayed",
      ],
      correctIndex: 1,
      explanation:
        "Rebase finds the common ancestor, then replays each feature branch commit in chronological order (oldest to newest) on top of the target branch's tip. All 5 commits are replayed individually unless you use interactive mode to squash them.",
    },
    {
      question:
        "After rebasing your feature branch onto main, you need to update the remote tracking branch. Which command is required, and why?",
      options: [
        "git push origin feature — a normal push always works after rebase",
        "git push --force-with-lease origin feature — because history was rewritten and a regular push will be rejected",
        "git push --tags origin feature — tags must be re-sent after rebase",
        "git fetch origin && git push origin feature — fetch first to avoid rejection",
      ],
      correctIndex: 1,
      explanation:
        "Because rebase rewrites commit hashes, the remote branch and your local branch have diverged histories. A normal push is rejected. `--force-with-lease` is preferred over `--force` because it only overwrites the remote if no one else has pushed since your last fetch, guarding against accidentally overwriting teammates' work.",
    },
    {
      question:
        "You have a `feature` branch based on `develop`. The team has since moved `develop` forward by 10 commits. Running `git rebase develop` on `feature` produces a linear history. What does `git log --oneline feature` look like after this operation?",
      options: [
        "The 10 new `develop` commits followed by your feature commits, oldest first",
        "A merge commit at the tip followed by all feature commits",
        "Only your feature commits; develop commits are hidden",
        "Your feature commits at the bottom, develop commits at the top",
      ],
      correctIndex: 0,
      explanation:
        "After rebase, `git log` shows the full linear history: first the 10 new `develop` commits (which are the base), then your replayed feature commits on top. The result looks as if you had branched off the latest `develop` from the very beginning.",
    },
    {
      question:
        "You accidentally rebased `main` onto `feature` instead of the other way around. What is the quickest way to undo this, assuming you have not yet force-pushed?",
      options: [
        "git rebase --abort",
        "git reflog to find the pre-rebase SHA, then git reset --hard <sha>",
        "git revert HEAD~10",
        "git checkout -b main-backup && git branch -D main",
      ],
      correctIndex: 1,
      explanation:
        "`git reflog` records every movement of HEAD, including the tip of `main` before the rebase. You can find the original commit hash there and reset `main` back to it with `git reset --hard <sha>`. `git rebase --abort` only works while the rebase is still in progress.",
    },
    {
      question:
        "A colleague says: 'I rebased and now git says my branch is 15 commits ahead AND 5 commits behind origin/feature.' What caused this state?",
      options: [
        "The colleague pulled without fetching first",
        "The rebase created new commits (ahead) while the original pre-rebase commits still exist on the remote (behind)",
        "A merge conflict left unresolved commits on origin",
        "Git counted the squashed commits incorrectly",
      ],
      correctIndex: 1,
      explanation:
        "After rebasing locally, your branch has 15 new (rewritten) commits that the remote does not know about—hence 'ahead'. The remote still has the 5 original commits that were rewritten—hence 'behind'. Force-pushing resolves this by replacing the remote history with your new linear history.",
    },
  ],

  "interactive-rebase": [
    {
      question:
        "You want to clean up the last 4 commits on your branch before opening a pull request. Which command opens the interactive rebase editor?",
      options: [
        "git rebase -i HEAD~4",
        "git rebase --interactive HEAD^4",
        "git log -i HEAD~4",
        "git rebase -p HEAD~4",
      ],
      correctIndex: 0,
      explanation:
        "`git rebase -i HEAD~4` opens your configured editor with a list of the last 4 commits, each prefixed with `pick`. You can then change the verb for each commit to reorder, squash, edit, or drop them before saving.",
    },
    {
      question:
        "In the interactive rebase editor you see: `pick a1b2c3 WIP` and `pick d4e5f6 WIP`. You want to merge both into a single commit with a new message. Which pair of verbs achieves this?",
      options: [
        "pick a1b2c3 WIP / drop d4e5f6 WIP",
        "pick a1b2c3 WIP / squash d4e5f6 WIP",
        "reword a1b2c3 WIP / pick d4e5f6 WIP",
        "edit a1b2c3 WIP / fixup d4e5f6 WIP",
      ],
      correctIndex: 1,
      explanation:
        "Changing the second commit to `squash` folds it into the previous commit and opens the editor so you can write a combined commit message. `fixup` is similar but silently discards the squashed commit's message, while `squash` prompts you to compose a new one.",
    },
    {
      question:
        "You have a typo in a commit message three commits ago. In the interactive rebase editor, which verb do you use for that commit to fix only the message without touching its content?",
      options: ["edit", "reword", "fixup", "squash"],
      correctIndex: 1,
      explanation:
        "`reword` pauses the rebase and opens the editor so you can change the commit message, then automatically continues. `edit` pauses the rebase after applying the commit so you can amend both the message and the changes, which is more work than necessary for a message-only fix.",
    },
    {
      question:
        "You want to add a missed file to a commit that is three commits back. In the interactive rebase editor you mark that commit as `edit`. After the rebase pauses, what sequence of commands do you run?",
      options: [
        "git add <file> && git commit --amend --no-edit && git rebase --continue",
        "git add <file> && git rebase --continue",
        "git stash && git add <file> && git commit && git stash pop && git rebase --continue",
        "git add <file> && git commit -m 'add file' && git rebase --continue",
      ],
      correctIndex: 0,
      explanation:
        "When rebase pauses at an `edit` commit, you stage your changes with `git add`, then `git commit --amend --no-edit` to fold them into the paused commit without changing its message. Finally, `git rebase --continue` replays the remaining commits on top.",
    },
    {
      question:
        "You use `drop` for a commit in the interactive rebase editor. What happens to the changes introduced by that commit?",
      options: [
        "The changes are moved to the stash automatically",
        "The commit and its changes are permanently removed from history",
        "The changes remain in the working tree as unstaged modifications",
        "The commit is marked as reverted but stays in the log",
      ],
      correctIndex: 1,
      explanation:
        "Using `drop` in interactive rebase completely removes that commit from the replayed history. The changes it introduced are gone from the branch—they are not stashed or preserved in any way. If you need them later, you can find them via the reflog.",
    },
    {
      question:
        "You reorder commits in the interactive rebase editor by moving commit B above commit A. The rebase completes with a conflict. Why might this happen?",
      options: [
        "Git does not support reordering commits; it always processes them chronologically",
        "Commit B depends on changes introduced by commit A, so applying B first causes a conflict",
        "The rebase editor only allows reordering within the same file's commits",
        "The index was corrupted during the drag-and-drop operation",
      ],
      correctIndex: 1,
      explanation:
        "If commit B's diff relies on code that commit A introduced, applying B before A means the context lines in B's patch no longer match the source, triggering a conflict. Reordering is safe only when commits touch independent parts of the codebase.",
    },
    {
      question:
        "You ran `git rebase -i HEAD~6` and saved the editor with `fixup` on commits 2, 4, and 6. How many commits are in the resulting history compared to before?",
      options: [
        "6 commits — fixup does not reduce the count",
        "3 commits — the 3 fixup commits are folded into their predecessors",
        "4 commits — only consecutive fixups are merged",
        "1 commit — all commits collapse into a single one",
      ],
      correctIndex: 1,
      explanation:
        "Each `fixup` folds one commit into the one immediately before it. Commits 2, 4, and 6 each get absorbed into commits 1, 3, and 5 respectively, leaving 3 commits. The fixup commits' changes are retained but their messages are discarded.",
    },
    {
      question:
        "You want to split one large commit into two smaller commits. Which interactive rebase verb do you use for that commit, and what do you do when the rebase pauses?",
      options: [
        "squash — then split the message into two parts",
        "reword — then add a new commit after",
        "edit — then `git reset HEAD~1` to unstage, stage partial hunks, commit twice, then `git rebase --continue`",
        "drop — then cherry-pick the commit and split the patch manually",
      ],
      correctIndex: 2,
      explanation:
        "Mark the commit as `edit`. When paused, run `git reset HEAD~1` to undo the commit back into the working tree, then use `git add -p` to stage the first logical set of changes, commit it, stage the rest, commit again, and finally `git rebase --continue`.",
    },
    {
      question:
        "After a long interactive rebase session, a colleague runs `git log --oneline` and sees the commits are in a different order than in the remote branch. What is the safest push command to use?",
      options: [
        "git push origin feature",
        "git push --force origin feature",
        "git push --force-with-lease origin feature",
        "git push --no-verify origin feature",
      ],
      correctIndex: 2,
      explanation:
        "`--force-with-lease` pushes the rewritten history but only if the remote branch tip still matches what you last fetched. This prevents accidentally overwriting commits that a teammate may have pushed after your last fetch, unlike the unconditional `--force`.",
    },
    {
      question:
        "You are in the middle of an interactive rebase and realize you made a mistake in the editor instructions. The rebase has not yet started applying commits. How do you cancel completely and return to your original branch state?",
      options: [
        "Close the terminal — the rebase will auto-rollback on next git command",
        "git rebase --abort",
        "git rebase --quit",
        "git reset --hard ORIG_HEAD",
      ],
      correctIndex: 1,
      explanation:
        "`git rebase --abort` is the definitive way to cancel a rebase at any point and restore the branch to its state before the rebase began. `git rebase --quit` stops the rebase without restoring—your branch stays in whatever partial state the rebase reached.",
    },
  ],

  "rebase-onto": [
    {
      question:
        "You branched `payments` off `feature-auth` (not `main`). `feature-auth` was abandoned, but your work in `payments` is valuable. You want to replay only the `payments` commits onto `main`. Which command achieves this?",
      options: [
        "git rebase main payments",
        "git rebase --onto main feature-auth payments",
        "git rebase --onto payments main feature-auth",
        "git cherry-pick feature-auth..payments",
      ],
      correctIndex: 1,
      explanation:
        "`git rebase --onto main feature-auth payments` tells Git: 'Take the commits in `payments` that are not in `feature-auth`, and replay them onto `main`.' The syntax is `--onto <newbase> <upstream> <branch>`, where `upstream` defines what commits to exclude.",
    },
    {
      question:
        "What does the `oldbase` argument (the middle argument) in `git rebase --onto newbase oldbase branch` represent?",
      options: [
        "The branch to be rebased",
        "The commit where the rebased commits will land",
        "The exclusive lower bound — commits reachable from this ref are NOT replayed",
        "The merge base computed automatically by Git",
      ],
      correctIndex: 2,
      explanation:
        "The `oldbase` ref defines the cutoff: only commits that are reachable from `branch` but NOT from `oldbase` are selected for replay. It acts as the exclusive start point of the range of commits that will be transplanted onto `newbase`.",
    },
    {
      question:
        "You ran `git rebase --onto main A B` and it succeeded. Where does the branch pointer `B` now point?",
      options: [
        "To the same commit it pointed to before—rebase --onto never moves branch pointers",
        "To the new tip commit after the replayed commits are applied on top of main",
        "To the tip of `main`",
        "To the merge base of `A` and `B`",
      ],
      correctIndex: 1,
      explanation:
        "After a successful `git rebase --onto`, the branch pointer (here `B`) is updated to point to the last replayed commit on top of `main`. The original commits still exist in the reflog but are no longer referenced by the branch.",
    },
    {
      question:
        "You have the branch structure: `main → A → B → C (topic)` and `main → A → D → E (side)`. You want only commits D and E replayed onto `main`, skipping commit A. Which command does this?",
      options: [
        "git rebase --onto main A side",
        "git rebase --onto main B side",
        "git rebase main side",
        "git rebase --onto side main topic",
      ],
      correctIndex: 0,
      explanation:
        "Since D and E are in `side` but not in `A`, using `git rebase --onto main A side` selects exactly D and E (commits after A in side's ancestry) and replays them on top of `main`. The result places D and E directly after `main`'s tip.",
    },
    {
      question:
        "You ran `git rebase --onto newbase oldbase branch` but forgot to checkout `branch` first. What happens?",
      options: [
        "The command fails with 'not a git repository'",
        "Git rebases the currently checked-out branch instead of `branch`",
        "Git rebases `branch` without requiring it to be checked out—the three-argument form handles this",
        "Git prompts you to checkout `branch` before proceeding",
      ],
      correctIndex: 2,
      explanation:
        "The three-argument form of `git rebase --onto newbase oldbase branch` operates on the named `branch` even if it is not currently checked out. After completion, the `branch` pointer is updated and HEAD remains on your current branch.",
    },
    {
      question:
        "Your team uses a `develop → feature → sub-feature` branching model. `feature` has been merged into `develop`. You want to move `sub-feature` commits directly onto `develop`. What is the correct invocation?",
      options: [
        "git rebase --onto develop sub-feature feature",
        "git rebase --onto develop feature sub-feature",
        "git rebase develop sub-feature",
        "git merge --onto develop feature sub-feature",
      ],
      correctIndex: 1,
      explanation:
        "`git rebase --onto develop feature sub-feature` means: take the commits in `sub-feature` that are beyond `feature`, and replay them on `develop`. Since `sub-feature` branched off `feature`, this neatly transplants only the sub-feature-specific commits.",
    },
    {
      question:
        "After `git rebase --onto newbase oldbase branch`, a coworker tries to `git pull` their local copy of `branch` and gets diverged history errors. What should you tell them to do?",
      options: [
        "Run `git merge origin/branch` to reconcile",
        "Delete their local branch and re-checkout from the remote: `git checkout -b branch origin/branch`",
        "Run `git fetch && git reset --hard origin/branch`",
        "Both B and C are valid approaches",
      ],
      correctIndex: 3,
      explanation:
        "Because the rebase rewrote history, your coworker's local branch has the old commits which now diverge from the force-pushed remote. They can either delete and re-checkout the branch or do a hard reset after fetching. Both approaches discard their local copy of the old commits in favour of the new history.",
    },
    {
      question:
        "You want to move a single commit (hash `abc1234`) from branch `hotfix` onto `main` without bringing along any other commits from `hotfix`. Which is the most precise tool?",
      options: [
        "git rebase --onto main hotfix~1 hotfix",
        "git rebase main hotfix",
        "git merge hotfix",
        "git rebase --onto main abc1234 hotfix",
      ],
      correctIndex: 0,
      explanation:
        "`git rebase --onto main hotfix~1 hotfix` selects only the tip commit of `hotfix` (the range from `hotfix~1` exclusive to `hotfix` inclusive) and replays it onto `main`. This is the `--onto` equivalent of a targeted cherry-pick but with branch pointer update.",
    },
    {
      question:
        "What is a key risk when using `git rebase --onto` on commits that already exist on a shared remote branch?",
      options: [
        "The `--onto` flag automatically pushes, which could corrupt the remote",
        "Teammates who pulled the original commits will have diverged history after you force-push",
        "Git will silently duplicate the commits on the remote",
        "The rebase will fail if the remote has branch protection rules",
      ],
      correctIndex: 1,
      explanation:
        "Like all rebases, `--onto` rewrites commit SHAs. If you force-push the rebased branch, any collaborator who already has the old commits will see their branch diverge. They must reset or reclone, so this operation must be coordinated with the team.",
    },
    {
      question:
        "You ran `git rebase --onto C A B` but the result shows only 2 of the expected 4 commits replayed. What is the most likely cause?",
      options: [
        "Git automatically squashes commits during --onto operations",
        "Two of the 4 commits were already reachable from C, so Git considered them already applied and skipped them",
        "The --onto flag has a built-in limit of 2 commits per invocation",
        "Two commits had empty diffs and were dropped automatically",
      ],
      correctIndex: 1,
      explanation:
        "Git uses a patch-equivalence check during rebase: if a commit's diff already appears in the target history, it is skipped to avoid duplicates. If some of the commits between A and B were already cherry-picked onto C's ancestry, they will be silently omitted from the replay.",
    },
  ],

  "cherry-pick": [
    {
      question:
        "A critical bug fix was committed to `hotfix` branch as commit `fix9a3`. You need that fix on `main` immediately without merging the entire `hotfix` branch. Which command applies only that commit to `main`?",
      options: [
        "git merge hotfix",
        "git rebase hotfix",
        "git cherry-pick fix9a3",
        "git apply fix9a3",
      ],
      correctIndex: 2,
      explanation:
        "`git cherry-pick fix9a3` copies the diff introduced by commit `fix9a3` and creates a new commit on the current branch with the same changes but a new SHA. It is the standard way to port a specific commit across branches without merging entire branch history.",
    },
    {
      question:
        "You cherry-picked a commit but want to review and stage additional changes before committing. Which flag lets you apply the changes to the working tree without auto-committing?",
      options: [
        "git cherry-pick --no-commit fix9a3",
        "git cherry-pick --staged fix9a3",
        "git cherry-pick --amend fix9a3",
        "git cherry-pick --pause fix9a3",
      ],
      correctIndex: 0,
      explanation:
        "`--no-commit` (or `-n`) applies the cherry-picked changes to the index and working tree but does not create a commit. This lets you inspect, modify, or combine the changes with other edits before committing manually.",
    },
    {
      question:
        "You want to cherry-pick a range of commits from `commit-A` (exclusive) to `commit-D` (inclusive) all at once. Which command syntax is correct?",
      options: [
        "git cherry-pick commit-A commit-D",
        "git cherry-pick commit-A..commit-D",
        "git cherry-pick commit-A...commit-D",
        "git cherry-pick commit-A^..commit-D",
      ],
      correctIndex: 3,
      explanation:
        "The `A..D` syntax in git-cherry-pick excludes `A` itself. To include `A`, you use `A^..D` (from A's parent, exclusive, to D inclusive). If you want commits A through D inclusive, `commit-A^..commit-D` is the correct form.",
    },
    {
      question:
        "You cherry-picked a commit and now `git log` shows it with a different hash than the original. A colleague asks why. What is the correct explanation?",
      options: [
        "Cherry-pick compresses commits, changing their hash",
        "The new commit has a different parent, author date, or committer info, so its SHA-1 is different",
        "Git signs cherry-picked commits with a different key",
        "The hash changes only if the cherry-pick introduced a conflict",
      ],
      correctIndex: 1,
      explanation:
        "A git commit's SHA-1 is computed from its tree, author, committer, message, and parent hash. Cherry-pick creates a new commit object with at minimum a different parent, so the resulting hash will always differ from the original even if the diff is byte-for-byte identical.",
    },
    {
      question:
        "You cherry-pick a commit and encounter a conflict. After resolving the conflict manually, what is the correct next step?",
      options: [
        "git commit -m 'cherry-pick resolved'",
        "git cherry-pick --continue",
        "git add <file> && git cherry-pick --continue",
        "git cherry-pick --skip",
      ],
      correctIndex: 2,
      explanation:
        "After resolving conflicts in a cherry-pick, you must stage the resolved files with `git add` before calling `git cherry-pick --continue`. The `--continue` command then creates the commit. Skipping the `git add` step will result in an error.",
    },
    {
      question:
        "You accidentally cherry-picked the wrong commit onto `main`. The push has NOT happened yet. What is the quickest way to undo the cherry-pick?",
      options: [
        "git revert HEAD",
        "git reset --hard HEAD~1",
        "git cherry-pick --abort",
        "git stash",
      ],
      correctIndex: 1,
      explanation:
        "Since the commit has been created locally but not pushed, `git reset --hard HEAD~1` moves the branch pointer back one commit and discards the cherry-picked commit entirely. `git revert` would create a new commit that undoes the changes, which is preferable if the commit was already pushed.",
    },
    {
      question:
        "You want to cherry-pick a commit but preserve the original author information rather than having the cherry-picker set as the author. Which flag enables this?",
      options: [
        "git cherry-pick --signoff",
        "git cherry-pick --keep-original-author",
        "git cherry-pick --preserve-merges",
        "git cherry-pick --reset-author=false (not a real flag) — there is no such flag; author info is always preserved by default",
      ],
      correctIndex: 3,
      explanation:
        "By default, `git cherry-pick` preserves the original Author field from the source commit. The committer is set to whoever ran the cherry-pick. If you want to override the author, you use `--reset-author`. No special flag is needed to keep the original author.",
    },
    {
      question:
        "A merge commit exists in `feature` that you want to cherry-pick onto `main`. Running `git cherry-pick <merge-commit-hash>` fails with an error. What flag is required and what does it specify?",
      options: [
        "--allow-merge to let git handle it automatically",
        "-m <parent-number> to specify which parent's diff to apply",
        "--no-commit to skip the merge commit object creation",
        "--strategy=ours to pick the correct side",
      ],
      correctIndex: 1,
      explanation:
        "Merge commits have two parents. Git does not know which parent to diff against to produce the patch. You must supply `-m 1` (to use the first parent as the mainline) or `-m 2` (to use the second). Typically `-m 1` is correct when cherry-picking a merge commit onto `main`.",
    },
    {
      question:
        "You cherry-picked commits X, Y, and Z onto `release`. Later you realize commit Y was already effectively present in `release` via a previous patch. What does git do with Y during the cherry-pick?",
      options: [
        "Git aborts the entire cherry-pick sequence when it detects a duplicate",
        "Git applies Y and creates a new (empty) commit for it",
        "Git detects the patch is already applied and skips Y, applying X and Z successfully",
        "Git creates a conflict that you must resolve manually",
      ],
      correctIndex: 2,
      explanation:
        "When git cherry-pick detects that a commit's patch is already present in the target branch (through its patch-id matching), it skips that commit rather than duplicating it. You can also use `--skip` manually if you get an empty-commit error when cherry-picking ranges.",
    },
    {
      question:
        "You want to cherry-pick five commits from another branch and have them appear as a single commit on `main`. Which sequence of flags achieves this?",
      options: [
        "git cherry-pick -n A B C D E && git commit -m 'combined'",
        "git cherry-pick --squash A..E",
        "git cherry-pick A..E && git rebase -i HEAD~5",
        "git cherry-pick --fixup A B C D E",
      ],
      correctIndex: 0,
      explanation:
        "Using `-n` (--no-commit) with multiple commits applies all five sets of changes to the index without committing each one. You then create a single `git commit` with your desired message, resulting in one combined commit on `main`.",
    },
  ],

  "bisect": [
    {
      question:
        "A bug appeared sometime in the last 200 commits on `main`. You know the code was working on tag `v2.0.0`. Which sequence of commands correctly starts a bisect session?",
      options: [
        "git bisect start && git bisect bad HEAD && git bisect good v2.0.0",
        "git bisect begin HEAD v2.0.0",
        "git bisect start v2.0.0 HEAD",
        "git bisect run HEAD v2.0.0",
      ],
      correctIndex: 0,
      explanation:
        "`git bisect start` initialises the session, then you mark the known-bad commit (usually HEAD) with `git bisect bad` and the known-good commit with `git bisect good <ref>`. Git then checks out the midpoint and asks you to test it.",
    },
    {
      question:
        "You are mid-bisect and the currently checked-out commit passes your tests. Which command do you run to tell Git the current commit is good?",
      options: [
        "git bisect pass",
        "git bisect good",
        "git bisect ok",
        "git bisect continue",
      ],
      correctIndex: 1,
      explanation:
        "`git bisect good` informs Git that the current commit does not have the bug. Git will then check out a commit between this good commit and the last known bad commit, halving the search space again.",
    },
    {
      question:
        "After several rounds of marking commits good or bad, `git bisect` outputs: `abc1234 is the first bad commit`. What does this mean?",
      options: [
        "abc1234 is the only commit that has bugs in the repository",
        "abc1234 is the earliest commit in the bisect range that exhibits the bad behaviour",
        "abc1234 was marked bad by a previous developer",
        "abc1234 introduced a syntax error that blocks compilation",
      ],
      correctIndex: 1,
      explanation:
        "`git bisect` performs a binary search to find the first commit where the bad condition appeared. 'First bad commit' means every commit before it tested good and every commit from it onward tested bad—it is the commit that introduced the regression.",
    },
    {
      question:
        "You are bisecting and the current commit is untestable (e.g., it won't compile due to an unrelated issue). What command should you use so Git skips this commit and picks another?",
      options: [
        "git bisect bad",
        "git bisect ignore",
        "git bisect skip",
        "git bisect next",
      ],
      correctIndex: 2,
      explanation:
        "`git bisect skip` tells Git to skip the current commit and choose a different one from the remaining search range. Git may report that it cannot guarantee finding the first bad commit if too many commits are skipped, but bisecting continues.",
    },
    {
      question:
        "How many commits does `git bisect` need to check (at most) to find the first bad commit among 1024 commits?",
      options: ["512", "32", "10", "64"],
      correctIndex: 2,
      explanation:
        "Binary search requires at most log₂(n) steps. log₂(1024) = 10. Each test eliminates half the remaining candidates, so 10 checks are sufficient to pinpoint the first bad commit among 1,024 candidates.",
    },
    {
      question:
        "After finishing a bisect investigation, which command restores your repository to its normal state (returns HEAD to the original branch)?",
      options: [
        "git bisect done",
        "git bisect stop",
        "git bisect reset",
        "git checkout main",
      ],
      correctIndex: 2,
      explanation:
        "`git bisect reset` ends the bisect session, checks out the branch you were on when you started (or a specified commit), and cleans up the bisect state files. Simply checking out `main` would leave bisect metadata behind.",
    },
    {
      question:
        "You want to run `git bisect` on a file that is only present in certain commits. During bisect, some commits don't have the file and your test script exits with error code 1 (bad). How do you handle commits where the file is absent?",
      options: [
        "Use `git bisect bad` — absence of the file means the bug exists",
        "Use `git bisect skip` for commits where the file is absent",
        "Use `git bisect good` — if the file is absent there is no bug",
        "Restart bisect with a narrower range that excludes those commits",
      ],
      correctIndex: 1,
      explanation:
        "If a commit is untestable because the relevant file or feature does not exist yet, `git bisect skip` is appropriate. Marking absent-file commits as bad would incorrectly move the first bad commit detection to a point before the regression actually occurred.",
    },
    {
      question:
        "A colleague says git bisect found the first bad commit but it seems wrong—the commit only changes documentation. What should you consider?",
      options: [
        "Git bisect always returns an accurate result; trust it implicitly",
        "The commit may have changed something that triggers a latent bug; investigate the diff carefully",
        "Documentation commits cannot be marked as bad; git bisect would skip them",
        "Reset and re-run bisect — git bisect never marks documentation commits as bad",
      ],
      correctIndex: 1,
      explanation:
        "Git bisect reports the first commit where your test returned bad. If that commit looks innocuous (docs only), it is possible the test logic has a flaw, or a dependency/tooling change in that commit has a side effect. Always inspect the diff rather than dismissing the result.",
    },
    {
      question:
        "You have been bisecting manually for 20 rounds. Your colleague suggests using `git bisect run`. What advantage does `git bisect run <script>` offer?",
      options: [
        "It automatically downloads the correct version of your code from the remote",
        "It runs your test script at each bisect step and marks commits good or bad based on the exit code, fully automating the search",
        "It runs the bisect in parallel across multiple branches simultaneously",
        "It uses machine learning to predict which commit is bad without checking out each one",
      ],
      correctIndex: 1,
      explanation:
        "`git bisect run <script>` automates the bisect loop: after each checkout, it executes your script. An exit code of 0 means good; exit code 1–127 (except 125) means bad; 125 means skip. This can compress a 20-round manual bisect into an unattended automated run.",
    },
    {
      question:
        "You started a bisect with `git bisect bad HEAD` and `git bisect good v1.0`. After a few steps, you realise you had good and bad backwards. What is the correct resolution?",
      options: [
        "Continue marking commits and Git will auto-correct the direction",
        "Run `git bisect reset` and start over with the correct good/bad assignments",
        "Use `git bisect swap` to reverse good and bad",
        "Mark every remaining commit as bad to force the algorithm to converge",
      ],
      correctIndex: 1,
      explanation:
        "There is no `git bisect swap` command. The correct approach is `git bisect reset` to abort the current session, then restart with `git bisect start`, marking the correct commit as bad and the correct one as good. Continuing with reversed labels would produce a meaningless result.",
    },
  ],
};
