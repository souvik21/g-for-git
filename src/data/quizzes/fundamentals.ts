import type { QuizQuestion } from "@/types";

export const fundamentalsQuizzes: Record<string, QuizQuestion[]> = {
  "three-areas": [
    {
      question:
        "You edited `app.js` and ran `git status`. It shows `app.js` under 'Changes not staged for commit'. Which area does the file currently live in?",
      options: [
        "The repository (HEAD)",
        "The index (staging area)",
        "The working tree",
        "The stash",
      ],
      correctIndex: 2,
      explanation:
        "Files shown under 'Changes not staged for commit' exist in the working tree but their changes have not been copied to the index yet. Git has detected a difference between the working tree version and the index version. You must run `git add` to move those changes into the staging area.",
    },
    {
      question:
        "You ran `git add README.md` and now `git status` shows it under 'Changes to be committed'. Where does the file's snapshot currently live?",
      options: [
        "Only in the working tree",
        "In the index (staging area)",
        "Already committed to the repository",
        "In the object store but not referenced",
      ],
      correctIndex: 1,
      explanation:
        "After `git add`, the snapshot of the file is written to Git's object store and a reference to it is placed in the index (staging area). The working tree copy is unchanged, but the index now holds the version that will be included in the next commit.",
    },
    {
      question:
        "You committed your changes. A colleague asks where the permanent snapshot now lives. What is the correct answer?",
      options: [
        "In the working tree directory",
        "In the index only",
        "In the repository, referenced by the new commit object",
        "In a temporary cache that expires after 30 days",
      ],
      correctIndex: 2,
      explanation:
        "Running `git commit` takes everything in the index and creates a commit object in the repository's object store. The commit object references tree objects that point to blob objects for each file. The working tree and index remain unchanged after the commit.",
    },
    {
      question:
        "You made three edits to `config.yaml`. You want to commit only the first two edits and leave the third in your working tree. Which sequence achieves this?",
      options: [
        "git commit config.yaml, then undo the third edit manually",
        "git add -p config.yaml to stage selected hunks, then git commit",
        "git stash config.yaml, then git commit",
        "git diff config.yaml > patch.diff, then git apply patch.diff",
      ],
      correctIndex: 1,
      explanation:
        "The `-p` flag on `git add` launches an interactive hunk selector. You can stage individual hunks while leaving others in the working tree. This is the canonical way to create a focused commit when a file has multiple unrelated changes.",
    },
    {
      question:
        "After committing, you run `git diff`. The output is empty, but `git diff HEAD` shows changes. What does this tell you?",
      options: [
        "Your working tree is identical to the last commit",
        "There are staged changes that differ from HEAD but no unstaged changes",
        "The repository is corrupted",
        "Git diff is broken after a fresh commit",
      ],
      correctIndex: 1,
      explanation:
        "`git diff` (with no arguments) compares the working tree to the index. If that output is empty, the working tree matches the index exactly. `git diff HEAD` compares the working tree to HEAD, so if it shows changes those changes must be sitting in the index — staged but not yet re-committed.",
    },
    {
      question:
        "You accidentally ran `git add secret.env`. The file is now staged but you have NOT committed yet. How do you move it back to only the working tree?",
      options: [
        "git rm secret.env",
        "git checkout secret.env",
        "git restore --staged secret.env",
        "git reset HEAD~1",
      ],
      correctIndex: 2,
      explanation:
        "`git restore --staged <file>` removes the file from the index without touching the working tree copy. `git rm` would also delete the working tree copy. `git checkout secret.env` would overwrite your working tree with the version from HEAD, which could lose work.",
    },
    {
      question:
        "A junior developer asks: 'What is HEAD in Git?' Which answer is most accurate?",
      options: [
        "The first commit ever made in the repository",
        "A pointer that identifies the current commit your working tree is based on",
        "The remote's default branch",
        "A backup of the staging area",
      ],
      correctIndex: 1,
      explanation:
        "HEAD is a symbolic reference that points to the currently checked-out commit, usually via a branch reference (e.g., HEAD → main → abc1234). When you make a new commit, the branch HEAD points to advances to that new commit. In detached HEAD state, HEAD points directly to a commit hash.",
    },
    {
      question:
        "You edited `server.go`, staged it with `git add`, then edited it again before committing. Which version will `git commit` include?",
      options: [
        "The latest working tree version, because git always takes the most recent",
        "The version that was staged at the time of `git add`, not the latest edit",
        "Both versions will be merged into the commit",
        "Git will refuse to commit because the file has unstaged changes",
      ],
      correctIndex: 1,
      explanation:
        "The index stores a snapshot of the file at the moment `git add` was run. Any edits made after that `git add` are only in the working tree. `git commit` uses the index snapshot, so the second edit will NOT be included unless you run `git add` again.",
    },
    {
      question:
        "You want to see exactly which changes exist in each of the three areas for a file called `utils.ts`. Which two commands together give you the full picture?",
      options: [
        "`git log utils.ts` and `git blame utils.ts`",
        "`git diff utils.ts` (working tree vs index) and `git diff --staged utils.ts` (index vs HEAD)",
        "`git show utils.ts` and `git status utils.ts`",
        "`git diff HEAD utils.ts` only — it covers everything",
      ],
      correctIndex: 1,
      explanation:
        "`git diff utils.ts` shows what has changed in the working tree since the last `git add` (working tree vs index). `git diff --staged utils.ts` shows what is staged to be committed (index vs HEAD). Together they reveal the full delta across all three areas for that file.",
    },
    {
      question:
        "Your team lead says: 'The three areas let you craft commits with surgical precision.' A new hire asks what concrete problem this solves. What is the best answer?",
      options: [
        "It allows Git to work without a network connection",
        "It lets you group related changes into focused commits even when your working tree has many unrelated edits",
        "It prevents merge conflicts from ever occurring",
        "It compresses file storage by deduplicating blobs",
      ],
      correctIndex: 1,
      explanation:
        "The working tree / index / repository model means you can make many exploratory edits and then deliberately choose exactly which changes go into each commit. This produces a clean, reviewable history even when your development process is messy — a key advantage over single-step commit systems.",
    },
  ],

  "git-init": [
    {
      question:
        "You just created a new project folder called `my-app` and want to start tracking it with Git. What is the correct first command?",
      options: [
        "git create my-app",
        "git start",
        "git init",
        "git new my-app",
      ],
      correctIndex: 2,
      explanation:
        "`git init` initializes a new Git repository by creating a `.git` directory inside the current folder. This directory contains all the data structures Git needs: the object store, references, config, and HEAD. No other setup command is needed to begin tracking files.",
    },
    {
      question:
        "After running `git init` you list hidden files and see a `.git` directory. A colleague accidentally deletes it. What happens to your project?",
      options: [
        "Nothing — the files are still on disk and Git can recover from them",
        "All your source files are deleted along with `.git`",
        "You lose the entire Git history and all version-control information",
        "Git automatically backs up to a remote before allowing deletion",
      ],
      correctIndex: 2,
      explanation:
        "The `.git` directory IS the repository. It stores every commit, every blob, every reference, and all configuration. If it is deleted, Git has no way to recover history because the actual source files contain no version metadata. The working tree files survive but all history is gone.",
    },
    {
      question:
        "You open `.git/HEAD` and see the text `ref: refs/heads/main`. What does this tell you?",
      options: [
        "The repository is checked out on a branch called `main`",
        "The repository is in detached HEAD state at a commit named `main`",
        "There is a remote branch called `main`",
        "The `.git/HEAD` file is corrupted",
      ],
      correctIndex: 0,
      explanation:
        "When HEAD contains `ref: refs/heads/<name>` it is a symbolic reference pointing to a local branch. The branch itself (stored in `.git/refs/heads/main`) will contain the SHA-1 of the current commit on that branch. Detached HEAD would show a raw commit hash instead.",
    },
    {
      question:
        "You want to initialize a repository on a server that will only receive pushes and never have a working tree. Which command is most appropriate?",
      options: [
        "git init",
        "git init --bare",
        "git init --no-worktree",
        "git clone --mirror",
      ],
      correctIndex: 1,
      explanation:
        "`git init --bare` creates a repository without a working tree — the contents of `.git` are placed directly in the target directory. Bare repositories are used as central remotes (e.g., on GitHub-like servers) because they accept pushes without the complications of a checked-out working tree.",
    },
    {
      question:
        "After `git init`, you check `.git/objects/`. It is mostly empty except for an `info/` and `pack/` subdirectory. Is this normal?",
      options: [
        "No — Git should have pre-populated objects from your working tree files",
        "Yes — no objects exist yet because you have not made any commits or added any files",
        "No — Git should have at least created a root commit object",
        "Yes — objects are only stored remotely until you run `git fetch`",
      ],
      correctIndex: 1,
      explanation:
        "Immediately after `git init`, the object store is empty because no files have been staged or committed. Git creates objects lazily: blob objects appear when you `git add`, and tree/commit objects appear when you `git commit`. The `info/` and `pack/` directories are structural placeholders.",
    },
    {
      question:
        "You find a `.git/config` file in your repository. What is the primary purpose of this file?",
      options: [
        "It stores the list of all commits in chronological order",
        "It contains repository-level configuration like remotes, branch tracking, and local user settings",
        "It is a lock file that prevents concurrent git operations",
        "It maps file paths to their blob SHAs for fast lookup",
      ],
      correctIndex: 1,
      explanation:
        "`.git/config` is the per-repository configuration file. It stores settings such as remote URLs (`[remote \"origin\"]`), branch tracking relationships (`[branch \"main\"]`), and any local overrides to global Git settings. It is read every time a Git command runs in that repository.",
    },
    {
      question:
        "You run `git init` inside a directory that is already inside another Git repository. What will happen?",
      options: [
        "Git will refuse with a fatal error",
        "A new nested `.git` directory is created, forming a separate inner repository",
        "The outer repository absorbs the inner directory automatically",
        "Git will create a submodule entry automatically",
      ],
      correctIndex: 1,
      explanation:
        "Git allows nested repositories but does NOT create a submodule automatically. The inner `.git` directory makes that subdirectory its own independent repo. However, the outer Git repository will treat the inner repo as an 'untracked' path and will not track its contents unless you explicitly set it up as a submodule.",
    },
    {
      question:
        "A developer asks where Git stores all committed file content (blobs, trees, commits). Which directory inside `.git` holds these objects?",
      options: [
        ".git/refs/",
        ".git/logs/",
        ".git/objects/",
        ".git/hooks/",
      ],
      correctIndex: 2,
      explanation:
        "`.git/objects/` is the content-addressable object store. Every blob (file content), tree (directory listing), commit, and tag object is stored here, named by the SHA-1 hash of its content. The first two hex characters form a subdirectory name, and the remaining 38 form the filename.",
    },
    {
      question:
        "You want to apply a Git hook that prevents commits with the word TODO in the diff. Where do you place the hook script?",
      options: [
        ".git/config",
        ".gitignore",
        ".git/hooks/pre-commit",
        ".git/refs/hooks/pre-commit",
      ],
      correctIndex: 2,
      explanation:
        "Git automatically executes scripts placed in `.git/hooks/` at corresponding lifecycle events. The `pre-commit` hook runs before the commit message is requested, making it ideal for checks like linting or forbidden-word scanning. The script must be executable (`chmod +x`).",
    },
    {
      question:
        "You run `git init my-project`. What exactly does this command do differently from `cd my-project && git init`?",
      options: [
        "Nothing — they are identical in effect",
        "`git init my-project` creates the `my-project` directory if it doesn't exist, then initializes a repo inside it",
        "`git init my-project` initializes a bare repository named my-project",
        "`git init my-project` clones a remote repository named my-project",
      ],
      correctIndex: 1,
      explanation:
        "Passing a directory name to `git init` is a convenience: Git will create that directory if it does not already exist, then initialize a repository inside it. The result is functionally identical to creating the directory first and then running `git init` inside it.",
    },
  ],

  "staging-files": [
    {
      question:
        "You have modified five files but you only want to commit changes to `auth.ts` and `middleware.ts`. Which command stages exactly those two files?",
      options: [
        "git add .",
        "git add auth.ts middleware.ts",
        "git stage --select",
        "git commit auth.ts middleware.ts",
      ],
      correctIndex: 1,
      explanation:
        "You can pass multiple file paths to `git add` to stage only those specific files. `git add .` would stage every changed file in the current directory tree, which is too broad. Passing file names directly gives you precise control over what enters the next commit.",
    },
    {
      question:
        "You edited `payments.ts` and it now contains an unrelated refactor alongside a bug fix. You want two separate commits. What should you do?",
      options: [
        "Run `git add payments.ts` and then split the commit afterward with `git rebase -i`",
        "Run `git add -p payments.ts` to interactively stage individual hunks",
        "Copy the file, revert one change, commit, then restore the copy",
        "You must commit both changes together since they are in the same file",
      ],
      correctIndex: 1,
      explanation:
        "`git add -p` (patch mode) presents each hunk of the diff one at a time and lets you choose `y` (stage), `n` (skip), or `s` (split into smaller hunks). This allows you to stage only the bug-fix hunks for the first commit and the refactor hunks for the second, without touching the file on disk.",
    },
    {
      question:
        "You ran `git add -p` and Git shows you a hunk you want to split into two smaller pieces. Which key do you press at the prompt?",
      options: [
        "y — to stage the whole hunk",
        "n — to skip the hunk",
        "s — to split the hunk into smaller hunks",
        "e — to edit the hunk manually",
      ],
      correctIndex: 2,
      explanation:
        "Pressing `s` in `git add -p` asks Git to split the current hunk into smaller hunks based on surrounding context lines. If `s` is not available (the hunk cannot be split automatically), you can press `e` to manually edit the diff, which gives you full control over exactly which lines to stage.",
    },
    {
      question:
        "You want to stage all new, modified, and deleted files — including files in subdirectories — from the root of the repository. Which command does this?",
      options: [
        "git add *",
        "git add --all (or git add -A)",
        "git add .",
        "git stage --recursive",
      ],
      correctIndex: 1,
      explanation:
        "`git add -A` (or `--all`) stages all changes (new, modified, deleted) throughout the entire working tree regardless of your current directory. `git add .` stages everything in the current directory and below but may miss deletions in older Git versions; `-A` is more reliable and explicit.",
    },
    {
      question:
        "After staging `index.html`, you realize you made a typo in it. You fix the typo and want the corrected version staged. What must you do?",
      options: [
        "Nothing — Git automatically re-stages modified files",
        "Run `git add index.html` again to update the staged snapshot",
        "Run `git commit --amend` to include the fix",
        "Run `git update-index index.html`",
      ],
      correctIndex: 1,
      explanation:
        "The index stores a snapshot taken at the moment `git add` was run. Editing the file afterward creates a discrepancy between the working tree and the index. You must run `git add index.html` again to update the staged snapshot to the corrected version before committing.",
    },
    {
      question:
        "You staged changes to `config.json`. Now you want to unstage them (keep the working tree changes but remove from the index). Which command achieves this in modern Git?",
      options: [
        "git rm --cached config.json",
        "git restore --staged config.json",
        "git reset config.json",
        "Both B and C are correct",
      ],
      correctIndex: 3,
      explanation:
        "Both `git restore --staged config.json` (introduced in Git 2.23) and `git reset config.json` (older syntax) will unstage the file without touching the working tree. `git rm --cached` would also unstage it but additionally marks the file for deletion from tracking, which is not what you want here.",
    },
    {
      question:
        "You have an untracked file `debug.log` that you never want to accidentally stage or commit. What is the proper way to handle this?",
      options: [
        "Run `git add --ignore debug.log` before every commit",
        "Add a pattern like `debug.log` or `*.log` to `.gitignore`",
        "Run `git rm debug.log` to tell Git to ignore it",
        "Rename it to `.debug.log` so Git skips hidden files",
      ],
      correctIndex: 1,
      explanation:
        "`.gitignore` contains patterns of paths that Git should treat as untracked and not suggest staging. Once `debug.log` matches a `.gitignore` pattern, `git status` will not show it and `git add .` will skip it. Git does not skip hidden files by default, so renaming alone does not help.",
    },
    {
      question:
        "You run `git add .` from a subdirectory called `src/`. A changed file at the project root called `Makefile` exists. Will it be staged?",
      options: [
        "Yes — `git add .` always stages the entire repository",
        "No — `git add .` only stages files in the current directory and its subdirectories",
        "Yes — but only if Makefile is tracked",
        "No — `git add .` is deprecated; use `git add -A`",
      ],
      correctIndex: 1,
      explanation:
        "`git add .` uses the current working directory as the root, so only files under `src/` would be staged. To stage `Makefile` at the project root, you would need to either `cd` to the root first or use `git add -A` (which operates on the entire work tree regardless of where you run it).",
    },
    {
      question:
        "You used `git add -p` and accidentally staged a hunk you did not intend to. You have not committed yet. How do you remove just that hunk from the index?",
      options: [
        "git restore --staged -p <file> and select the hunk to unstage",
        "git reset --hard HEAD",
        "git diff --staged | git apply --reverse",
        "git stash pop",
      ],
      correctIndex: 0,
      explanation:
        "`git restore --staged -p <file>` runs the same interactive hunk selector but in reverse — it lets you selectively remove hunks from the staging area back to unstaged. `git reset --hard HEAD` would discard your working tree changes entirely, which is too destructive.",
    },
    {
      question:
        "Your project has a file that was previously committed but you now want Git to stop tracking it (and also add it to `.gitignore`). What is the correct sequence?",
      options: [
        "Add to `.gitignore`, then run `git add .gitignore`",
        "Delete the file, commit the deletion, then recreate the file",
        "Run `git rm --cached <file>`, add to `.gitignore`, then commit",
        "Run `git ignore <file>` to untrack it",
      ],
      correctIndex: 2,
      explanation:
        "`git rm --cached <file>` removes the file from the index (stops tracking) without deleting it from the working tree. After adding it to `.gitignore` and committing, Git will no longer track the file. If you only add to `.gitignore` without `git rm --cached`, the already-tracked file continues to appear in diffs.",
    },
  ],

  "making-commits": [
    {
      question:
        "You staged your changes and now want to commit with a message. Which command opens your default editor for a multi-line message?",
      options: [
        "git commit -m 'message'",
        "git commit",
        "git save 'message'",
        "git commit --message",
      ],
      correctIndex: 1,
      explanation:
        "`git commit` (with no `-m` flag) opens the editor set in `$GIT_EDITOR`, `core.editor` config, or the `EDITOR` environment variable. This lets you write a full commit message with a subject line, blank line, and detailed body — which is the recommended format for meaningful commit history.",
    },
    {
      question:
        "A commit object in Git stores which of the following pieces of information?",
      options: [
        "A full copy of every file changed in that commit",
        "A pointer to the root tree, parent commit SHA(s), author, committer, timestamp, and message",
        "A binary diff of changes since the previous commit",
        "The branch name the commit was made on",
      ],
      correctIndex: 1,
      explanation:
        "A Git commit object contains: a pointer to the root tree object (which represents the full snapshot), one or more parent commit SHAs, author name/email/timestamp, committer name/email/timestamp, and the commit message. It does NOT store diffs or branch names — those are derived or stored separately.",
    },
    {
      question:
        "You committed but forgot to include one small change. You have NOT pushed yet. What is the cleanest way to add the forgotten change to the previous commit?",
      options: [
        "Make a new commit with message 'forgot to add this'",
        "Stage the forgotten change, then run `git commit --amend`",
        "Run `git reset HEAD~1`, re-stage everything, and recommit",
        "Run `git cherry-pick` on yourself",
      ],
      correctIndex: 1,
      explanation:
        "`git commit --amend` replaces the most recent commit with a new commit that includes both the previously committed content and anything currently staged. It rewrites history (the SHA changes), so it should only be used before pushing. For already-pushed commits, prefer a new fixup commit.",
    },
    {
      question:
        "The author and committer fields in a commit can be different. In which common scenario would they differ?",
      options: [
        "When you use `git commit -m` instead of `git commit`",
        "When someone applies a patch authored by another person — the author wrote the code, the committer applied it",
        "When committing on a branch other than main",
        "They always match; Git does not allow them to differ",
      ],
      correctIndex: 1,
      explanation:
        "Git distinguishes author (who wrote the change) from committer (who applied the commit to the repository). This is common in patch-based workflows (e.g., `git am`, `git cherry-pick`), where a maintainer applies patches written by contributors. The author credit is preserved while the committer identity reflects who integrated the change.",
    },
    {
      question:
        "You want to commit all tracked, modified files without running `git add` first. Which command does this?",
      options: [
        "git commit --all (or git commit -a)",
        "git commit --force",
        "git commit -u",
        "git commit --tracked",
      ],
      correctIndex: 0,
      explanation:
        "`git commit -a` automatically stages all modifications and deletions to already-tracked files before committing. It does NOT stage new untracked files. It is a convenience shortcut but bypasses the index review step, so you lose the ability to craft partial commits from a dirty working tree.",
    },
    {
      question:
        "You want to create a commit with no file changes — just to record a timestamp milestone in the history. Which command allows this?",
      options: [
        "git commit -m 'milestone' — this always works",
        "git commit --allow-empty -m 'milestone'",
        "git tag milestone — use a tag instead",
        "git commit --empty-message",
      ],
      correctIndex: 1,
      explanation:
        "`git commit --allow-empty` creates a commit even when the index matches HEAD (nothing staged). This is useful for marking release milestones, triggering CI pipelines, or creating an initial empty commit on a new branch. Without this flag, Git will refuse to commit when there is nothing staged.",
    },
    {
      question:
        "You run `git log` and see a commit with a SHA starting with `a3f8c2`. A colleague says 'the SHA is content-addressed'. What does that mean in practice?",
      options: [
        "The SHA is generated from the current timestamp so it is always unique",
        "The SHA is a hash of the commit's content, so any change to the content produces a different SHA",
        "The SHA is assigned sequentially and stored in a counter file",
        "The SHA is generated from the author's email address",
      ],
      correctIndex: 1,
      explanation:
        "Git uses SHA-1 (transitioning to SHA-256) to hash the complete content of each object — for a commit, this includes the tree hash, parent SHAs, author, committer, timestamp, and message. If any of these change, the SHA changes. This is why amending a commit produces a new SHA and changes all descendant commits.",
    },
    {
      question:
        "Your team's convention is: subject line ≤ 72 chars, blank line, then body. You write a commit in the terminal and realize your subject is 90 characters. What is the practical consequence?",
      options: [
        "Git will reject the commit until you shorten the subject",
        "Many tools (GitHub PR view, `git log --oneline`) will truncate or wrap the subject awkwardly",
        "The SHA will be longer to accommodate the extra characters",
        "The commit will be stored as two separate commit objects",
      ],
      correctIndex: 1,
      explanation:
        "Git itself does not enforce subject line length, but many tools use 72 characters as a display boundary. `git log --oneline` truncates long subjects in terminal output, GitHub PR views wrap them in ways that obscure meaning, and email-based patch workflows may mangle formatting. The convention exists for tooling compatibility.",
    },
    {
      question:
        "You want to see the complete metadata of a specific commit object — tree hash, parent, author, committer, and message — without the diff. Which command does this?",
      options: [
        "git log -1 <hash>",
        "git show --stat <hash>",
        "git cat-file -p <hash>",
        "git diff-tree <hash>",
      ],
      correctIndex: 2,
      explanation:
        "`git cat-file -p <hash>` pretty-prints the raw content of any Git object. For a commit, this shows exactly what is stored: `tree`, `parent`, `author`, `committer`, and the raw message. It is the lowest-level way to inspect Git's internal data structures and is invaluable for understanding how Git works.",
    },
    {
      question:
        "You committed sensitive credentials by mistake. You immediately realize the error before pushing. What is the safest and most thorough remediation?",
      options: [
        "Delete the credentials from the file and make a new commit",
        "Run `git commit --amend` to replace the commit, then rotate the credentials",
        "Run `git reset --hard HEAD~1`, fix the file, recommit, AND rotate the credentials",
        "Run `git commit --amend` to replace the commit — no need to rotate",
      ],
      correctIndex: 2,
      explanation:
        "Even if you amend or reset the commit locally, the credentials existed in your git history and in the file. You should rewrite history to remove them AND treat the credentials as compromised (rotate/revoke them). `git reset --hard HEAD~1` removes the bad commit entirely from local history; then recommit without the credentials. If you only edit the file without rewriting history, the credentials remain accessible in the old commit.",
    },
  ],

  "git-diff": [
    {
      question:
        "You edited `routes.ts` but have not staged anything. You run `git diff`. What does the output represent?",
      options: [
        "The difference between the last commit and the current working tree",
        "The difference between the working tree and the index (staging area)",
        "The difference between two branches",
        "The difference between the index and HEAD",
      ],
      correctIndex: 1,
      explanation:
        "`git diff` with no arguments compares the working tree to the index (staging area). If nothing is staged, the index matches HEAD, so it effectively shows changes since the last commit — but the technical comparison is always working tree vs index. Use `--staged` to compare the index vs HEAD.",
    },
    {
      question:
        "You staged `api.ts` with `git add` and now want to review what you are about to commit before running `git commit`. Which command shows the staged diff?",
      options: [
        "git diff api.ts",
        "git diff --staged api.ts",
        "git diff HEAD~1 api.ts",
        "git show --staged api.ts",
      ],
      correctIndex: 1,
      explanation:
        "`git diff --staged` (or the older alias `--cached`) compares the index to HEAD — exactly what will go into the next commit. Running `git diff api.ts` without `--staged` would show the difference between the working tree and the index, which would be empty if you have not edited the file since staging.",
    },
    {
      question:
        "You want to see all uncommitted changes — both staged and unstaged — compared to the last commit. Which command gives you this complete picture?",
      options: [
        "git diff",
        "git diff --staged",
        "git diff HEAD",
        "git diff --all",
      ],
      correctIndex: 2,
      explanation:
        "`git diff HEAD` compares the working tree directly to the HEAD commit, bypassing the index entirely. This shows all changes — whether or not they are staged — relative to the last commit. It is the most useful command when you want a full summary before committing.",
    },
    {
      question:
        "A code reviewer asks you to run a command that shows only the names of files that differ between your branch and `main`, without showing the actual diff content. What do you run?",
      options: [
        "git diff main --name-only",
        "git diff main --stat",
        "git log main..HEAD --name-only",
        "git status --branch",
      ],
      correctIndex: 0,
      explanation:
        "`git diff main --name-only` lists only the filenames that differ between the current branch and main, with no diff content. `--stat` shows filenames plus insertion/deletion counts. Both are useful for quickly surveying scope of change without reading full diffs.",
    },
    {
      question:
        "You run `git diff` and see lines starting with `-` in red and `+` in green. What do these symbols mean?",
      options: [
        "`-` means the line is in the working tree; `+` means it is in the index",
        "`-` marks lines removed from the old version; `+` marks lines added in the new version",
        "`-` means the file was deleted; `+` means a new file was created",
        "`-` and `+` indicate line numbers in the old and new files",
      ],
      correctIndex: 1,
      explanation:
        "In unified diff format, lines beginning with `-` existed in the 'before' (old) version and were removed or replaced, while lines beginning with `+` exist in the 'after' (new) version. Lines with no prefix are context lines present in both versions. The colors are added by terminal output; the symbols are the canonical markers.",
    },
    {
      question:
        "You want to compare the content of `schema.sql` as it was two commits ago versus its current state in HEAD. Which command is correct?",
      options: [
        "git diff HEAD HEAD~2 -- schema.sql",
        "git diff HEAD~2 HEAD -- schema.sql",
        "git log -2 schema.sql",
        "git show HEAD~2:schema.sql",
      ],
      correctIndex: 1,
      explanation:
        "`git diff HEAD~2 HEAD -- schema.sql` shows changes to that file from two commits ago to the current HEAD. The order matters: the first ref is the 'old' version, the second is the 'new' version. Using `--` before the file path prevents ambiguity between branch names and file paths.",
    },
    {
      question:
        "You made changes, staged them, then made more changes in the working tree. You run `git diff HEAD`. Which changes does it show?",
      options: [
        "Only the staged changes",
        "Only the unstaged changes",
        "Both staged and unstaged changes combined, relative to HEAD",
        "Neither — you need `git diff --all` to include staged changes",
      ],
      correctIndex: 2,
      explanation:
        "`git diff HEAD` compares the current working tree directly to HEAD, skipping the index. This means it shows the net total of all changes (staged + unstaged) relative to the last commit. It is the cleanest way to see 'what is different from the last commit' regardless of staging state.",
    },
    {
      question:
        "You want to generate a patch file from your staged changes to email to a colleague who will apply it manually. Which command produces this patch?",
      options: [
        "git diff --staged > my.patch",
        "git format-patch HEAD",
        "git bundle create my.patch HEAD",
        "git export --staged my.patch",
      ],
      correctIndex: 0,
      explanation:
        "Redirecting `git diff --staged` to a file produces a standard unified diff patch. Your colleague can apply it with `git apply my.patch`. `git format-patch` generates patch files from commits (not staged changes) and includes extra email headers. For staged-but-uncommitted changes, the redirection approach is correct.",
    },
    {
      question:
        "You run `git diff branch-a branch-b` and the output shows many changes. You then run `git diff branch-b branch-a`. What changes?",
      options: [
        "Nothing — git diff is commutative",
        "The additions and deletions are swapped: what was `+` becomes `-` and vice versa",
        "The output is empty because the branches are compared from their merge base",
        "Git throws an error when comparing two branch names",
      ],
      correctIndex: 1,
      explanation:
        "`git diff A B` computes 'what changed going from A to B'. Swapping to `git diff B A` reverses the direction: additions become deletions and vice versa. The set of changed files is the same but every hunk is inverted. Order matters when you want to understand the directionality of changes.",
    },
    {
      question:
        "You want to ignore whitespace-only changes in the diff output because the file was reformatted but has no logic changes. Which flag achieves this?",
      options: [
        "git diff --no-whitespace",
        "git diff -w (or --ignore-all-space)",
        "git diff --word-diff",
        "git diff --ignore-formatting",
      ],
      correctIndex: 1,
      explanation:
        "`git diff -w` (long form: `--ignore-all-space`) suppresses whitespace-only differences, making it much easier to find meaningful logic changes in reformatted files. `--ignore-space-change` (`-b`) is a lighter version that ignores changes in amount of whitespace but not its presence/absence. `--word-diff` changes the display format but does not filter whitespace.",
    },
  ],

  "git-log": [
    {
      question:
        "Your repository has hundreds of commits. You want a compact, one-line-per-commit view of the recent history. Which command is most appropriate?",
      options: [
        "git log --verbose",
        "git log --oneline",
        "git log --short",
        "git log -p",
      ],
      correctIndex: 1,
      explanation:
        "`git log --oneline` displays each commit as a single line: abbreviated SHA followed by the commit subject. It is the fastest way to scan recent history and is often combined with `--graph` to see branch structure. `git log -p` does the opposite — it adds the full diff for every commit.",
    },
    {
      question:
        "You want to see which branches diverge and merge in the commit history, displayed as an ASCII art graph in the terminal. Which command gives you this?",
      options: [
        "git log --tree",
        "git log --branches",
        "git log --graph --oneline --all",
        "git log --dag --decorate",
      ],
      correctIndex: 2,
      explanation:
        "`git log --graph` draws an ASCII representation of the commit DAG. Adding `--oneline` keeps it compact, and `--all` includes commits reachable from all refs (all branches and tags), not just the current branch. Together these three flags give the most useful textual visualization of branch topology.",
    },
    {
      question:
        "You want to find all commits made by `alice@example.com` in the last 3 months. Which command filters correctly?",
      options: [
        "git log --grep='alice@example.com' --since='3 months ago'",
        "git log --author='alice@example.com' --since='3 months ago'",
        "git log --committer='alice@example.com' --after='3 months ago'",
        "Both B and C could be correct depending on the workflow",
      ],
      correctIndex: 3,
      explanation:
        "`--author` filters by who wrote the change; `--committer` filters by who applied it to the repo. In many workflows they are the same person, but in patch-based workflows they differ. `--since` and `--after` are aliases in Git. Both B and C could yield correct results depending on whether Alice is the author or the committer in your team's workflow.",
    },
    {
      question:
        "You run `git log -5`. What does the `-5` flag do?",
      options: [
        "Shows commits from 5 days ago to today",
        "Shows only the 5 most recent commits",
        "Shows commits by the 5th contributor",
        "Shows the diff for the last 5 changed lines",
      ],
      correctIndex: 1,
      explanation:
        "`git log -n` (where n is a number) limits output to the n most recent commits reachable from HEAD. `-5` is shorthand for `--max-count=5`. This is useful for quickly reviewing recent work without scrolling through the entire history.",
    },
    {
      question:
        "You want to see every commit that touched the file `billing/invoices.ts`. Which command shows this file-specific history?",
      options: [
        "git log --file billing/invoices.ts",
        "git log -- billing/invoices.ts",
        "git log --follow billing/invoices.ts",
        "git log --path billing/invoices.ts",
      ],
      correctIndex: 1,
      explanation:
        "`git log -- <path>` shows only commits that include changes to the specified path. The `--` separator prevents Git from confusing a file path with a branch name. `--follow` additionally tracks the file across renames, which is useful if the file was moved at some point in its history.",
    },
    {
      question:
        "You need to find which commit introduced the text `JWT_SECRET` into the codebase. Which git log flag searches commit diffs for a specific string?",
      options: [
        "git log --grep='JWT_SECRET'",
        "git log -S 'JWT_SECRET'",
        "git log --find='JWT_SECRET'",
        "git log --pickaxe='JWT_SECRET'",
      ],
      correctIndex: 1,
      explanation:
        "`git log -S 'string'` is the 'pickaxe' search: it finds commits where the number of occurrences of the string changed (i.e., it was added or removed). `--grep` searches commit messages, not diff content. `-S` is the correct tool for hunting down when a specific string appeared or disappeared in the codebase.",
    },
    {
      question:
        "You run `git log --all` on your local repo. What does `--all` add compared to plain `git log`?",
      options: [
        "It includes commits from all time (no date limit)",
        "It includes commits reachable from all refs: all local branches, remote-tracking branches, and tags — not just HEAD",
        "It shows all files changed in each commit",
        "It includes stashed commits",
      ],
      correctIndex: 1,
      explanation:
        "By default, `git log` only shows commits reachable from HEAD. `--all` includes commits reachable from all references: local branches, remote-tracking branches (like `origin/main`), and tags. This is essential when you want to see the full picture of your repository's history, including branches you are not currently on.",
    },
    {
      question:
        "You want to see a summary of how many lines each commit added or deleted, without the full diff. Which flag gives insertion/deletion statistics per commit?",
      options: [
        "git log --diff-stat",
        "git log --stat",
        "git log --numstat",
        "git log --count",
      ],
      correctIndex: 1,
      explanation:
        "`git log --stat` appends a summary below each commit showing which files changed and how many lines were inserted (+) and deleted (-). `--numstat` is similar but outputs machine-readable numbers without the bar graph. Both are useful for quickly gauging the size of each change without reading full diffs.",
    },
    {
      question:
        "You want to find all commits reachable from `feature` but NOT from `main` — in other words, the commits unique to your feature branch. Which command does this?",
      options: [
        "git log feature main",
        "git log main..feature",
        "git log feature..main",
        "git log --diff-filter feature main",
      ],
      correctIndex: 1,
      explanation:
        "`git log A..B` shows commits reachable from B but not from A. So `git log main..feature` shows all commits on `feature` that are not yet on `main` — exactly the work-in-progress of the feature branch. Reversing to `main..feature` (same thing) vs `feature..main` (commits on main not in feature) is a common point of confusion.",
    },
    {
      question:
        "You want to display the log with a custom format showing only the short hash, author name, and relative date (e.g., '2 days ago'). Which command achieves this?",
      options: [
        "git log --format='%h %an %ar'",
        "git log --template='hash author date'",
        "git log --pretty=oneline --author --date=relative",
        "git log --fields=hash,author,date",
      ],
      correctIndex: 0,
      explanation:
        "`git log --format` (or `--pretty=format:`) accepts printf-style placeholders: `%h` = abbreviated commit hash, `%an` = author name, `%ar` = author date relative. This is the standard way to build custom log output for scripts, aliases, or dashboards without post-processing.",
    },
  ],
};
