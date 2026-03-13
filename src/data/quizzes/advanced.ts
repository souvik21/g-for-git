import type { QuizQuestion } from '@/types';

export const advancedQuizzes: Record<string, QuizQuestion[]> = {

  // ─── Submodules ────────────────────────────────────────────────────────────
  "submodules": [
    {
      question: "You run `git submodule add https://github.com/org/lib.git vendor/lib`. After the command completes, which files are created or modified in your repository?",
      options: [
        "Only .gitmodules is created; the submodule directory is populated on next commit",
        ".gitmodules is created/updated with the submodule config, and a new gitlink entry (special 160000-mode commit pointer) is staged in the index for vendor/lib",
        ".gitmodules, .git/config, and a full copy of the lib repository is committed inline",
        "A symlink vendor/lib → .git/modules/lib is created and staged"
      ],
      correctIndex: 1,
      explanation: "`git submodule add` creates or appends to .gitmodules (the versioned submodule registry) and adds an entry to .git/config. It clones the submodule into vendor/lib and stages a gitlink entry in the parent repo's index — a special mode-160000 object that records the exact commit SHA the submodule is pinned to."
    },
    {
      question: "A teammate clones your repository and reports that vendor/lib is an empty directory. What do they need to run?",
      options: [
        "git fetch --recurse-submodules",
        "git submodule update --init --recursive",
        "git clone --depth=1 https://github.com/org/lib.git vendor/lib",
        "git checkout -- vendor/lib"
      ],
      correctIndex: 1,
      explanation: "`git clone` does not populate submodules by default — it only creates the empty directory placeholders. `git submodule update --init` reads .gitmodules, clones each submodule into its path, and checks out the pinned commit. `--recursive` handles nested submodules (submodules within submodules)."
    },
    {
      question: "You `cd vendor/lib` inside a repository with submodules and run `git log`. You notice HEAD is not on any branch — it says `HEAD detached at abc1234`. Is this expected?",
      options: [
        "No — this indicates the submodule is corrupted and should be re-initialized",
        "Yes — submodules are intentionally checked out in detached HEAD state, pinned to the exact commit the parent repo recorded",
        "No — submodules should always track the default branch of the upstream repo",
        "Yes, but only on macOS; Linux systems check out a branch automatically"
      ],
      correctIndex: 1,
      explanation: "Submodule design is intentional: the parent repo records a specific commit SHA, not a branch name. When `git submodule update` checks out the submodule, it detaches HEAD at that exact commit to ensure reproducibility. If you want the submodule to track a branch, you must configure `submodule.<name>.branch` in .gitmodules."
    },
    {
      question: "You update the submodule to a newer commit by running `cd vendor/lib && git checkout v2.0`. Back in the parent repo, `git status` shows `vendor/lib` as modified. What do you do next?",
      options: [
        "Run `git submodule sync` to propagate the change automatically",
        "Run `git add vendor/lib` to stage the updated gitlink pointer, then commit",
        "Edit .gitmodules manually to update the commit SHA, then commit",
        "Run `git submodule update vendor/lib` to record the change"
      ],
      correctIndex: 1,
      explanation: "Updating the submodule's checked-out commit changes the gitlink entry the parent repo sees. `git status` shows the submodule as modified because the recorded commit SHA differs from the current checked-out SHA. You stage the change with `git add vendor/lib` (which records the new SHA in the index) and then commit to pin the parent repo to the new submodule commit."
    },
    {
      question: "You want all developers to always clone with submodules populated automatically. What `git clone` flag achieves this in a single command?",
      options: [
        "git clone --submodules <url>",
        "git clone --recurse-submodules <url>",
        "git clone --with-submodules <url>",
        "git clone --init-submodules <url>"
      ],
      correctIndex: 1,
      explanation: "`git clone --recurse-submodules` clones the repository and immediately runs `git submodule update --init --recursive`, populating all submodules (including nested ones). You can also set `submodule.recurse = true` in your global git config to make this the default behavior for all clone and pull operations."
    },
    {
      question: "You want to remove a submodule from your repository entirely. Which sequence of steps is correct?",
      options: [
        "Delete the submodule directory and run `git commit -a`",
        "Run `git submodule deinit vendor/lib`, then `git rm vendor/lib`, then commit, then optionally delete `.git/modules/lib`",
        "Edit .gitmodules to remove the entry and run `git submodule sync`",
        "Run `git rm --cached vendor/lib` and delete .gitmodules"
      ],
      correctIndex: 1,
      explanation: "Removing a submodule requires several steps: `git submodule deinit vendor/lib` unregisters it from .git/config and cleans the working directory; `git rm vendor/lib` removes the gitlink entry and the .gitmodules entry from the index; committing records the removal; and optionally deleting `.git/modules/lib` cleans up the cached clone data."
    },
    {
      question: "You run `git submodule foreach 'git fetch && git checkout main'`. What does this command do?",
      options: [
        "It runs the shell command in the parent repository's root, not inside each submodule",
        "It iterates over every registered submodule, changing into each directory and running the provided shell command",
        "It fetches all submodule updates and merges them into main automatically",
        "It only works for submodules that have been initialized; uninitialized submodules are skipped with an error"
      ],
      correctIndex: 1,
      explanation: "`git submodule foreach` iterates over all initialized submodules, `cd`ing into each directory and executing the provided shell command with relevant environment variables (`$name`, `$sm_path`, `$sha1`) set. It is the standard way to run bulk operations across all submodules — fetching, switching branches, running tests, etc."
    },
    {
      question: "After pulling changes in the parent repo, `git submodule status` shows a `+` prefix before one submodule's SHA. What does the `+` indicate?",
      options: [
        "The submodule has new commits that have not been pushed to the remote",
        "The submodule's checked-out commit differs from the SHA the parent commit records — it needs `git submodule update`",
        "The submodule has been modified with uncommitted changes in its working tree",
        "The submodule was added since the last `git submodule sync`"
      ],
      correctIndex: 1,
      explanation: "`git submodule status` prefixes each line: `-` means not initialized, `+` means checked-out commit differs from the parent repo's recorded SHA, `U` means there are merge conflicts. A `+` after pulling the parent means the parent now pins a different submodule commit than what's checked out — run `git submodule update` to sync."
    },
    {
      question: "You want to push your parent repo changes but ensure the new submodule commit is also available on the submodule's remote. Which flag helps enforce this?",
      options: [
        "git push --include-submodules",
        "git push --recurse-submodules=check",
        "git push --submodule-check",
        "git push --all-submodules"
      ],
      correctIndex: 1,
      explanation: "`git push --recurse-submodules=check` aborts the parent push if any submodule commit being referenced has not been pushed to its remote. Using `=on-demand` goes further — it automatically pushes submodules before pushing the parent. This prevents others from cloning a parent repo that references an inaccessible submodule commit."
    },
    {
      question: "You run `git diff HEAD` and see `Subproject commit abc1234` changed to `Subproject commit def5678` for vendor/lib. What does this diff represent?",
      options: [
        "A diff of the file changes within the submodule between those two commits",
        "The change in the gitlink pointer — the parent repo is now pinned to a different submodule commit",
        "A conflict marker showing two versions of the submodule URL",
        "The diff of the .gitmodules file showing the old and new branch names"
      ],
      correctIndex: 1,
      explanation: "In the parent repo, a submodule appears as a single gitlink entry. `git diff` on a submodule shows the change in the pinned commit SHA, not the internal file changes. To see what changed inside the submodule between those two commits, you would need to run `git log abc1234..def5678` from within the submodule directory."
    }
  ],

  // ─── Worktrees ─────────────────────────────────────────────────────────────
  "worktrees": [
    {
      question: "You are in the middle of a feature branch and get a high-priority hotfix request. You want to work on both simultaneously without stashing or committing incomplete work. What git feature solves this?",
      options: [
        "git stash branch <new-branch>",
        "git worktree add ../hotfix hotfix-branch",
        "git clone . ../hotfix-copy",
        "git checkout -b hotfix --orphan"
      ],
      correctIndex: 1,
      explanation: "`git worktree add` creates a new working directory linked to the same git repository, checking out a different branch there. Both working trees share the same .git directory and object store, so no files are duplicated. You can build, test, and commit independently in each worktree while your feature work remains untouched."
    },
    {
      question: "You run `git worktree list`. The first entry has `(bare)` next to the path. What does this indicate?",
      options: [
        "The main repository is a bare clone that has no working tree",
        "The first worktree entry is always marked bare as a placeholder",
        "The repository was initialized with `git init --bare` and the working directory was added later",
        "The worktree's index is empty — no files have been staged"
      ],
      correctIndex: 0,
      explanation: "A bare repository has no working tree — it contains only the git data (equivalent to the .git directory). `git worktree list` marks the main worktree as `(bare)` when the repository was cloned or initialized with `--bare`. Additional linked worktrees (from `git worktree add`) will show their branch and path normally."
    },
    {
      question: "You try to run `git worktree add ../review feature-x` but git rejects it with `fatal: 'feature-x' is already checked out`. Why?",
      options: [
        "feature-x is a protected branch and cannot be checked out in a worktree",
        "Each branch can be checked out in at most one worktree at a time; feature-x is already in use somewhere",
        "git worktree only works with new branches; existing branches must use `git worktree add -b`",
        "The path ../review already exists and git refuses to overwrite it"
      ],
      correctIndex: 1,
      explanation: "git enforces that the same branch cannot be checked out in two worktrees simultaneously. This prevents inconsistent states — two worktrees advancing the same branch pointer independently would cause conflicts. To work around this, you can create a new branch from feature-x: `git worktree add -b hotfix-from-feature ../review feature-x`."
    },
    {
      question: "You delete a worktree directory manually with `rm -rf ../hotfix` without running `git worktree remove`. What do you need to do to clean up?",
      options: [
        "Nothing — git automatically detects deleted worktree directories during the next operation",
        "Run `git worktree prune` to clean up the stale administrative files in .git/worktrees/",
        "Delete .git/worktrees/hotfix manually",
        "Run `git gc` which automatically prunes orphaned worktree metadata"
      ],
      correctIndex: 1,
      explanation: "Each linked worktree has metadata stored in .git/worktrees/<name>/. Deleting the working directory manually leaves this metadata orphaned. `git worktree prune` detects worktrees whose directory no longer exists and removes their .git/worktrees/ entries. Many git commands also warn about stale worktrees and suggest running prune."
    },
    {
      question: "How do linked worktrees share git objects? If you make a commit in a linked worktree, can you immediately access that commit from the main worktree?",
      options: [
        "No — each worktree has its own object store that must be synced with `git worktree sync`",
        "Yes — all linked worktrees share the same .git directory and object store; objects created in any worktree are immediately visible in all others",
        "Yes, but only after running `git fetch` between worktrees to transfer the new objects",
        "No — commits in a linked worktree are stored in .git/worktrees/<name>/objects/ separately"
      ],
      correctIndex: 1,
      explanation: "Linked worktrees share the same .git directory. There is one object store (.git/objects/) and one ref namespace. A commit made in any worktree is immediately accessible from all others because it's written to the shared object store. Each worktree has its own HEAD, index, and working tree, but shares everything else."
    },
    {
      question: "You want to create a worktree for a new branch that doesn't exist yet. Which command creates the worktree and the branch simultaneously?",
      options: [
        "git worktree add ../release --new-branch release/2.0",
        "git worktree add -b release/2.0 ../release main",
        "git branch release/2.0 && git worktree add ../release release/2.0",
        "git worktree add ../release release/2.0 --create"
      ],
      correctIndex: 1,
      explanation: "`git worktree add -b <new-branch> <path> [<commit-ish>]` creates a new branch and a new worktree in one step. The branch is created starting from the specified commit (or HEAD if omitted). This is equivalent to `git branch -b release/2.0 main` followed by `git worktree add ../release release/2.0`."
    },
    {
      question: "You have three linked worktrees. You want to see the path, HEAD commit, and branch for each. Which command provides this?",
      options: [
        "git worktree status --all",
        "git worktree list --porcelain",
        "git log --all --worktrees",
        "git branch --worktrees -vv"
      ],
      correctIndex: 1,
      explanation: "`git worktree list` shows all worktrees with their paths, HEAD SHAs (short), and branch names. Adding `--porcelain` outputs a stable, script-friendly format with one field per line separated by blank lines between entries. This is the canonical command for inspecting all active worktrees."
    },
    {
      question: "You want to archive a project to a zip file from a specific tag without changing your working tree. How can you use a worktree to accomplish this cleanly?",
      options: [
        "git worktree add --detach /tmp/archive v2.0 && cd /tmp/archive && zip -r archive.zip .",
        "git archive --worktree v2.0 --format=zip -o archive.zip",
        "git checkout v2.0 --worktree=/tmp/archive && zip -r archive.zip /tmp/archive",
        "git worktree add --tag /tmp/archive v2.0"
      ],
      correctIndex: 0,
      explanation: "`git worktree add --detach <path> <commit-ish>` creates a worktree in detached HEAD state at the specified tag or commit, without disturbing your current working tree. You can then package the files, run tests, or do builds, then clean up with `git worktree remove /tmp/archive`. This is also achievable with `git archive v2.0 --format=zip -o archive.zip`."
    },
    {
      question: "You run `git worktree move ../hotfix ../emergency-fix`. What does this command do?",
      options: [
        "It is not a valid git command — worktree paths cannot be changed",
        "It moves the worktree directory from ../hotfix to ../emergency-fix and updates git's internal worktree metadata to reflect the new path",
        "It renames the branch checked out in ../hotfix to emergency-fix",
        "It moves the branch ref and all commits from the hotfix branch to a new branch named emergency-fix"
      ],
      correctIndex: 1,
      explanation: "`git worktree move <worktree> <new-path>` relocates the working tree directory and updates the path recorded in .git/worktrees/ metadata. Without this command, manually moving the directory would leave git pointing to the old path and require `git worktree prune` followed by re-adding the worktree."
    },
    {
      question: "You're using a bare clone as a server-side repo with several linked worktrees for CI builds. You try to push to a branch that a worktree currently has checked out. What happens?",
      options: [
        "The push succeeds — bare repos with worktrees allow pushing to any branch",
        "The push is rejected with a warning that the branch is currently checked out in a linked worktree",
        "The push succeeds but the worktree's working tree is automatically updated to match",
        "The push succeeds but the worktree enters a detached HEAD state automatically"
      ],
      correctIndex: 1,
      explanation: "Git protects against pushing to a branch that's currently checked out in a worktree. The push would update the branch ref, but the worktree's working tree wouldn't automatically update — leaving it with a mismatched HEAD. Git therefore rejects such pushes to prevent confusion, just as it does for the main worktree of a non-bare repo."
    }
  ],

  // ─── Hooks ─────────────────────────────────────────────────────────────────
  "hooks": [
    {
      question: "You write a pre-commit hook that runs your test suite. When you run `git commit`, the tests fail and the hook exits with code 1. What happens?",
      options: [
        "Git shows a warning but proceeds with the commit anyway",
        "The commit is aborted — a non-zero exit code from a pre-commit hook cancels the operation",
        "Git retries the commit after a 5-second delay",
        "Git creates the commit but marks it with a failure flag in the reflog"
      ],
      correctIndex: 1,
      explanation: "Pre-commit, commit-msg, and pre-push hooks are blocking: a non-zero exit code aborts the git operation entirely. This is by design — hooks are meant to enforce policies. Only hooks that run after the operation (like post-commit and post-push) cannot cancel it. The user can bypass the pre-commit hook with `git commit --no-verify`."
    },
    {
      question: "You want to enforce a commit message format (e.g., must start with a JIRA ticket like `PROJ-123:`). Which hook file should you create?",
      options: [
        ".git/hooks/pre-commit",
        ".git/hooks/commit-msg",
        ".git/hooks/prepare-commit-msg",
        ".git/hooks/post-commit"
      ],
      correctIndex: 1,
      explanation: "The `commit-msg` hook receives the path to the file containing the commit message as its first argument. You can read and validate (or rewrite) the message in this hook. Exiting non-zero aborts the commit. This is the correct hook for enforcing message format policies, whereas `pre-commit` runs before the message is written."
    },
    {
      question: "You clone a repository and notice the .git/hooks/ directory has sample files but your team's custom hooks are missing. Why don't hooks transfer with `git clone`?",
      options: [
        "Hooks are only stored in packed-refs and require a special flag to clone",
        "Hooks are stored in .git/hooks/ which is not part of the committed tree; git never commits the .git directory",
        "Hooks are encrypted with the repository owner's GPG key and cannot be shared",
        "Hooks are stored separately in .git/config and require `git config --system` to distribute"
      ],
      correctIndex: 1,
      explanation: "The .git/ directory is never committed or transferred during clone — it's the repository metadata, not part of the working tree. To share hooks with a team, common patterns include: committing hooks to a tracked directory (e.g., .githooks/), using a tool like Husky that installs hooks from package.json, or configuring `core.hooksPath` to point to a tracked directory."
    },
    {
      question: "You configure `git config core.hooksPath .githooks` and commit your hooks to .githooks/. After a team member clones and runs the project setup script, the hooks work. What is the key advantage of this approach over .git/hooks/?",
      options: [
        "Hooks in .githooks/ run faster because they bypass git's hook dispatcher",
        "The hooks are version-controlled and shared with the whole team, ensuring everyone has the same hook scripts",
        "Hooks in .githooks/ can run in parallel, unlike those in .git/hooks/",
        "This approach allows hooks to be encrypted per-user"
      ],
      correctIndex: 1,
      explanation: "Setting `core.hooksPath` to a tracked directory allows hooks to be version-controlled like any other project file. Every team member who clones the repo gets the same hooks after running the setup command. This solves the fundamental problem that .git/hooks/ is local-only and not shared through clone or fetch."
    },
    {
      question: "You have a `pre-push` hook that prevents pushing to `main` directly. A developer bypasses it with `git push --no-verify`. What does `--no-verify` skip?",
      options: [
        "Only the pre-push hook",
        "All hooks that can block an operation: pre-commit, commit-msg, and pre-push",
        "All hooks including post-commit and post-receive",
        "`--no-verify` only works for commit operations, not push"
      ],
      correctIndex: 1,
      explanation: "`--no-verify` (or `-n`) skips the hooks that can abort the operation. For `git commit`, it skips `pre-commit` and `commit-msg`. For `git push`, it skips `pre-push`. Post-operation hooks (post-commit, post-push) are not affected by `--no-verify`. Server-side hooks (pre-receive, update, post-receive) cannot be bypassed by the client."
    },
    {
      question: "You write a post-commit hook that sends a Slack notification. The webhook call fails and the hook exits with code 1. What is the consequence?",
      options: [
        "The commit is rolled back to prevent inconsistent notifications",
        "Git prints a warning but the commit is not affected — post-commit hooks cannot abort operations",
        "Git retries the hook up to 3 times before giving up",
        "Git stages the failure and includes a notification error in the next commit"
      ],
      correctIndex: 1,
      explanation: "Post-commit hooks run after the commit object is written and the branch ref is updated. They cannot roll back or abort the commit. If a post-commit hook fails, git prints an error message to stderr but the commit stands. This makes post-commit safe for side effects like notifications, but unreliable for enforcement."
    },
    {
      question: "You want to run a hook that fires before `git rebase` and can abort it. Which hook should you use?",
      options: [
        "pre-commit — it fires before any history-rewriting operation",
        "pre-rebase — it fires before a rebase begins and can abort it by exiting non-zero",
        "pre-merge-commit — it intercepts all history modifications including rebase",
        "There is no hook that fires before rebase"
      ],
      correctIndex: 1,
      explanation: "The `pre-rebase` hook fires before `git rebase` begins. It receives the upstream branch and (optionally) the branch being rebased as arguments. Exiting non-zero aborts the rebase. Common uses include preventing rebase of already-pushed branches or enforcing branch naming conventions."
    },
    {
      question: "You want a server-side hook that rejects any push containing commits without a GPG signature. Which hook and on which side?",
      options: [
        "pre-push hook on the client side — the client checks signatures before pushing",
        "pre-receive hook on the server side — it receives the old/new SHA pairs and can reject the push",
        "update hook on the server side — it fires once per ref being updated",
        "post-receive hook on the server side — it processes pushes after they are accepted"
      ],
      correctIndex: 1,
      explanation: "Server-side hooks run on the git server and cannot be bypassed by clients. The `pre-receive` hook receives all refs being pushed at once via stdin (old-sha new-sha refname per line) and exits non-zero to reject the entire push. `update` runs once per ref and is better for per-branch policies. `post-receive` runs after the push is already accepted."
    },
    {
      question: "Your `commit-msg` hook script starts with `#!/bin/sh` and reads the message with `cat \"$1\"`. In the hook, `$1` is the path to which file?",
      options: [
        "The .git/COMMIT_EDITMSG file containing the draft commit message",
        "The staged files list",
        "The .git/config file",
        "The path to the commit object being created"
      ],
      correctIndex: 0,
      explanation: "Git passes the path `.git/COMMIT_EDITMSG` as the first argument `$1` to the `commit-msg` hook. This file contains the full commit message text the user typed (or the template text). Your hook reads this file to validate, and can write to it to modify the message. Exiting non-zero rejects the commit."
    },
    {
      question: "You install a `pre-commit` hook but it never seems to run. You check and the file exists at .git/hooks/pre-commit. What is the most likely reason it's not executing?",
      options: [
        "The hook filename must end with .sh to be recognized",
        "The hook file does not have the executable bit set (chmod +x)",
        "Hooks are disabled by default and must be enabled with `git config hooks.enabled true`",
        "The hook is in the wrong directory; it should be at .git/pre-commit, not .git/hooks/pre-commit"
      ],
      correctIndex: 1,
      explanation: "Git hook files must be executable to run. The most common reason a hook silently doesn't fire is that the executable bit is not set. Fix with `chmod +x .git/hooks/pre-commit`. On Windows, the executable bit is less relevant but the shebang line (`#!/bin/sh`) and file format (not Windows line endings) matter for hook execution."
    }
  ],

  // ─── Git Attributes ────────────────────────────────────────────────────────
  "git-attributes": [
    {
      question: "You add `*.png binary` to .gitattributes. Your colleague on Windows pulls the repo. What behavior does this attribute enforce?",
      options: [
        "Git converts PNG files to a text representation for better diff output on Windows",
        "Git treats PNG files as binary: no CRLF line-ending conversion, no text diff, and merge conflicts use binary conflict markers",
        "Git refuses to commit PNG files and prints an error",
        "Git stores PNG files as separate pack entries to improve compression"
      ],
      correctIndex: 1,
      explanation: "Marking a file pattern as `binary` is shorthand for `-text -diff`. It tells git to skip line-ending normalization (preventing CRLF corruption of binary data), not to generate text diffs, and to handle merge conflicts with binary-safe markers. This is critical for any binary asset that would be corrupted by newline translation."
    },
    {
      question: "Your team works across Windows and Linux. Some developers see `^M` characters at end of lines. You add `* text=auto` to .gitattributes. What does this do?",
      options: [
        "It converts all files to LF in the repository and converts to the OS native line ending in the working tree",
        "It marks all files as text and prevents git from making any line ending changes",
        "It runs a custom auto-detection script to classify files as text or binary",
        "It configures git to use CRLF for all files on all platforms"
      ],
      correctIndex: 0,
      explanation: "`text=auto` tells git to auto-detect whether a file is text and, if so, normalize line endings to LF in the repository (on commit) and convert to the platform's native line ending in the working tree (on checkout). This ensures consistent LF storage while giving Windows users CRLF locally, eliminating the `^M` problem."
    },
    {
      question: "You add a custom diff driver in .gitattributes: `*.docx diff=word`. You configure `git config diff.word.textconv antiword`. What happens when you run `git diff` on a .docx file?",
      options: [
        "Git shows a hex dump of the binary differences between the two versions",
        "Git runs `antiword` on each version to extract text, then diffs the text output — producing a readable word-level diff",
        "Git refuses to diff the file because binary files cannot be diffed",
        "Git converts the .docx to PDF and opens a visual diff tool"
      ],
      correctIndex: 1,
      explanation: "A `textconv` filter is a command that converts a binary file to text for diffing purposes. Git runs the specified command on each version of the file and diffs the text output. The binary files themselves are stored unchanged; only the diff display uses the converter. This enables meaningful diffs for Word docs, PDFs, SQLite databases, and other binary formats."
    },
    {
      question: "You add `dist/ export-ignore` to .gitattributes. What effect does this have?",
      options: [
        "The dist/ directory is ignored by git status and will not be committed",
        "The dist/ directory is excluded from `git archive` exports but remains tracked in the repository",
        "Files in dist/ are excluded from merge operations to prevent conflicts",
        "The dist/ directory is skipped during `git push` to reduce transfer size"
      ],
      correctIndex: 1,
      explanation: "`export-ignore` affects `git archive` output only. Files and directories marked with it are committed and tracked normally but are excluded when creating distribution archives. This is ideal for the dist/ directory, CI config files, or tests that shouldn't be included in source tarballs shipped to end users."
    },
    {
      question: "You configure `*.json merge=ours` in .gitattributes. During a merge conflict in a JSON file, what happens?",
      options: [
        "Git uses a JSON-aware merge strategy that properly handles object key ordering",
        "Git automatically resolves the conflict by always keeping the current branch's version of the file",
        "Git prompts the user to choose between ours and theirs versions interactively",
        "Git refuses to merge files with this attribute and requires manual resolution"
      ],
      correctIndex: 1,
      explanation: "The `ours` merge driver resolves conflicts by always keeping the current branch's version without producing a conflict marker. This is useful for auto-generated files where your version is always correct (e.g., package-lock.json). Note: this is different from the `ours` merge strategy — this is a per-file attribute."
    },
    {
      question: "You want git to store the keyword `$Id$` in source files as `$Id: <sha1>$` after checkout. Which .gitattributes mechanism handles this?",
      options: [
        "*.c ident — git expands $Id$ to the blob SHA during checkout and collapses it on commit",
        "*.c keyword=sha1 — a built-in keyword substitution feature",
        "*.c filter=rcs — triggers the RCS keyword expansion filter",
        "*.c subst=id — applies SHA substitution during smudge"
      ],
      correctIndex: 0,
      explanation: "The `ident` attribute tells git to expand `$Id$` to `$Id: <blob-sha1>$` during checkout (smudge) and collapse it back to `$Id$` during commit (clean). This is a lightweight keyword substitution for embedding the blob's content hash. Note it records the blob SHA, not the commit SHA — for commit SHA, you'd need a custom filter."
    },
    {
      question: "You add a clean/smudge filter in .gitattributes: `*.env filter=vault`. The smudge command decrypts and clean encrypts. When does each run?",
      options: [
        "Clean runs on `git push`; smudge runs on `git pull`",
        "Clean runs when staging (writing to the repo); smudge runs when checking out (writing to the working tree)",
        "Clean runs on `git commit`; smudge runs on `git checkout`",
        "Clean and smudge both run on every `git status` to detect changes"
      ],
      correctIndex: 1,
      explanation: "Clean and smudge are called during the transition between working tree and index/object store. The clean filter runs when git reads a file from disk to store it (on `git add`), transforming it before it's hashed and stored. The smudge filter runs when git writes a file to the working tree (on checkout), transforming stored content back to the working form."
    },
    {
      question: "You run `git check-attr diff README.md` and get `README.md: diff: unspecified`. What does `unspecified` mean?",
      options: [
        "README.md has no diff attribute set in any .gitattributes file; git will use default diff behavior",
        "The diff attribute is set to an unknown value that git cannot interpret",
        "README.md is a binary file and the diff attribute is not applicable",
        "The .gitattributes file has a syntax error preventing attribute parsing"
      ],
      correctIndex: 0,
      explanation: "`git check-attr` shows the attribute value for a file. `unspecified` means no .gitattributes rule matches the file for that attribute — it is neither set nor unset, and git falls back to default behavior. This is different from `unset` (explicitly `-diff`) or a named value like `diff=word`."
    },
    {
      question: "You want to tell git that `src/generated/parser.c` should never show in `git diff` output because it's auto-generated. Which .gitattributes entry achieves this?",
      options: [
        "src/generated/parser.c diff=false",
        "src/generated/parser.c -diff",
        "src/generated/parser.c nodiff",
        "src/generated/parser.c diff=ignore"
      ],
      correctIndex: 1,
      explanation: "Setting the `diff` attribute to `-diff` (i.e., `!diff` or unset) tells git to treat the file as binary for diff purposes — it shows `Binary files a/... and b/... differ` instead of a textual diff. This is the correct syntax for disabling diff: a `-` prefix explicitly unsets the attribute, which makes git suppress text diff generation for that path."
    },
    {
      question: "You add `*.sh eol=lf` to .gitattributes. A developer on Windows checks out the repo. What happens to .sh files in their working tree?",
      options: [
        "Shell scripts are converted to CRLF like all other text files on Windows",
        "Shell scripts are checked out with LF line endings, regardless of the Windows default, ensuring they remain executable in WSL or Docker",
        "Git refuses to check out .sh files on Windows because eol=lf is a Linux-only attribute",
        "The eol attribute is applied at commit time only; checkout behavior is controlled by core.autocrlf"
      ],
      correctIndex: 1,
      explanation: "`eol=lf` forces LF line endings in the working tree for matching files, overriding `core.autocrlf` and `core.eol` settings. This is essential for shell scripts, which must have LF endings to be executable on Unix/Linux systems even when developed on Windows. The file is stored with LF in the repository and checked out with LF locally."
    }
  ],

  // ─── Sparse Checkout ───────────────────────────────────────────────────────
  "sparse-checkout": [
    {
      question: "You work in a monorepo with 50 team directories. You only need `packages/auth` and `packages/payments`. Which commands configure sparse checkout to show only those paths?",
      options: [
        "git clone --filter=packages/auth:packages/payments <url>",
        "git sparse-checkout init --cone && git sparse-checkout set packages/auth packages/payments",
        "git checkout --sparse packages/auth packages/payments",
        "echo 'packages/auth\npackages/payments' > .git/info/sparse-checkout && git config core.sparseCheckout true"
      ],
      correctIndex: 1,
      explanation: "`git sparse-checkout init --cone` enables cone mode (which uses prefix matching for entire directory trees, making operations fast) and `git sparse-checkout set` writes the patterns and updates the working tree to include only those directories. The older manual approach of editing `.git/info/sparse-checkout` works but is slower and more error-prone."
    },
    {
      question: "You run `git clone --depth 1 https://github.com/org/bigproject.git`. Which git objects are NOT downloaded?",
      options: [
        "Blobs — only tree and commit objects are transferred in a shallow clone",
        "The full ancestry of commits beyond the specified depth; only the most recent commit and its tree/blobs are fetched",
        "Pack files — shallow clones always use loose objects",
        "Remote tracking refs — shallow clones only track local branches"
      ],
      correctIndex: 1,
      explanation: "`--depth 1` creates a shallow clone: git fetches only the most recent commit(s), their trees, and all referenced blobs. Ancestor commits (and their unique objects) are not downloaded. A `.git/shallow` file records which commits are treated as roots. This can reduce clone size dramatically for repositories with long histories."
    },
    {
      question: "What is the difference between cone mode and non-cone mode in `git sparse-checkout`?",
      options: [
        "Cone mode uses gitignore-style patterns for fine-grained file exclusion; non-cone mode only supports directory prefixes",
        "Cone mode uses directory prefix matching (always includes entire directories) enabling filesystem-level optimizations; non-cone mode supports arbitrary gitignore patterns but is significantly slower on large repos",
        "Cone mode requires a partial clone; non-cone mode works with full clones only",
        "There is no performance difference; cone mode just provides a simpler command interface"
      ],
      correctIndex: 1,
      explanation: "Cone mode restricts patterns to directory prefixes, which allows git to use fast filesystem comparisons instead of full pattern matching against every file path. For large monorepos, this is orders of magnitude faster. Non-cone mode supports arbitrary gitignore-style patterns but pays a performance penalty because every file must be checked against every pattern."
    },
    {
      question: "You run `git sparse-checkout add packages/logging` to add a new directory to your sparse checkout. What happens to files outside your sparse pattern?",
      options: [
        "Files outside the sparse pattern are deleted from the working tree but remain in the git index and object store",
        "Files outside the sparse pattern appear as untracked",
        "Files outside the sparse pattern trigger a warning but are still present in the working tree",
        "Files outside the sparse pattern are moved to .git/sparse-excluded/ for later restoration"
      ],
      correctIndex: 0,
      explanation: "Sparse checkout controls which tracked files are materialized in the working tree. Files outside the sparse patterns are removed from the working directory but their index entries are preserved (they're marked with a skip-worktree flag). They remain safely in the repository — running `git sparse-checkout disable` or expanding the patterns restores them."
    },
    {
      question: "You combine `--depth 1` with `--filter=blob:none` in a clone. What does `--filter=blob:none` add on top of the shallow clone?",
      options: [
        "It prevents any blobs from being downloaded — creating a blobless partial clone where blobs are fetched lazily on checkout",
        "It removes all blob objects older than 1 day from the local object store",
        "It prevents binary blobs from being downloaded; text blobs are still fetched",
        "It is equivalent to --depth 1 and provides no additional benefit"
      ],
      correctIndex: 0,
      explanation: "A blobless partial clone (`--filter=blob:none`) downloads all commits and trees but skips blob objects. Blobs are fetched lazily only when you actually checkout files that need them. Combined with `--depth 1`, you get an even smaller initial clone. This is excellent for CI pipelines that only inspect history or run specific tests without needing all file contents."
    },
    {
      question: "You perform a shallow clone and later need to run `git bisect` across the full history. What do you need to do first?",
      options: [
        "Re-clone the repository without the --depth flag",
        "Run `git fetch --unshallow` to download the full history before bisecting",
        "Run `git bisect --deep` which automatically deepens the clone as needed",
        "Shallow clones support bisect — git automatically deepens as it traverses history"
      ],
      correctIndex: 1,
      explanation: "`git bisect` requires traversing commit history to find the bad commit, but a shallow clone has artificially truncated history. Modern git can automatically deepen a shallow clone during bisect if the remote is available (`--negotiate-only` protocol), but the safest approach is `git fetch --unshallow` first. Without full history, bisect would be limited to the cloned depth."
    },
    {
      question: "You run `git log --oneline` in a shallow clone and see only 1 commit. You run `git log --oneline origin/main` and see hundreds. Why the discrepancy?",
      options: [
        "The local clone is on a different branch than origin/main",
        "The local commit history is truncated at the shallow boundary; origin/main is a remote tracking ref that reflects the advertised refs without full object download",
        "git log caches results; running `git fetch` would update the local log",
        "The discrepancy indicates a corrupted shallow file"
      ],
      correctIndex: 1,
      explanation: "In a shallow clone, the local branch history is cut off at the shallow boundary. However, remote-tracking refs like `origin/main` are just SHA pointers — they don't require the full ancestry to be present locally. `git log origin/main` resolves the ref to a SHA and traverses history, but quickly hits the shallow boundary and appears to show all commits up to that point from the remote's perspective."
    },
    {
      question: "You want to progressively deepen a shallow clone by 10 more commits. Which command achieves this?",
      options: [
        "git fetch --depth=+10",
        "git fetch --deepen=10",
        "git shallow-extend 10",
        "git fetch --depth=10 --update-shallow"
      ],
      correctIndex: 1,
      explanation: "`git fetch --deepen=N` deepens the shallow history by N additional commits from the current shallow boundary. This is different from `--depth=N` which sets an absolute depth from the tip. `--deepen` is useful for incrementally extending history without fetching everything at once."
    },
    {
      question: "After enabling sparse checkout, you try to `git checkout` a branch that modifies files outside your sparse pattern. What does git do?",
      options: [
        "Git refuses the checkout because the branch touches files not in the sparse pattern",
        "Git checks out the branch but only materializes files that match the sparse pattern; other files remain as-if absent",
        "Git temporarily disables sparse checkout to perform the full branch switch, then re-enables it",
        "Git shows a warning and asks you to expand the sparse pattern before continuing"
      ],
      correctIndex: 1,
      explanation: "Sparse checkout and branch switching work together seamlessly. When you switch branches, git updates the working tree to reflect the new branch's content, but only for files within the sparse pattern. Files outside the pattern remain absent from the working tree (skip-worktree flagged in the index) even if the new branch has different versions of those files."
    },
    {
      question: "You clone with `--filter=tree:0` (treeless clone). What does this fetch, and what are its tradeoffs?",
      options: [
        "It fetches only the root commit with no tree or blob objects; all objects are fetched lazily",
        "It fetches all commits and their reachable blobs but skips all tree objects",
        "It fetches all commits but skips tree and blob objects; trees and blobs are fetched lazily on checkout, making initial clone extremely fast but requiring network access for most git operations",
        "It is equivalent to a shallow clone with depth 0, resulting in an empty repository"
      ],
      correctIndex: 2,
      explanation: "A treeless partial clone (`--filter=tree:0`) downloads only commit objects during the initial clone — no trees, no blobs. This makes clone nearly instantaneous for repos with huge histories. Trees and blobs are fetched on demand. The tradeoff is that most working-tree operations (checkout, diff, log --stat) require lazy-fetching objects, which requires network access."
    }
  ],

  // ─── Filter-Repo ───────────────────────────────────────────────────────────
  "filter-repo": [
    {
      question: "You accidentally committed a file containing AWS credentials 5 commits ago. The file `config/secrets.env` must be removed from the entire history. Which tool is recommended?",
      options: [
        "git filter-branch --tree-filter 'rm -f config/secrets.env' HEAD",
        "git filter-repo --path config/secrets.env --invert-paths",
        "git rebase -i HEAD~5 and manually drop the commit",
        "git commit --amend with the file removed"
      ],
      correctIndex: 1,
      explanation: "`git filter-repo --path <path> --invert-paths` rewrites the entire history, removing the specified file from every commit that contained it. `git filter-repo` is the current recommended tool — it is significantly faster than `git filter-branch`, safer, and provides better defaults. After rewriting, you must force-push and rotate the exposed credentials immediately."
    },
    {
      question: "After running `git filter-repo` to remove a sensitive file, all your collaborators' clones still have the old history. What must happen for the removal to be complete?",
      options: [
        "Nothing — filter-repo automatically updates all remote clones",
        "Collaborators only need to run `git fetch` to receive the rewritten history",
        "Force-push the rewritten history to the remote, then all collaborators must delete their local clones and re-clone (or reset to the new history); caches on GitHub/GitLab must also be cleared",
        "Run `git push --delete-objects` to purge the credentials from the remote's object store"
      ],
      correctIndex: 2,
      explanation: "Rewriting history creates new commit SHAs. The old commits (containing the secret) still exist in collaborators' clones and in remote repository caches. You must force-push the rewritten branches, request platform-level cache purges (GitHub has a specific process), rotate the exposed credentials immediately, and coordinate with collaborators to reset or re-clone — otherwise the old history is still accessible."
    },
    {
      question: "You want to split a large monorepo into a separate repository containing only `packages/auth/` and its history. Which `git filter-repo` command extracts just that subdirectory?",
      options: [
        "git filter-repo --subdirectory-filter packages/auth",
        "git filter-repo --path packages/auth --path-rename packages/auth:",
        "git filter-repo --extract packages/auth --to-root",
        "Both A and B work; they produce equivalent results"
      ],
      correctIndex: 3,
      explanation: "`--subdirectory-filter packages/auth` keeps only commits that touched that directory and re-roots it (so `packages/auth/file.ts` becomes `file.ts`). `--path packages/auth --path-rename packages/auth:` achieves the same result with explicit path filtering and renaming. Both produce a history containing only the auth package, suitable for pushing to a new standalone repository."
    },
    {
      question: "You use `git filter-repo --replace-text expressions.txt` where expressions.txt contains `literal:mysecretpassword==>REDACTED`. What does this do?",
      options: [
        "It renames every file containing 'mysecretpassword' to 'REDACTED'",
        "It rewrites all blob objects in history, replacing every occurrence of 'mysecretpassword' with 'REDACTED' in file contents",
        "It replaces commit messages containing 'mysecretpassword' but does not modify file content",
        "It creates a .gitignore rule to prevent files named 'mysecretpassword' from being committed"
      ],
      correctIndex: 1,
      explanation: "`--replace-text` reads a file of substitution expressions and rewrites the content of every blob in the repository's history, applying find-and-replace. This is useful for scrubbing secrets that appeared in file contents across many commits. The format supports `literal:`, `glob:`, and `regex:` prefixes. All affected commits are rewritten with new SHAs."
    },
    {
      question: "You run `git filter-repo --commit-callback 'if commit.author_email == b\"old@company.com\": commit.author_email = b\"new@company.com\"'`. What is this doing?",
      options: [
        "It configures a git hook that rewrites future commits with the old email",
        "It rewrites all existing commits in history, changing the author email for every commit that used the old address",
        "It creates an email alias in .git/mailmap for display purposes only",
        "It sends an email to old@company.com with a migration notice"
      ],
      correctIndex: 1,
      explanation: "`--commit-callback` accepts a Python snippet that is called for every commit object during the history rewrite. You can modify any commit field — author, committer, message, etc. — in place. This is the most flexible way to bulk-edit commit metadata. Note: bytes (`b\"...\"`) are used because commit fields are stored as raw bytes."
    },
    {
      question: "After running `git filter-repo`, you try to push to the remote and get rejected. You force-push with `git push --force-with-lease`. Why is `--force-with-lease` safer than `--force`?",
      options: [
        "`--force-with-lease` compresses the pushed objects more efficiently, reducing bandwidth",
        "`--force-with-lease` only overwrites the remote ref if it matches the remote-tracking ref you last fetched, preventing you from overwriting commits pushed by others since your last fetch",
        "`--force-with-lease` creates a backup of the remote's current state before overwriting",
        "`--force-with-lease` is identical to `--force`; the 'lease' is marketing terminology"
      ],
      correctIndex: 1,
      explanation: "`--force` unconditionally overwrites the remote ref, potentially discarding commits pushed by teammates after your last fetch. `--force-with-lease` checks that the remote ref still matches your remote-tracking ref (`origin/main`); if someone else pushed in the meantime, the push is rejected. It's a safety check against accidentally discarding others' work."
    },
    {
      question: "You want to graft two previously unrelated repositories together — importing all of repo B's history into repo A as a new subdirectory `vendor/b`. Which `git filter-repo` workflow achieves this?",
      options: [
        "git subtree add --prefix vendor/b <repo-B-url> main",
        "In repo B: run `git filter-repo --to-subdirectory-filter vendor/b`, then in repo A: add repo B as a remote, fetch, and merge with `--allow-unrelated-histories`",
        "git filter-repo --import vendor/b <repo-B-url>",
        "git submodule add <repo-B-url> vendor/b then filter-repo to flatten the submodule"
      ],
      correctIndex: 1,
      explanation: "The correct workflow: in a clone of repo B, run `git filter-repo --to-subdirectory-filter vendor/b` to move all files under that prefix. Then in repo A, add the modified repo B as a remote, fetch its branches, and `git merge --allow-unrelated-histories` the desired branch. The result is a unified history where B's commits show changes under vendor/b."
    },
    {
      question: "You discover that `git filter-repo` added a `.git/filter-repo/` directory to your repository. What is stored there and is it safe to delete?",
      options: [
        "It contains the rewritten pack files; deleting it would corrupt the repository",
        "It contains a backup of the original refs (as `original/refs/`) and a commit map; it is safe to delete after verifying the rewrite is correct",
        "It contains the filter expressions used; required for re-running the filter",
        "It is a new remote configured to point to a filter-repo backup service"
      ],
      correctIndex: 1,
      explanation: "After a rewrite, `git filter-repo` saves the original ref positions in `.git/filter-repo/commit-map` and optionally under `refs/original/`. This lets you verify or reverse the rewrite. Once you've confirmed the result is correct and force-pushed, it's safe to delete `.git/filter-repo/` and remove the `refs/original/` refs with `git for-each-ref refs/original | ... git update-ref -d`."
    },
    {
      question: "You want to run `git filter-repo` but your team's repository has many open pull requests. Why is history rewriting particularly disruptive in this scenario?",
      options: [
        "filter-repo cannot operate on repositories with open pull requests",
        "Every commit SHA in the rewritten history changes; open PRs reference old SHAs that no longer exist in the main branch, causing PRs to become invalid or unable to merge",
        "The pull request CI pipelines will re-run against the new history automatically",
        "History rewriting only affects the main branch; PRs on feature branches are unaffected"
      ],
      correctIndex: 1,
      explanation: "History rewriting changes every SHA in the affected history. Open pull requests reference specific commit SHAs — their base commits, merge targets, and individual commits. After a rewrite, those SHAs no longer exist in the main branch's ancestry, which breaks PR comparisons, review threads (which are anchored to specific SHAs), and merge operations. Coordinate rewrites with your team and close/rebase all open PRs."
    },
    {
      question: "You run `git filter-repo --analyze` before rewriting. What does this produce?",
      options: [
        "A dry run of the filter-repo command showing what would be changed",
        "A set of reports in .git/filter-repo/analysis/ showing largest objects, file rename history, and commit count by author — helping you plan what to rewrite",
        "A syntax check of your filter expressions without executing them",
        "A comparison between your local history and the remote to identify divergences"
      ],
      correctIndex: 1,
      explanation: "`git filter-repo --analyze` performs a read-only analysis of the repository and writes HTML and text reports to `.git/filter-repo/analysis/`. These reports show the largest blobs by size, file extension statistics, paths that have been renamed over time, and commit authorship distribution. This is invaluable for identifying what's bloating your repository before deciding what to remove or rewrite."
    }
  ]
};
