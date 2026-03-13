import { QuizQuestion } from "@/types";

export const remotesQuizzes: Record<string, QuizQuestion[]> = {
  "remote-basics": [
    {
      question:
        "You've cloned a repository and want to add a second remote pointing to a colleague's fork at `https://github.com/alice/project.git`. Which command does this?",
      options: [
        "git remote add alice https://github.com/alice/project.git",
        "git remote set-url alice https://github.com/alice/project.git",
        "git remote new alice https://github.com/alice/project.git",
        "git fetch alice https://github.com/alice/project.git",
      ],
      correctIndex: 0,
      explanation:
        "`git remote add <name> <url>` registers a new remote with the given name and URL. `set-url` is used to change an existing remote's URL, not create a new one. The other options are not valid git commands.",
    },
    {
      question:
        "You run `git remote -v` and see two remotes: `origin` and `upstream`. You want to remove `upstream` because the project was migrated. What command should you run?",
      options: [
        "git remote delete upstream",
        "git remote remove upstream",
        "git remote rm -f upstream",
        "git remote unset upstream",
      ],
      correctIndex: 1,
      explanation:
        "`git remote remove <name>` is the correct command to delete a remote and all its tracking references. `git remote rm` is an alias for `remove`, but `-f` is not a valid flag here. `delete` and `unset` are not valid subcommands.",
    },
    {
      question:
        "Your team renamed their GitHub organization, so the remote URL for `origin` has changed. You want to update the URL without removing and re-adding the remote. What command achieves this?",
      options: [
        "git remote rename origin <new-url>",
        "git remote update origin <new-url>",
        "git remote set-url origin <new-url>",
        "git fetch origin --set-url <new-url>",
      ],
      correctIndex: 2,
      explanation:
        "`git remote set-url <name> <new-url>` changes the URL of an existing remote in place, preserving all tracking branch configuration. `rename` changes the remote's name, not its URL. The other options are not valid for this purpose.",
    },
    {
      question:
        "You run `git fetch origin` after being offline for a week. What exactly does this command do?",
      options: [
        "Downloads remote commits and immediately merges them into your current branch",
        "Downloads remote commits and updates your remote-tracking branches like `origin/main`, but does not touch your local branches",
        "Downloads remote commits and rebases your local branch on top of them",
        "Downloads remote commits and fast-forwards your local branch if possible",
      ],
      correctIndex: 1,
      explanation:
        "`git fetch` downloads objects and refs from the remote and updates remote-tracking branches (e.g., `origin/main`), but never modifies your local working tree or local branches. You decide what to do with the fetched changes afterward — merge, rebase, or inspect.",
    },
    {
      question:
        "You cloned a repository and notice that `git branch -r` shows `origin/feature/payments`. You want to create a local branch that tracks it. Which command is correct?",
      options: [
        "git checkout feature/payments",
        "git branch feature/payments origin/feature/payments",
        "git checkout -b feature/payments --track origin/feature/payments",
        "Both A and C are correct",
      ],
      correctIndex: 3,
      explanation:
        "Both `git checkout feature/payments` (when no local branch exists but a remote-tracking branch matches) and `git checkout -b feature/payments --track origin/feature/payments` create a local tracking branch. Git's DWIM (Do What I Mean) behavior makes the shorter form work automatically in most versions.",
    },
    {
      question:
        "You run `git remote rename origin old-origin`. What happens to your existing tracking branch configuration?",
      options: [
        "All tracking branches are deleted and must be re-created manually",
        "Tracking configuration is automatically updated to reference `old-origin` instead of `origin`",
        "Tracking configuration still references `origin`, causing fetch errors",
        "Only the remote-tracking branches for `main` are updated; others must be updated manually",
      ],
      correctIndex: 1,
      explanation:
        "`git remote rename` automatically updates all tracking branch references in `.git/config` and renames the remote-tracking refs (e.g., `origin/main` becomes `old-origin/main`). This makes the rename fully transparent to your local workflow.",
    },
    {
      question:
        "After running `git fetch`, you want to see what commits exist on `origin/main` that you don't have locally on `main`. Which command shows this?",
      options: [
        "git log main..origin/main",
        "git log origin/main..main",
        "git diff main origin/main",
        "git status --remote",
      ],
      correctIndex: 0,
      explanation:
        "`git log main..origin/main` shows commits reachable from `origin/main` but not from `main` — exactly the incoming commits you haven't integrated yet. The reversed form `origin/main..main` would show your outgoing commits. `git diff` shows file differences, not commit history.",
    },
    {
      question:
        "You want to fetch from all configured remotes at once instead of fetching from them one by one. What command does this?",
      options: [
        "git fetch --all",
        "git fetch *",
        "git remote fetch --all",
        "git pull --all",
      ],
      correctIndex: 0,
      explanation:
        "`git fetch --all` iterates over all configured remotes and fetches from each one, updating all remote-tracking branches. `git pull --all` would attempt to merge all tracked branches, which is typically not what you want. The other options are not valid.",
    },
    {
      question:
        "You run `git remote show origin`. What kind of information does this command provide?",
      options: [
        "Only the fetch and push URLs for the remote",
        "The list of all remote branches and their commit SHAs",
        "The fetch/push URLs, remote branches, and which local branches are configured to track which remote branches",
        "A diff of all changes on the remote since your last fetch",
      ],
      correctIndex: 2,
      explanation:
        "`git remote show <name>` provides a comprehensive report: the remote's fetch/push URLs, all remote branches (including stale ones), and the tracking relationship between local and remote branches including ahead/behind status.",
    },
    {
      question:
        "A teammate says `origin/main` on their machine is out of date even after running `git fetch`. You investigate and find their config has `fetch = +refs/heads/main:refs/remotes/origin/main` instead of `+refs/heads/*:refs/remotes/origin/*`. What does this mean?",
      options: [
        "Their fetch is broken and will download nothing",
        "They will only fetch the `main` branch, not all remote branches",
        "They will fetch all branches but only update the `main` tracking branch",
        "This is the correct default configuration; all branches are fetched",
      ],
      correctIndex: 1,
      explanation:
        "The refspec `+refs/heads/main:refs/remotes/origin/main` maps only the remote `main` branch to the local tracking ref. The wildcard form `+refs/heads/*:refs/remotes/origin/*` is the default and maps all branches. Their configuration limits fetching to `main` only.",
    },
  ],

  "fetch-vs-pull": [
    {
      question:
        "You're in the middle of debugging a tricky issue on your local `main` branch and you want to see what your teammates have pushed to `origin/main` without risking any changes to your working state. What should you do?",
      options: [
        "git pull origin main",
        "git fetch origin main",
        "git pull --no-commit origin main",
        "git merge origin/main --dry-run",
      ],
      correctIndex: 1,
      explanation:
        "`git fetch origin main` downloads the latest commits from `origin/main` and updates the remote-tracking ref, but does not touch your local `main` branch or working tree. You can then inspect the changes with `git log main..origin/main` before deciding to integrate them.",
    },
    {
      question:
        "You run `git pull` on your local `main` branch. Under the hood, what two operations does this perform by default?",
      options: [
        "`git fetch` followed by `git rebase`",
        "`git fetch` followed by `git merge`",
        "`git clone` followed by `git merge`",
        "`git fetch` followed by `git cherry-pick`",
      ],
      correctIndex: 1,
      explanation:
        "`git pull` is a convenience command that runs `git fetch` to update remote-tracking refs and then `git merge` (by default) to integrate the fetched commits into your current local branch. The merge behavior can be changed to rebase with `--rebase` or config settings.",
    },
    {
      question:
        "Your team uses a linear history policy. You pull from `origin/main` regularly but want to avoid merge commits cluttering the log. What pull strategy should you configure?",
      options: [
        "git config pull.ff only",
        "git config pull.rebase true",
        "git config pull.merge false",
        "git config core.linearHistory true",
      ],
      correctIndex: 1,
      explanation:
        "`git config pull.rebase true` makes `git pull` rebase your local commits on top of the fetched remote commits instead of creating a merge commit. This produces a clean linear history. `pull.ff only` would abort if a fast-forward is not possible rather than rebasing.",
    },
    {
      question:
        "You run `git pull --rebase origin main` and a conflict occurs during the rebase. What should you do to continue?",
      options: [
        "Resolve the conflict, then run `git pull --continue`",
        "Resolve the conflict, stage the file, then run `git rebase --continue`",
        "Resolve the conflict, then run `git merge --continue`",
        "Run `git pull --rebase --skip` to skip the conflicting commit",
      ],
      correctIndex: 1,
      explanation:
        "When `git pull --rebase` encounters a conflict, the underlying `git rebase` pauses. You resolve the conflict, stage the resolved file with `git add`, and then resume with `git rebase --continue`. `git pull --continue` is not a valid command.",
    },
    {
      question:
        "You fetched from `origin` an hour ago. Now you want to integrate the remote changes into your local branch, but you also have 3 local commits that haven't been pushed. You want a clean history without a merge commit. What do you do?",
      options: [
        "git pull origin main",
        "git merge origin/main",
        "git rebase origin/main",
        "git cherry-pick origin/main",
      ],
      correctIndex: 2,
      explanation:
        "Since you already fetched, `origin/main` is up to date locally. Running `git rebase origin/main` replays your 3 local commits on top of the fetched remote commits, producing a linear history without a merge commit. `git pull` would fetch again and merge by default.",
    },
    {
      question:
        "A junior developer runs `git pull` on a shared integration branch and it creates a merge commit that says 'Merge branch main of github.com/org/repo'. The team lead is upset. What setting would have prevented this merge commit?",
      options: [
        "git config pull.ff true",
        "git config pull.ff only",
        "git pull --no-merge",
        "git config merge.commit false",
      ],
      correctIndex: 1,
      explanation:
        "`git config pull.ff only` (or `pull.ff = only`) makes `git pull` refuse to create a merge commit — it only succeeds if the integration can be done as a fast-forward. If not possible, it aborts and prompts you to rebase or manually integrate. This enforces linear history.",
    },
    {
      question:
        "You want to fetch changes from `origin` and see what would change in your working directory before actually pulling. What sequence of commands achieves this?",
      options: [
        "git pull --dry-run origin main",
        "git fetch origin main && git diff HEAD origin/main",
        "git remote update && git status --remote",
        "git fetch --preview origin main",
      ],
      correctIndex: 1,
      explanation:
        "`git fetch origin main` downloads the remote commits, then `git diff HEAD origin/main` shows exactly what file changes would be introduced if you merged. `git pull --dry-run` is not a real git option. This two-step approach lets you review changes safely before integrating.",
    },
    {
      question:
        "You're on a long-running feature branch and you fetch `origin/main` regularly to stay current. Today, after fetching, you see `origin/main` is 40 commits ahead of your branch's base. What is the safest approach to integrate these changes?",
      options: [
        "git merge origin/main — it's always safest to merge",
        "git pull origin main — this handles everything automatically",
        "git rebase origin/main, resolve any conflicts incrementally, then force-push your branch",
        "git reset --hard origin/main to get the latest state",
      ],
      correctIndex: 2,
      explanation:
        "Rebasing your feature branch onto `origin/main` replays your commits one at a time on the updated base, letting you resolve conflicts incrementally. After rebasing, force-pushing your feature branch (with `--force-with-lease`) updates the remote. `reset --hard` would destroy your feature work.",
    },
    {
      question:
        "What is the key behavioral difference between `git fetch` and `git pull` regarding your working tree?",
      options: [
        "`git fetch` modifies your working tree; `git pull` does not",
        "`git pull` modifies your working tree and local branches; `git fetch` only updates remote-tracking refs",
        "Both commands are identical in behavior; `git pull` is just an alias for `git fetch`",
        "`git fetch` requires network access; `git pull` works offline using cached data",
      ],
      correctIndex: 1,
      explanation:
        "`git fetch` is a read-only operation that updates remote-tracking branches (like `origin/main`) without touching your local branches or working tree. `git pull` goes further — it fetches and then merges (or rebases) into your current local branch, modifying your working tree.",
    },
    {
      question:
        "You configure `pull.rebase = true` globally but a specific repository should use merge behavior. How do you override the global setting for just that one repo?",
      options: [
        "Create a `.gitattributes` file with `pull.rebase=false`",
        "Run `git config pull.rebase false` inside that repository (without `--global`)",
        "Run `git config --system pull.rebase false` inside that repository",
        "Add `[pull] rebase = false` to the remote's server-side config",
      ],
      correctIndex: 1,
      explanation:
        "Git's config hierarchy is: system → global → local (repository-level). Running `git config pull.rebase false` without `--global` writes to the repository's `.git/config`, which takes precedence over the global setting. This scopes the override to just that repo.",
    },
  ],

  "push-and-force": [
    {
      question:
        "You try to push your local `main` branch to `origin` and get the error: `! [rejected] main -> main (fetch first)`. What does this mean and what should you do?",
      options: [
        "The remote branch is protected; contact the repository admin",
        "Someone pushed commits to `origin/main` after your last fetch; you need to integrate their changes first",
        "Your local branch is corrupted; re-clone the repository",
        "You don't have push permissions; authenticate again with `git credential-manager`",
      ],
      correctIndex: 1,
      explanation:
        "This rejection means the remote has commits your local branch doesn't have — a non-fast-forward situation. Git refuses to overwrite history. You should `git fetch` then `git rebase` (or `git merge`) the remote changes into your local branch, then push again.",
    },
    {
      question:
        "You realize your last commit on a feature branch has a typo in the commit message. You amend it with `git commit --amend` and then try `git push origin feature`. What happens?",
      options: [
        "The push succeeds because amended commits are treated as new commits",
        "The push is rejected because the amended commit has a different SHA than what's on the remote",
        "The push succeeds but creates a duplicate commit on the remote",
        "Git automatically detects the amendment and updates the remote commit message only",
      ],
      correctIndex: 1,
      explanation:
        "Amending a commit rewrites it, producing a new commit with a different SHA. The remote still has the original commit SHA, so the push is rejected as a non-fast-forward. You must force-push to update the remote, which rewrites history for anyone who may have already pulled.",
    },
    {
      question:
        "You want to force-push your rebased feature branch. A teammate may have pulled your branch earlier. Which flag is safer than `--force` and why?",
      options: [
        "`--force-if-includes`, because it checks if your local branch includes all remote commits",
        "`--force-with-lease`, because it refuses to push if the remote has commits you haven't fetched yet",
        "`--safe-force`, because it creates a backup branch before overwriting",
        "`--force-no-verify`, because it skips the server-side hooks that might reject the push",
      ],
      correctIndex: 1,
      explanation:
        "`--force-with-lease` checks that your local remote-tracking ref (e.g., `origin/feature`) matches the actual remote ref before pushing. If someone else pushed to that branch since your last fetch, the push is rejected, protecting against accidentally overwriting their work. `--force` has no such protection.",
    },
    {
      question:
        "You need to delete a remote branch `feature/old-api` that has already been merged. Which command does this?",
      options: [
        "git branch -d origin/feature/old-api",
        "git push origin --delete feature/old-api",
        "git remote remove feature/old-api",
        "git push origin :feature/old-api",
      ],
      correctIndex: 1,
      explanation:
        "`git push origin --delete feature/old-api` sends a delete request to the remote for that branch. The colon-prefix refspec `git push origin :feature/old-api` is the older equivalent syntax and also works. `git remote remove` removes the entire remote, not a branch.",
    },
    {
      question:
        "You pushed a commit with sensitive credentials to a public GitHub repository. After removing the credentials in a new commit and pushing, is the sensitive data safe?",
      options: [
        "Yes, because the new commit overwrites the old one",
        "No, the old commit still exists in the repository history and may be cached by GitHub and others",
        "Yes, because GitHub automatically scans and removes credential data from history",
        "No, but only if someone forked the repo before your fix",
      ],
      correctIndex: 1,
      explanation:
        "Git history is append-only by default. The old commit with credentials is still reachable via its SHA unless you rewrite history with `git filter-repo` and force-push. GitHub and other services may also cache the data. The credentials should be rotated/revoked immediately.",
    },
    {
      question:
        "Your CI system force-pushed to `origin/main` as part of an automated release process. You had not fetched before running `git push --force-with-lease origin main`. What happens?",
      options: [
        "The push succeeds because `--force-with-lease` is always safer than `--force`",
        "The push is rejected because your local `origin/main` tracking ref doesn't match the actual remote state",
        "The push succeeds but creates a merge conflict on the remote",
        "Git prompts you to confirm the force-push before proceeding",
      ],
      correctIndex: 1,
      explanation:
        "`--force-with-lease` compares your local remote-tracking ref with the actual remote tip. Since the CI system pushed after your last fetch, your local tracking ref is stale. The lease check fails and the push is rejected — exactly as intended, protecting the CI commit.",
    },
    {
      question:
        "You want to push your local `feature` branch to `origin` but name it `release/v2` on the remote. Which command does this?",
      options: [
        "git push origin feature --name release/v2",
        "git push origin feature:release/v2",
        "git push origin feature --set-upstream release/v2",
        "git push origin HEAD:refs/heads/release/v2 --rename",
      ],
      correctIndex: 1,
      explanation:
        "The refspec syntax `<local>:<remote>` lets you push to a differently-named remote branch. `git push origin feature:release/v2` pushes your local `feature` branch tip to the remote branch `release/v2`, creating it if it doesn't exist.",
    },
    {
      question:
        "After a `git push`, a teammate complains that your push broke their working branch because it moved `main` in an unexpected way. You had used `--force`. What is the best practice to prevent this in the future?",
      options: [
        "Always notify teammates via Slack before force-pushing to shared branches",
        "Enable branch protection rules on `main` to prevent force-pushes, and only force-push to personal feature branches",
        "Use `--force-with-lease` instead, which prevents others from being affected",
        "Create a new branch for every force-push instead of reusing branch names",
      ],
      correctIndex: 1,
      explanation:
        "Branch protection rules on shared branches like `main` enforce that no one (including admins with certain configs) can force-push, protecting the shared history. Force-pushing should be reserved for personal feature branches before they are reviewed and merged. `--force-with-lease` helps but doesn't fully protect against rewriting shared history.",
    },
    {
      question:
        "You want to push all local branches to `origin` at once. Which command does this?",
      options: [
        "git push origin --all",
        "git push origin *",
        "git push --all-branches origin",
        "git push origin --branches",
      ],
      correctIndex: 0,
      explanation:
        "`git push origin --all` pushes all local branches to the remote, creating remote branches where they don't exist. Note that this does not push tags; use `--tags` or `--follow-tags` separately if you also need to push tag refs.",
    },
    {
      question:
        "You run `git push` and see `Everything up-to-date`. But you just made a new commit. What is the most likely cause?",
      options: [
        "Your commit was not saved correctly; run `git commit` again",
        "The current branch has no configured upstream and git pushed the wrong branch",
        "You are on a detached HEAD and the commit is not associated with any branch",
        "Your network connection failed silently and nothing was actually pushed",
      ],
      correctIndex: 2,
      explanation:
        "In a detached HEAD state, commits are not associated with a branch ref. `git push` pushes your current branch's tracking remote, which hasn't changed. The new commit exists in the object store but is unreachable via any branch. You need to create a branch from HEAD first.",
    },
  ],

  "tracking-branches": [
    {
      question:
        "You create a new local branch with `git checkout -b feature/search` but when you try `git push`, you get an error saying no upstream is configured. What command sets the upstream and pushes in one step?",
      options: [
        "git push --set-upstream origin feature/search",
        "git push --track origin feature/search",
        "git branch --upstream origin feature/search",
        "git push origin feature/search --configure-tracking",
      ],
      correctIndex: 0,
      explanation:
        "`git push --set-upstream origin feature/search` (or the shorthand `-u`) pushes the branch and configures it to track `origin/feature/search`. After this, bare `git push` and `git pull` work without specifying remote and branch names.",
    },
    {
      question:
        "You want to make your local `feature` branch track `origin/main` instead of `origin/feature`. Which command changes the upstream tracking?",
      options: [
        "git branch --set-upstream-to=origin/main feature",
        "git branch -u origin/main feature",
        "git tracking feature origin/main",
        "Both A and B are correct",
      ],
      correctIndex: 3,
      explanation:
        "`git branch --set-upstream-to=origin/main feature` and its shorthand `git branch -u origin/main feature` are equivalent and both change the upstream tracking for the `feature` branch. After this, `git pull` on `feature` will integrate from `origin/main`.",
    },
    {
      question:
        "You run `git status` and see `Your branch is ahead of 'origin/main' by 3 commits`. What does this mean and what information is this based on?",
      options: [
        "Git queried the remote server in real time and found you have 3 unpushed commits",
        "Based on the last fetch, your local branch has 3 commits that `origin/main` (the tracking ref) does not",
        "You have 3 staged changes that haven't been committed yet",
        "The remote `main` branch was updated 3 times since you last pulled",
      ],
      correctIndex: 1,
      explanation:
        "The ahead/behind count is calculated locally by comparing your branch tip to the remote-tracking ref (e.g., `origin/main`). It is NOT a live query to the remote. If you haven't fetched recently, this count may be stale. Always `git fetch` before relying on this information.",
    },
    {
      question:
        "You clone a repo and run `git branch`. Only `main` is listed. But `git branch -r` shows 10 remote branches. How do you create a local branch that tracks `origin/feature/auth` with a single command?",
      options: [
        "git checkout -b feature/auth origin/feature/auth",
        "git checkout --track origin/feature/auth",
        "git branch feature/auth origin/feature/auth && git checkout feature/auth",
        "Both A and B work correctly",
      ],
      correctIndex: 3,
      explanation:
        "Both `git checkout -b feature/auth origin/feature/auth` and `git checkout --track origin/feature/auth` create a local tracking branch. The `--track` shorthand automatically names the local branch after the remote branch's last component. All three options in A, B, C work, but D is specifically correct about A and B.",
    },
    {
      question:
        "You run `git branch -vv` and see this line: `* feature  a3f9d21 [origin/feature: gone] Fix auth bug`. What does `gone` mean?",
      options: [
        "The branch was merged and deleted from the remote; the tracking ref is now stale",
        "The remote server is currently unreachable",
        "You accidentally deleted the remote tracking ref locally",
        "The branch exists on the remote but has diverged too far to track",
      ],
      correctIndex: 0,
      explanation:
        "`gone` appears when the remote branch that the local branch was tracking has been deleted (typically after a merge). The local branch still exists but its upstream is gone. You should either delete the local branch with `git branch -d feature` or remove the stale tracking with `git branch --unset-upstream`.",
    },
    {
      question:
        "You want to see which local branches track which remote branches and how many commits ahead/behind each is. Which command gives you this overview?",
      options: [
        "git remote show origin",
        "git branch -vv",
        "git status --branch",
        "git fetch --verbose",
      ],
      correctIndex: 1,
      explanation:
        "`git branch -vv` lists all local branches with their latest commit SHA, message, and the tracking upstream in brackets (e.g., `[origin/main: ahead 2, behind 1]`). This is the most convenient single command to see the full tracking picture.",
    },
    {
      question:
        "After a PR is merged, your team deletes the remote feature branch. You run `git fetch` but the stale `origin/feature/login` remote-tracking ref still appears in `git branch -r`. How do you clean up stale tracking refs?",
      options: [
        "git remote prune origin",
        "git branch -r -d origin/feature/login",
        "git fetch origin --prune",
        "Both A and C work",
      ],
      correctIndex: 3,
      explanation:
        "Both `git remote prune origin` and `git fetch origin --prune` remove stale remote-tracking refs for branches that no longer exist on the remote. You can also configure `fetch.prune = true` globally to auto-prune on every fetch.",
    },
    {
      question:
        "You want to remove the upstream tracking configuration from your local `feature` branch without deleting the branch. What command does this?",
      options: [
        "git branch --unset-upstream feature",
        "git branch --remove-tracking feature",
        "git remote untrack feature",
        "git config --unset branch.feature.remote",
      ],
      correctIndex: 0,
      explanation:
        "`git branch --unset-upstream feature` removes the `remote` and `merge` entries from `.git/config` for that branch, making it an untracked local branch. `git config --unset` would also work but requires removing two keys manually and is more error-prone.",
    },
    {
      question:
        "You see `Your branch and 'origin/main' have diverged, and have 2 and 3 different commits each`. What situation does this describe?",
      options: [
        "You made 2 commits locally, and someone pushed 3 commits to the remote; both histories diverged from a common ancestor",
        "There are 2 merge conflicts in your local branch and 3 in the remote",
        "Your branch is 2 commits behind and the remote is 3 commits behind the common base",
        "You have 2 staged and 3 unstaged changes compared to the remote",
      ],
      correctIndex: 0,
      explanation:
        "This message means your local branch and the remote branch share a common ancestor but have since diverged — you have 2 commits not on the remote, and the remote has 3 commits not in your local history. A simple fast-forward is not possible; you need to merge or rebase to integrate the histories.",
    },
    {
      question:
        "You want future `git push` calls on the current branch to default to pushing to `origin` without specifying anything. You haven't pushed this branch yet. What is the most concise way to do this on the first push?",
      options: [
        "git push -u origin HEAD",
        "git push --default origin",
        "git config branch.$(git branch --show-current).remote origin",
        "git remote set-head origin HEAD",
      ],
      correctIndex: 0,
      explanation:
        "`git push -u origin HEAD` pushes the current branch to `origin` using HEAD as the branch name reference, and the `-u` flag sets the tracking relationship so future `git push` and `git pull` work without arguments. Using `HEAD` is convenient because it works regardless of what branch you're on.",
    },
  ],

  "fork-workflow": [
    {
      question:
        "You've forked an open-source repository on GitHub and cloned your fork locally. After running `git remote -v` you only see `origin` pointing to your fork. What remote should you add and why?",
      options: [
        "Add a remote called `fork` pointing to the original repo, so you can track your fork separately",
        "Add a remote called `upstream` pointing to the original repository, so you can fetch updates from the source project",
        "Add a remote called `source` pointing to your fork's parent, for compliance purposes",
        "No additional remote is needed; `origin` automatically tracks the original repository",
      ],
      correctIndex: 1,
      explanation:
        "In a fork workflow, `origin` points to your fork and you add `upstream` pointing to the original repo. This lets you `git fetch upstream` to get new commits from the source project and merge or rebase them into your local branches, keeping your fork in sync.",
    },
    {
      question:
        "You added the `upstream` remote and want to sync your local `main` with the original project's `main`. What is the correct sequence of commands?",
      options: [
        "git pull upstream main",
        "git fetch upstream && git merge upstream/main",
        "git fetch upstream && git rebase upstream/main",
        "Both B and C are valid approaches depending on your preference",
      ],
      correctIndex: 3,
      explanation:
        "Both approaches are correct. `git fetch upstream` updates the remote-tracking ref `upstream/main`, then `git merge upstream/main` creates a merge commit to integrate the changes, or `git rebase upstream/main` replays your commits on the updated base for a cleaner history. The choice depends on your team's history policy.",
    },
    {
      question:
        "After syncing your local `main` with `upstream/main`, you want to update your fork on GitHub so `origin/main` also reflects the latest state. What command do you run?",
      options: [
        "git push upstream main",
        "git push origin main",
        "git sync origin upstream main",
        "git remote update origin",
      ],
      correctIndex: 1,
      explanation:
        "After rebasing or merging `upstream/main` into your local `main`, you push to `origin` (your fork) with `git push origin main`. This updates your GitHub fork to match the upstream. If you rebased, you may need `--force-with-lease` if you had previously pushed your local main to origin.",
    },
    {
      question:
        "You've been working on a feature branch in your fork for two weeks. The upstream project merged several large changes to `main` that affect files you're working on. What should you do before submitting a pull request?",
      options: [
        "Submit the PR immediately; GitHub will show the conflicts for the maintainers to resolve",
        "Fetch upstream, rebase your feature branch onto `upstream/main`, resolve conflicts, then push",
        "Merge `upstream/main` into your feature branch to pick up the changes",
        "Both B and C are valid, depending on whether you prefer linear history",
      ],
      correctIndex: 3,
      explanation:
        "Both rebasing onto `upstream/main` and merging `upstream/main` into your feature branch bring in the upstream changes before submitting a PR. Rebasing produces a cleaner linear history and makes it easier for maintainers to review, while merging preserves the full history. Most open-source projects prefer rebased contributions.",
    },
    {
      question:
        "You want to contribute a fix to an open-source project. The maintainers require that all PRs be a single clean commit. You have 5 commits on your feature branch. How do you prepare before submitting the PR from your fork?",
      options: [
        "git reset --hard HEAD~5 && git commit -am 'Fix: single commit'",
        "git rebase -i upstream/main to squash your 5 commits into one",
        "git merge --squash feature && git commit",
        "Submit the PR with 5 commits; GitHub's squash-and-merge button handles it",
      ],
      correctIndex: 1,
      explanation:
        "`git rebase -i upstream/main` (interactive rebase) opens an editor showing your 5 commits, where you can mark commits as `squash` or `fixup` to combine them into one. This gives you full control over the final commit message, which is important for the project's changelog.",
    },
    {
      question:
        "You submit a pull request from your fork. The maintainer asks you to make changes. After updating your feature branch and force-pushing to your fork, what happens to the open pull request on GitHub?",
      options: [
        "The PR is automatically closed because the branch history changed",
        "The PR is automatically updated to reflect the new commits in your fork's branch",
        "You must close the old PR and open a new one with the updated branch",
        "The PR remains open but shows both the old and new commits",
      ],
      correctIndex: 1,
      explanation:
        "GitHub pull requests track branches, not specific commits. When you force-push an updated branch to your fork, the PR automatically reflects the new branch state. Reviewers will see the updated diff and can continue their review from where they left off.",
    },
    {
      question:
        "You run `git fetch upstream` and notice `upstream/main` is 150 commits ahead of your fork's `main`. You also have 3 local commits on a feature branch based on the old `main`. What is the safest integration approach?",
      options: [
        "git rebase upstream/main directly on the feature branch, then update origin",
        "First sync local main with upstream/main, then rebase feature branch onto the updated main",
        "git merge upstream/main into feature branch directly",
        "Delete the feature branch and re-create it from upstream/main",
      ],
      correctIndex: 1,
      explanation:
        "First update local `main`: `git checkout main && git rebase upstream/main`. Then update your feature branch: `git checkout feature && git rebase main`. This two-step approach keeps concerns separate and ensures your feature branch is based on the latest synced `main`, making conflict resolution more manageable.",
    },
    {
      question:
        "Your fork's `main` branch has diverged from `upstream/main` because you accidentally committed directly to `main` in your fork. How do you reset your fork's `main` to exactly match upstream?",
      options: [
        "git fetch upstream && git reset --hard upstream/main && git push --force-with-lease origin main",
        "git fetch upstream && git merge upstream/main && git push origin main",
        "git pull upstream main && git push origin main",
        "git rebase upstream/main && git push origin main",
      ],
      correctIndex: 0,
      explanation:
        "`git reset --hard upstream/main` moves your local `main` pointer to exactly match `upstream/main`, discarding any accidental commits. Then `git push --force-with-lease origin main` updates your fork. This is appropriate for your own fork's `main` — never do this on a shared branch others depend on.",
    },
    {
      question:
        "A maintainer of the upstream project wants to test your PR locally. They add your fork as a remote and fetch your branch. Which sequence of commands would they use?",
      options: [
        "git remote add contributor <fork-url> && git fetch contributor && git checkout contributor/feature",
        "git remote add contributor <fork-url> && git fetch contributor && git checkout -b test-pr contributor/feature",
        "git pull <fork-url> feature",
        "Both B and C work; B creates a proper local branch while C also works",
      ],
      correctIndex: 3,
      explanation:
        "Option B (`git checkout -b test-pr contributor/feature`) creates a proper named local branch for testing, which is cleaner. Option C (`git pull <fork-url> feature`) is a one-off pull that also works but merges into the current branch. Both are valid; B is generally preferred for isolated testing.",
    },
    {
      question:
        "You want to keep your fork's feature branches automatically synced, but the upstream project pushes to `main` dozens of times per day. What is the most practical workflow?",
      options: [
        "Set up a cron job to run `git fetch upstream && git push origin upstream/main:main` hourly",
        "Only sync with upstream immediately before submitting a PR or when your feature branch needs the changes to proceed",
        "Subscribe to upstream's release tags and only sync on tagged releases",
        "Use `git pull upstream main --autostash` in a pre-commit hook to always have the latest",
      ],
      correctIndex: 1,
      explanation:
        "Syncing with upstream on every commit is unnecessary overhead and can introduce constant conflicts. The practical approach is to sync when you need the upstream changes for your work (e.g., a dependency changed) or right before submitting a PR to ensure a clean merge.",
    },
  ],
};
