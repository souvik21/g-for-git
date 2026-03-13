import type { QuizQuestion } from "@/types";

export const searchQuizzes: Record<string, QuizQuestion[]> = {
  "git-blame": [
    {
      question:
        "A bug exists in `src/payments/checkout.ts`. You want to see who last modified each line of the file and in which commit. Which command gives you this view?",
      options: [
        "git log src/payments/checkout.ts",
        "git blame src/payments/checkout.ts",
        "git show src/payments/checkout.ts",
        "git diff HEAD src/payments/checkout.ts",
      ],
      correctIndex: 1,
      explanation:
        "`git blame <file>` annotates each line of the file with the commit SHA, author, date, and line number of the last commit that changed it. This is the primary tool for tracing which developer introduced a specific line and in what context.",
    },
    {
      question:
        "You only care about who changed lines 50 through 80 of `api/routes.ts`. Which command limits `git blame` to that range?",
      options: [
        "git blame api/routes.ts --lines=50,80",
        "git blame -L 50,80 api/routes.ts",
        "git blame api/routes.ts | sed -n '50,80p'",
        "git blame --range 50:80 api/routes.ts",
      ],
      correctIndex: 1,
      explanation:
        "`git blame -L <start>,<end> <file>` restricts output to the specified line range. The `-L` flag also accepts function names (`-L :functionName`) or regex patterns to target specific sections of code without knowing exact line numbers.",
    },
    {
      question:
        "You run `git blame` and find every line points to a single 'Format code' commit from a linting run. What flag can you use to ignore whitespace-only changes and find the original authors?",
      options: [
        "git blame --ignore-whitespace",
        "git blame -w",
        "git blame --skip-format",
        "git blame --original-authors",
      ],
      correctIndex: 1,
      explanation:
        "`git blame -w` ignores whitespace-only changes when determining which commit last modified each line. This is invaluable after mass-reformatting commits, as it looks through the reformatting to reveal the commit that last changed the actual logic.",
    },
    {
      question:
        "You suspect that a function's logic was copied from another file during a refactor. Which flag tells `git blame` to detect lines that were moved or copied from other files in the same commit?",
      options: [
        "git blame --detect-copies",
        "git blame -C",
        "git blame --follow",
        "git blame --copy-detect",
      ],
      correctIndex: 1,
      explanation:
        "`git blame -C` enables copy detection across files within the same commit. Using `-C -C` (twice) extends detection to all commits that modified the file, and `-C -C -C` (three times) searches all commits in the repository. This is crucial for tracing code that was moved from one file to another.",
    },
    {
      question:
        "What does the `^` prefix before a commit hash in `git blame` output signify?",
      options: [
        "The line was introduced in a merge commit",
        "The line has been modified since the first commit",
        "The line was introduced in the very first commit of the repository (or the first commit in the blame range)",
        "The commit was created by a GPG-signed tag",
      ],
      correctIndex: 2,
      explanation:
        "In `git blame` output, a commit SHA prefixed with `^` indicates that the line has existed since the repository's initial commit (or the boundary of the blame range specified). Git cannot look further back, so it marks those lines with `^` to indicate their boundary status.",
    },
    {
      question:
        "You want to blame a file as it existed at tag `v2.0.0`, not its current state. Which command achieves this?",
      options: [
        "git blame v2.0.0 -- <file>",
        "git blame <file> --at v2.0.0",
        "git blame HEAD~v2.0.0 <file>",
        "git show v2.0.0:<file> | git blame",
      ],
      correctIndex: 0,
      explanation:
        "`git blame v2.0.0 -- <file>` annotates the file as it appeared at the `v2.0.0` tag. The `--` separator is good practice to disambiguate the ref from the filename. This lets you investigate who wrote code in a past release without changing your working tree.",
    },
    {
      question:
        "A colleague complains that `git blame` is showing a refactoring commit that touched thousands of lines as responsible for most of the codebase. Git 2.23+ has a feature to skip specific commits during blame. How do you use it?",
      options: [
        "git blame --skip <refactor-commit-hash> <file>",
        "git blame --ignore-rev <refactor-commit-hash> <file>",
        "git blame --exclude <refactor-commit-hash> <file>",
        "git blame --no-commit <refactor-commit-hash> <file>",
      ],
      correctIndex: 1,
      explanation:
        "`git blame --ignore-rev <commit>` skips the specified commit when assigning blame, so lines that were changed only by formatting or refactoring get attributed to the real logical author. You can also create a `.git-blame-ignore-revs` file and configure `blame.ignoreRevsFile` to apply it automatically.",
    },
    {
      question:
        "You want to find out when a particular line—currently reading `return user.id ?? null;`—was introduced. Which `git log` option complements `git blame` for this investigation?",
      options: [
        "git log -S 'return user.id ?? null' -- <file>",
        "git log --grep='return user.id ?? null' -- <file>",
        "git log --diff 'return user.id ?? null' -- <file>",
        "git log --find-text 'return user.id ?? null'",
      ],
      correctIndex: 0,
      explanation:
        "`git log -S '<string>'` (the pickaxe flag) finds commits that added or removed the exact string. After `git blame` tells you the commit hash, you can use `-S` to cross-reference when that string was first introduced, which is particularly useful if the line has been touched multiple times.",
    },
    {
      question:
        "You run `git blame -L :authenticate,+20 auth.py` using a function name in the `-L` flag. What does this output?",
      options: [
        "All commits that mention 'authenticate' in their commit message",
        "Blame output for the 20 lines starting at the beginning of the function named `authenticate`",
        "The diff of the `authenticate` function across the last 20 commits",
        "An error—git blame -L does not accept function names",
      ],
      correctIndex: 1,
      explanation:
        "`-L :functionName,+N` tells git blame to start at the first line of the named function and show N lines. Git uses heuristics (looking for function definition patterns) to find the function. This is more maintainable than hardcoding line numbers that shift as code changes.",
    },
    {
      question:
        "You are reviewing a file and `git blame` shows the same refactor commit on 90% of lines. You add a `.git-blame-ignore-revs` file with the refactor commit hash. What additional git config must you set for this file to be applied automatically?",
      options: [
        "core.blameIgnoreFile = .git-blame-ignore-revs",
        "blame.ignoreRevsFile = .git-blame-ignore-revs",
        "git.blame.skipRevs = .git-blame-ignore-revs",
        "core.ignoreRevs = .git-blame-ignore-revs",
      ],
      correctIndex: 1,
      explanation:
        "`git config blame.ignoreRevsFile .git-blame-ignore-revs` tells Git to automatically read that file and skip the listed commits for all `git blame` operations in the repository. Committing the `.git-blame-ignore-revs` file and the config into the repo ensures the whole team benefits from the ignore list.",
    },
  ],

  "log-advanced": [
    {
      question:
        "You want to find all commits made by 'Sarah Chen' on the `main` branch in the last month. Which command is correct?",
      options: [
        "git log --user='Sarah Chen' --since='1 month ago' main",
        "git log --author='Sarah Chen' --since='1 month ago' main",
        "git log --committer='Sarah Chen' --after='1 month ago' main",
        "git log -p --by='Sarah Chen' main",
      ],
      correctIndex: 1,
      explanation:
        "`git log --author='<name>'` filters commits by the Author field (partial match). Combining with `--since='1 month ago'` (or `--after=`) limits results to the past month. Note: `--committer` filters by the Committer field, which differs from Author when commits are rebased or cherry-picked by someone else.",
    },
    {
      question:
        "You want all commits between January 1 and March 31, 2025 (inclusive). Which combination of flags achieves this?",
      options: [
        "--since='2025-01-01' --until='2025-03-31'",
        "--after='2025-01-01' --before='2025-03-31'",
        "--from='2025-01-01' --to='2025-03-31'",
        "--since='2025-01-01' --until='2025-03-31' or --after='2024-12-31' --before='2025-04-01'",
      ],
      correctIndex: 3,
      explanation:
        "`--since` and `--after` are synonyms (exclusive of the given date); `--until` and `--before` are synonyms (inclusive of the given date). To include Jan 1 commits, use `--since='2024-12-31'` or `--after='2024-12-31'`. Both option pairs shown in option D produce the correct inclusive range.",
    },
    {
      question:
        "You want to find the commit that introduced the string `SECRET_KEY =` into the codebase. Which flag is purpose-built for searching commit diffs for a specific string?",
      options: [
        "git log --grep='SECRET_KEY ='",
        "git log -G 'SECRET_KEY ='",
        "git log -S 'SECRET_KEY ='",
        "git log --search='SECRET_KEY ='",
      ],
      correctIndex: 2,
      explanation:
        "`git log -S '<string>'` is the pickaxe search: it finds commits where the number of occurrences of the string in the diff changed (i.e., the string was added or removed). `-G` accepts a regex and matches any commit whose diff contains the pattern, even if the count did not change.",
    },
    {
      question:
        "What is the key difference between `git log -S 'apiKey'` and `git log -G 'apiKey'`?",
      options: [
        "-S searches commit messages; -G searches diffs",
        "-S finds commits where the count of 'apiKey' changed; -G finds commits where the diff text matches the regex 'apiKey' anywhere",
        "-S is case-sensitive; -G is case-insensitive",
        "-S searches only added lines; -G searches both added and removed lines",
      ],
      correctIndex: 1,
      explanation:
        "`-S` counts occurrences of the literal string and reports commits where that count changed—meaning the string was added or fully removed. `-G` applies the pattern as a regex to the textual diff and reports any commit where the diff matches, even if the string appears equally on both sides (e.g., moved between lines).",
    },
    {
      question:
        "A file `utils/helpers.js` was renamed to `utils/utils.js` six months ago. `git log utils/utils.js` only shows commits after the rename. How do you see the full history including before the rename?",
      options: [
        "git log --all utils/utils.js",
        "git log --follow utils/utils.js",
        "git log --rename-follow utils/utils.js",
        "git log --full-history utils/utils.js",
      ],
      correctIndex: 1,
      explanation:
        "`git log --follow <file>` tracks the file's history across renames, continuing to show commits made when the file had a different name. Without `--follow`, `git log` stops at the rename and shows only history under the current filename.",
    },
    {
      question:
        "You want to find commits that touched the function `calculateTax` using a regex rather than an exact string. Which flag enables regex-based diff searching?",
      options: [
        "git log --grep='calculateTax'",
        "git log -S 'calculateTax'",
        "git log -G 'calculateTax'",
        "git log --diff-regex='calculateTax'",
      ],
      correctIndex: 2,
      explanation:
        "`git log -G '<regex>'` treats the pattern as a regular expression and reports commits whose diff text matches it anywhere in the added or removed lines. This is more flexible than `-S` for finding commits involving a function with variations in its call signature or surrounding code.",
    },
    {
      question:
        "You want a compact one-line log showing only commits by 'Alex' that are not merge commits. Which command combines both filters correctly?",
      options: [
        "git log --oneline --author='Alex' --no-merges",
        "git log --oneline --author='Alex' --exclude-merges",
        "git log --oneline --by='Alex' --no-merges",
        "git log --compact --author='Alex' --skip-merges",
      ],
      correctIndex: 0,
      explanation:
        "`--no-merges` filters out any commit with more than one parent (i.e., merge commits). Combined with `--author='Alex'` and `--oneline`, this gives a clean one-line list of only Alex's non-merge commits.",
    },
    {
      question:
        "You want to see all commits that touched either `src/auth.ts` or `src/session.ts` since the `v3.0` tag. Which command is correct?",
      options: [
        "git log v3.0..HEAD -- src/auth.ts src/session.ts",
        "git log --since=v3.0 -- src/auth.ts src/session.ts",
        "git log v3.0 --files src/auth.ts src/session.ts",
        "git log --after=v3.0 src/auth.ts src/session.ts",
      ],
      correctIndex: 0,
      explanation:
        "`git log v3.0..HEAD -- src/auth.ts src/session.ts` uses the range syntax to show commits reachable from HEAD but not from v3.0, filtered to only those that touched the listed files. The `--` separator disambiguates filenames from branch/tag names.",
    },
    {
      question:
        "You want the full log to include the patch (diff) for each commit, but only for changes to Python files. Which command achieves this?",
      options: [
        "git log -p -- '*.py'",
        "git log --diff --ext=py",
        "git log -p --type=python",
        "git log --patch --include='*.py'",
      ],
      correctIndex: 0,
      explanation:
        "`git log -p -- '*.py'` (or `--patch`) shows each commit's diff, but limits the diff and history traversal to Python files matching the glob `*.py`. The `--` before the pathspec is important to prevent Git from misinterpreting the glob as a branch name.",
    },
    {
      question:
        "You run `git log --graph --oneline --all` and see a complex graph. What does `--all` add compared to running without it?",
      options: [
        "--all includes stash entries in the log graph",
        "--all shows commits reachable from all refs (branches, tags, remotes), not just the current branch",
        "--all shows every file changed in every commit",
        "--all includes the full commit message instead of just the first line",
      ],
      correctIndex: 1,
      explanation:
        "Without `--all`, `git log` only traverses commits reachable from HEAD. `--all` adds all refs—local branches, remote-tracking branches, and tags—as starting points, giving you the full picture of the repository's history and branch topology in the graph.",
    },
  ],

  "bisect-auto": [
    {
      question:
        "You have a test script `./test.sh` that exits 0 when the app works correctly and exits 1 when the bug is present. How do you automate git bisect with this script?",
      options: [
        "git bisect start && git bisect run ./test.sh",
        "git bisect auto ./test.sh",
        "git bisect start --auto ./test.sh",
        "git bisect loop ./test.sh",
      ],
      correctIndex: 0,
      explanation:
        "After starting bisect with known good/bad boundaries, `git bisect run ./test.sh` automates the search: at each bisect step, Git runs the script, interprets exit code 0 as 'good' and non-zero (1–127, excluding 125) as 'bad', and continues until the first bad commit is found.",
    },
    {
      question:
        "Your bisect automation script exits with code 125 at a particular commit. What does Git interpret exit code 125 as in a `git bisect run` session?",
      options: [
        "Bad — the commit introduced the bug",
        "Good — the commit does not have the bug",
        "Skip — the commit is untestable; Git should choose another",
        "Abort — the bisect session should be cancelled",
      ],
      correctIndex: 2,
      explanation:
        "Exit code 125 is the reserved 'skip' signal for `git bisect run`. When your script exits with 125, Git skips the current commit and selects a different one from the remaining search space, just as if you had manually run `git bisect skip`.",
    },
    {
      question:
        "You are writing a bisect automation script. The script must compile the project before testing. If the build fails (not due to the bug), which exit code should the script return so bisect skips untestable commits?",
      options: [
        "1 — mark it as bad and move on",
        "0 — mark it as good so bisect continues",
        "125 — signal that this commit should be skipped",
        "255 — abort the bisect session",
      ],
      correctIndex: 2,
      explanation:
        "If a commit cannot be tested because it does not compile or has an unrelated issue, your script should exit 125 to skip it. Exiting 1 would incorrectly mark it as bad and corrupt the bisect result. Exit codes 128 and above (except special ones) cause `git bisect run` to abort entirely.",
    },
    {
      question:
        "Your `git bisect run` script calls a compiled binary that crashes with a segfault, returning exit code 139. What does bisect do with this commit?",
      options: [
        "Marks it as bad, because any non-zero exit code other than 125 is treated as bad",
        "Marks it as skip, because crash exit codes are automatically skipped",
        "Aborts the bisect session, because exit codes ≥128 terminate bisect run",
        "Marks it as good, because the bug is not a segfault",
      ],
      correctIndex: 2,
      explanation:
        "Exit codes 128 and higher cause `git bisect run` to abort with a 'bisect run failed' error. The reasoning is that such exit codes often indicate shell-level errors (e.g., signal-killed processes like segfaults returning 128+signal). To handle segfaults gracefully, your script should catch the crash and explicitly exit 1 (bad) or 125 (skip).",
    },
    {
      question:
        "After `git bisect run` completes successfully, what does Git print and what state is the repo in?",
      options: [
        "Git prints the first bad commit's details and leaves HEAD detached at that commit",
        "Git prints the first bad commit and automatically resets to main",
        "Git prints all commits it tested and resets the repo to the good commit",
        "Git prints nothing; you must run `git bisect log` to see results",
      ],
      correctIndex: 0,
      explanation:
        "When `git bisect run` locates the first bad commit, it prints the commit hash, author, date, and message (just as manual bisect does), and leaves the repository in a detached HEAD state at that commit. You then run `git bisect reset` to return to your original branch.",
    },
    {
      question:
        "You want to test whether an HTTP endpoint returns the correct response using `curl` as your bisect script. Your script exits 0 if `curl` returns HTTP 200 and 1 otherwise. What must you ensure about the test environment for bisect automation to work correctly?",
      options: [
        "The server must be running and the environment must be reset between each bisect step",
        "You must run bisect on a separate branch to avoid contaminating main",
        "The curl command must include --silent to prevent git bisect run from misreading stdout",
        "You must run git bisect run as root for network access",
      ],
      correctIndex: 0,
      explanation:
        "For HTTP-based bisect scripts, the server under test must be started fresh at each bisect step (typically by your script itself), because the code changes with each checkout. Failing to restart the server means you are testing a stale build, making bisect results unreliable.",
    },
    {
      question:
        "You want to save a record of the bisect session—which commits were tested and which were marked good or bad—for a post-mortem report. Which command outputs this log?",
      options: [
        "git bisect history",
        "git bisect log",
        "git log --bisect",
        "git reflog bisect",
      ],
      correctIndex: 1,
      explanation:
        "`git bisect log` prints a replay log of all the good/bad/skip markings from the current bisect session. You can redirect this to a file (`git bisect log > bisect.log`) and later replay the session with `git bisect replay bisect.log` to reproduce the investigation.",
    },
    {
      question:
        "You previously ran `git bisect log > session.log`. Your colleague wants to reproduce the exact same bisect investigation. Which command loads the saved session?",
      options: [
        "git bisect import session.log",
        "git bisect restore session.log",
        "git bisect replay session.log",
        "git bisect load session.log",
      ],
      correctIndex: 2,
      explanation:
        "`git bisect replay <logfile>` reads the bisect log file and re-applies all the good/bad markings recorded in it, reproducing the bisect session exactly. Combined with `git bisect run`, this allows teams to share and verify bisect investigations.",
    },
    {
      question:
        "Your automated bisect script depends on a database migration to test correctly. Each checkout requires running pending migrations. What is the safest approach to handle this in your bisect run script?",
      options: [
        "Run migrations forward only; never roll back since rollback might fail on some commits",
        "Reset the database to a known snapshot before each test step, then apply migrations for the checked-out commit",
        "Skip commits that require new migrations by exiting 125",
        "Use --no-checkout with git bisect run to avoid triggering migration changes",
      ],
      correctIndex: 1,
      explanation:
        "When database schema changes across commits, the safest approach is to restore the DB from a consistent snapshot before each test step and then run all migrations for the currently checked-out commit. This ensures each test runs in a predictable environment rather than accumulating migration side effects across bisect steps.",
    },
    {
      question:
        "You want to bisect only within commits that touched `src/billing/invoice.ts`, ignoring commits that changed other files. How do you constrain `git bisect` to a file path?",
      options: [
        "git bisect start HEAD v1.0 -- src/billing/invoice.ts",
        "git bisect run ./test.sh -- src/billing/invoice.ts",
        "git bisect --path src/billing/invoice.ts start HEAD v1.0",
        "git bisect start HEAD v1.0 --file src/billing/invoice.ts",
      ],
      correctIndex: 0,
      explanation:
        "`git bisect start <bad> <good> -- <pathspec>` constrains the bisect to only consider commits that modified the given path. Commits that did not touch the specified file are automatically skipped, dramatically reducing the number of steps needed to find the first bad commit.",
    },
  ],

  "grep-and-search": [
    {
      question:
        "You want to search for the string `TODO: remove before release` across all tracked files in the repository. Which command does this?",
      options: [
        "git grep 'TODO: remove before release'",
        "git search 'TODO: remove before release'",
        "git log --grep='TODO: remove before release'",
        "git diff --grep='TODO: remove before release'",
      ],
      correctIndex: 0,
      explanation:
        "`git grep <pattern>` searches the working tree of all tracked files for the pattern and prints matching lines with their filenames. Unlike system `grep`, it respects `.gitignore`, only searches tracked content, and can also search historical revisions.",
    },
    {
      question:
        "You want to search for `API_KEY` only in the files currently staged in the index (not the working tree). Which flag enables this?",
      options: [
        "git grep --index API_KEY",
        "git grep --staged API_KEY",
        "git grep --cached API_KEY",
        "git grep --head API_KEY",
      ],
      correctIndex: 2,
      explanation:
        "`git grep --cached <pattern>` searches the index (staging area) rather than the working tree. This is useful for verifying what is about to be committed—for example, scanning staged content for secrets before running `git commit`.",
    },
    {
      question:
        "You want `git grep` to show line numbers alongside matches so you can jump directly to the location in your editor. Which flag enables line numbers?",
      options: [
        "git grep -l apiKey",
        "git grep -n apiKey",
        "git grep --verbose apiKey",
        "git grep --line apiKey",
      ],
      correctIndex: 1,
      explanation:
        "`git grep -n <pattern>` (or `--line-number`) prefixes each matching line with its line number within the file. `-l` (lowercase L) only lists filenames that have at least one match, without showing the matching lines themselves.",
    },
    {
      question:
        "You want to count how many times `deprecated` appears across all TypeScript files, grouped by file. Which command achieves this?",
      options: [
        "git grep --count deprecated -- '*.ts'",
        "git grep -c deprecated -- '*.ts'",
        "git grep --tally deprecated '*.ts'",
        "git grep deprecated '*.ts' | wc -l",
      ],
      correctIndex: 1,
      explanation:
        "`git grep -c <pattern> -- <pathspec>` prints each matching file followed by the count of matching lines, rather than the lines themselves. Combined with `-- '*.ts'`, it restricts the search to TypeScript files. `-c` is equivalent to `--count`.",
    },
    {
      question:
        "You want to search for `fetchUser` only in Python and JavaScript files. Which pathspec syntax restricts `git grep` to both file types?",
      options: [
        "git grep fetchUser -- '*.py' '*.js'",
        "git grep fetchUser --type=py --type=js",
        "git grep fetchUser -f '*.py,*.js'",
        "git grep fetchUser --include='*.py|*.js'",
      ],
      correctIndex: 0,
      explanation:
        "`git grep` accepts multiple pathspec arguments after `--`. Listing `'*.py'` and `'*.js'` restricts the search to files matching either glob. Unlike `grep --include`, git grep uses the standard git pathspec format, and multiple globs are OR-combined.",
    },
    {
      question:
        "You want to see a few lines of context around each `git grep` match to understand the surrounding code. Which flag provides 3 lines of context before and after each match?",
      options: [
        "git grep -C 3 <pattern>",
        "git grep --context=3 <pattern>",
        "git grep -p 3 <pattern>",
        "git grep -A 3 -B 3 <pattern>",
      ],
      correctIndex: 0,
      explanation:
        "`git grep -C <n>` shows `n` lines of context before and after each match, similar to `grep -C`. `-A <n>` shows lines after and `-B <n>` shows lines before, which can be used independently. `-p` (or `--show-function`) shows the enclosing function name rather than a fixed number of context lines.",
    },
    {
      question:
        "You want to search for `TODO` in the repository as it looked at tag `v2.0.0`, not in the current working tree. Which command achieves this?",
      options: [
        "git grep TODO --at v2.0.0",
        "git grep TODO v2.0.0",
        "git stash && git checkout v2.0.0 && git grep TODO",
        "git grep --revision=v2.0.0 TODO",
      ],
      correctIndex: 1,
      explanation:
        "`git grep <pattern> <tree-ish>` searches the content of a specific commit, tag, or tree rather than the working tree. `git grep TODO v2.0.0` searches all tracked files as they existed at the `v2.0.0` tag without modifying your working tree.",
    },
    {
      question:
        "The `-p` flag in `git grep` is described as showing 'function context'. What does it actually display alongside each match?",
      options: [
        "The line number and file name only, without the matched line",
        "The name of the enclosing function (or the nearest preceding function-like line) above each match",
        "The full file contents with the match highlighted",
        "The commit that last introduced the matching line",
      ],
      correctIndex: 1,
      explanation:
        "`git grep -p` (or `--show-function`) shows the name of the function in which each match occurs by displaying the nearest preceding line that looks like a function definition. This helps you understand which function contains the matching code without counting line numbers or scrolling.",
    },
    {
      question:
        "You want to find all files that contain `useEffect` but do NOT also contain `useCallback`. Which `git grep` invocation helps you identify files with `useEffect` for further manual filtering?",
      options: [
        "git grep -l useEffect | xargs git grep -L useCallback",
        "git grep useEffect --exclude=useCallback",
        "git grep -l useEffect --not useCallback",
        "git grep 'useEffect && !useCallback'",
      ],
      correctIndex: 0,
      explanation:
        "`git grep -l useEffect` lists files containing `useEffect`. Piping to `xargs git grep -L useCallback` filters that list to files that do NOT contain `useCallback` (`-L` prints only files with no match). This two-step pipeline is the idiomatic git grep approach since git grep has no built-in NOT operator.",
    },
    {
      question:
        "You run `git grep -i 'error' -- '*.log'` but get no results, even though you can see `.log` files in the working directory. What is the most likely reason?",
      options: [
        "git grep -i is incompatible with file path filters",
        "The `.log` files are listed in `.gitignore` or are not tracked by Git, so git grep ignores them",
        "git grep only searches binary files when a pathspec is provided",
        "The `-i` flag disables pathspec filtering",
      ],
      correctIndex: 1,
      explanation:
        "`git grep` only searches files that are tracked by Git (present in the index). If `.log` files are listed in `.gitignore` or have never been staged/committed, they are invisible to `git grep`. To search untracked files, you must use the system `grep` command instead.",
    },
  ],
};
