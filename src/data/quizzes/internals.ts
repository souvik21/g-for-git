import type { QuizQuestion } from '@/types';

export const internalsQuizzes: Record<string, QuizQuestion[]> = {

  // ─── Object Model ──────────────────────────────────────────────────────────
  "object-model": [
    {
      question: "You run `git hash-object -w hello.txt` and git prints `ce013625030ba8dba906f756967f9e9ca394464a`. What type of git object was created and where is it stored?",
      options: [
        "A commit object stored in .git/objects/ce/013625030ba8dba906f756967f9e9ca394464a",
        "A blob object stored in .git/objects/ce/013625030ba8dba906f756967f9e9ca394464a",
        "A tree object stored in .git/objects/ce/013625030ba8dba906f756967f9e9ca394464a",
        "A tag object stored in .git/objects/ce/013625030ba8dba906f756967f9e9ca394464a"
      ],
      correctIndex: 1,
      explanation: "`git hash-object` creates a blob object — the raw file content wrapped in a git object header. Git stores it under .git/objects/ using the first 2 hex characters as the directory name and the remaining 38 as the filename, enabling efficient filesystem lookup."
    },
    {
      question: "You run `git cat-file -t abc1234` and see `tree`. What does a tree object contain?",
      options: [
        "The diff between two commits, stored as unified diff format",
        "A list of mode, object type, SHA-1, and filename entries pointing to blobs and other trees",
        "The commit message, author, and a pointer to the parent commit",
        "The compressed contents of a single file in the working directory"
      ],
      correctIndex: 1,
      explanation: "A tree object is git's representation of a directory. Each entry records the file mode (100644 for regular files, 040000 for directories), the SHA-1 of the referenced blob or subtree, and the filename. Trees can nest other trees, forming a complete directory snapshot."
    },
    {
      question: "Two different files, `a.txt` and `b.txt`, have identical contents. After staging both, how many blob objects does git store?",
      options: [
        "Two blobs, one per file, because git tracks filenames inside blobs",
        "One blob, because git content-addresses objects and identical content yields the same SHA-1",
        "Zero blobs until you commit, because staging only updates the index",
        "Two blobs, because git stores each file independently regardless of content"
      ],
      correctIndex: 1,
      explanation: "Git objects are content-addressed: the SHA-1 is derived solely from the content (plus the object type/size header). Identical file contents produce the identical SHA-1, so git deduplicates them automatically — only one blob object exists in .git/objects/ for both files."
    },
    {
      question: "You run `git cat-file -p HEAD` and the output starts with `tree 4b825dc...`. What does this tell you?",
      options: [
        "The HEAD commit is empty — 4b825dc is git's well-known SHA for the empty tree",
        "HEAD points to a tree object directly, meaning the repo is in a detached HEAD state",
        "The commit object's first field is a pointer to the root tree snapshot for that commit",
        "The working directory currently matches the index but differs from HEAD"
      ],
      correctIndex: 2,
      explanation: "Every commit object begins with a `tree` field that points to the root tree object representing the full directory snapshot at the time of commit. The SHA `4b825dc642cb6eb9a060e54bf8d69288fbee4904` is indeed the empty tree, but the question states HEAD's tree begins with those characters — confirming the commit → tree relationship."
    },
    {
      question: "A colleague says 'git stores file renames by tracking the old and new paths.' Is this accurate?",
      options: [
        "Yes, git stores rename records as special delta objects between old and new blobs",
        "No — git stores snapshots, not diffs. Rename detection is computed at display time by comparing blob SHAs across trees",
        "Yes, the index records a rename flag whenever git mv is used",
        "No, git never detects renames; it always shows a deletion and an addition"
      ],
      correctIndex: 1,
      explanation: "Git's object model stores complete snapshots, not deltas or rename records. When you run `git diff` or `git log --follow`, git computes rename similarity by comparing blob contents across tree snapshots. The `git mv` command simply removes the old path and adds the new one in the index."
    },
    {
      question: "You want to inspect the raw content of a blob with SHA `deadbeef`. Which command prints its decompressed content?",
      options: [
        "git log --raw deadbeef",
        "git show --stat deadbeef",
        "git cat-file -p deadbeef",
        "git diff-tree deadbeef"
      ],
      correctIndex: 2,
      explanation: "`git cat-file -p <object>` pretty-prints the decompressed, decoded content of any git object — blob, tree, commit, or tag. For a blob it outputs the raw file content; for a tree it formats each entry as mode, type, hash, and name."
    },
    {
      question: "After `git tag -a v1.0 -m 'Release'`, running `git cat-file -t v1.0` returns `tag`. What distinguishes an annotated tag object from a lightweight tag?",
      options: [
        "An annotated tag object stores its own SHA-1, tagger identity, date, and message; a lightweight tag is just a ref file containing a commit SHA",
        "An annotated tag object points to a tree; a lightweight tag points to a commit",
        "Annotated tags are stored in .git/packed-refs while lightweight tags are in .git/refs/tags",
        "There is no difference in object storage; the annotation is only visible in git log output"
      ],
      correctIndex: 0,
      explanation: "An annotated tag is a first-class git object (type `tag`) that records the tagger's name, email, date, and a message, plus a pointer to the tagged object (usually a commit). A lightweight tag is simply a file in .git/refs/tags/ whose content is a commit SHA — no separate object is created."
    },
    {
      question: "You notice that `git count-objects` reports 0 loose objects after a fresh clone. Why?",
      options: [
        "The remote stripped all objects before sending them over the network",
        "Cloning always runs `git gc` on the client, converting all loose objects to a pack file",
        "Objects transferred during a clone are received directly as a pack file, not as individual loose objects",
        "The clone operation compresses objects into a single blob stored in .git/FETCH_HEAD"
      ],
      correctIndex: 2,
      explanation: "During `git clone`, the server sends a packfile over the wire. The client stores this packfile in .git/objects/pack/ as-is, so there are no loose objects immediately after cloning. Loose objects accumulate later as you make local commits before `git gc` repacks them."
    },
    {
      question: "You corrupt a blob by editing a file in .git/objects/. Running `git fsck` reports 'hash mismatch'. Why can git detect this?",
      options: [
        "Git stores a separate checksum file for every object alongside it",
        "The object's SHA-1 is derived from its content, so any change makes the content no longer match the stored SHA-1",
        "Git keeps a manifest of all object sizes in .git/info/packs and detects size changes",
        "The object stores a timestamp, and git compares it against the filesystem mtime"
      ],
      correctIndex: 1,
      explanation: "Git's content-addressable storage is its own integrity mechanism: the filename (SHA-1) is computed from the content. `git fsck` re-computes the SHA-1 of every object's decompressed content and compares it to the stored filename. Any corruption causes a mismatch, which fsck reports as an error."
    },
    {
      question: "You run `git write-tree` with a clean index and get SHA `e69de29b...`. What is significant about this hash?",
      options: [
        "It is the SHA of the empty blob — the index has files but they are all empty",
        "It is the SHA of the empty tree — the index has no entries, producing a tree with no files",
        "It is an error hash indicating that git write-tree failed silently",
        "It is the SHA of the root commit of the repository"
      ],
      correctIndex: 1,
      explanation: "The SHA `4b825dc642cb6eb9a060e54bf8d69288fbee4904` is the well-known empty tree hash. `e69de29bb2d1d6434b8b29ae775ad8c2e48c5391` is the empty blob. An empty index (no staged files) produces an empty tree when written. These stable hashes are useful as base references in commands like `git diff 4b825dc`."
    }
  ],

  // ─── Commit Anatomy ────────────────────────────────────────────────────────
  "commit-anatomy": [
    {
      question: "You run `git cat-file -p HEAD` and see `author Jane Doe <jane@example.com> 1700000000 +0530` and `committer Bot <ci@example.com> 1700003600 +0000`. What scenario produces different author and committer?",
      options: [
        "The commit was created with `git commit --amend`, which always splits author and committer",
        "Jane authored the patch and submitted it; a CI bot applied it with `git am`, preserving Jane's authorship while recording the bot as committer",
        "The timezone fields are different, which git treats as separate identities",
        "The author line is set by the remote server during a push; committer is always the local user"
      ],
      correctIndex: 1,
      explanation: "Author records who wrote the change; committer records who applied it to the repository. This separation is common in patch-based workflows: a contributor emails a patch, a maintainer applies it with `git am`, and the commit preserves the contributor's author identity while recording the maintainer (or a bot) as committer."
    },
    {
      question: "A commit object has no `parent` line. What does this indicate?",
      options: [
        "The commit's parent was garbage collected and the reference was removed",
        "It is a root commit — the first commit in the repository with no predecessor",
        "The commit was created with `git commit --orphan` and its parent was intentionally detached",
        "The commit is a merge commit; merge commits omit the parent field and use a separate merges field"
      ],
      correctIndex: 1,
      explanation: "A commit with no `parent` line is a root commit — the initial commit in a repository or a new orphan branch. Most repositories have exactly one root commit, but `git checkout --orphan` creates additional root commits that share no ancestry with other branches."
    },
    {
      question: "You run `git show HEAD` and notice the commit has two `parent` lines. What type of commit is this?",
      options: [
        "An amended commit, which stores both the old and new parent for rollback purposes",
        "A merge commit — it records both branches being joined as parents",
        "A rebase commit, which always carries two parents to track the rebase source",
        "A tagged commit — annotated tags add a second parent pointer to the tag object"
      ],
      correctIndex: 1,
      explanation: "A merge commit has two or more `parent` lines in its commit object — one for each branch being merged. The first parent is conventionally the branch you merged into; the second is the branch you merged from. Octopus merges (three or more branches) produce a commit with three or more parent lines."
    },
    {
      question: "You amend the last commit with `git commit --amend`. The original commit had SHA `abc1234`. What happens to that SHA?",
      options: [
        "The SHA is reused because amend modifies the object in place",
        "A new commit object is created with a new SHA; the original object still exists in .git/objects/ until garbage collected",
        "The original SHA is deleted immediately from the object store to prevent confusion",
        "The original SHA is recorded in .git/ORIG_HEAD so amend can be reversed"
      ],
      correctIndex: 1,
      explanation: "Amending creates an entirely new commit object with new content (changed message, tree, or metadata), resulting in a new SHA-1. The old commit object `abc1234` remains in the object store and is still referenced by `ORIG_HEAD`. Git's garbage collector eventually removes unreachable objects after the configured expiry period."
    },
    {
      question: "You need to set a specific authorship date for a cherry-picked commit to match when the fix was originally written. Which command achieves this?",
      options: [
        "git cherry-pick --signoff <sha>",
        "git cherry-pick --date='2024-01-15T10:00:00' <sha>",
        "GIT_AUTHOR_DATE='2024-01-15T10:00:00' git cherry-pick <sha>",
        "git cherry-pick --author-date='2024-01-15T10:00:00' <sha>"
      ],
      correctIndex: 2,
      explanation: "The environment variables `GIT_AUTHOR_DATE` and `GIT_AUTHOR_NAME`/`GIT_AUTHOR_EMAIL` override the author metadata used when creating a commit. Setting `GIT_AUTHOR_DATE` before cherry-pick causes the resulting commit to record your specified date as the author date while the committer date remains now."
    },
    {
      question: "A commit object's `tree` field points to SHA `f3a9b2c`. You then make a new commit that changes only one file deep in a subdirectory. How many new tree objects does git create?",
      options: [
        "One — git only creates a new tree for the directory containing the changed file",
        "Zero — git reuses all existing trees and only creates a new blob",
        "One new tree per directory level from the changed file up to the root",
        "All trees in the repository are recreated to maintain consistency"
      ],
      correctIndex: 2,
      explanation: "Git tree objects are immutable and content-addressed. When a file changes, git creates a new blob, then a new tree for its parent directory, then a new tree for that directory's parent, and so on up to the root. Only the trees along the path from root to the changed file are recreated; sibling subtrees are reused by reference."
    },
    {
      question: "You run `git log --format='%T %P %ae'` on a commit. What do the format placeholders %T, %P, and %ae represent?",
      options: [
        "%T = tag SHA, %P = parent branch name, %ae = author email",
        "%T = root tree SHA, %P = parent commit SHA(s), %ae = author email",
        "%T = tree diff hash, %P = patch ID, %ae = author entry (full line)",
        "%T = timestamp, %P = patch count, %ae = committer email"
      ],
      correctIndex: 1,
      explanation: "In git's pretty-format: `%T` is the SHA-1 of the root tree object, `%P` is the full SHA-1 of parent commits (space-separated for merges), and `%ae` is the author email. These correspond directly to fields stored in the raw commit object, making `--format` output useful for scripting and auditing."
    },
    {
      question: "You want to verify that a commit message was not tampered with after signing. You run `git verify-commit HEAD`. What mechanism does git use to detect tampering?",
      options: [
        "Git re-runs the test suite for that commit and checks the result matches the stored status",
        "Git compares the commit's tree SHA against the remote's copy of the same commit",
        "GPG/SSH signature verification: the signature covers the entire commit object content, so any change invalidates the signature",
        "Git checks the commit timestamp against the server's clock to detect backdating"
      ],
      correctIndex: 2,
      explanation: "When you sign a commit with `git commit -S`, git passes the raw commit object bytes to GPG (or SSH), producing a signature stored in the commit. `git verify-commit` re-verifies that signature against the current commit object content. Any modification — even a single byte of the message, tree pointer, or metadata — produces a different byte sequence that fails signature verification."
    },
    {
      question: "After rebasing 5 commits, `git log` shows all 5 with new SHAs even though the diffs are identical. Why?",
      options: [
        "Rebase compresses commits, which changes their SHA as a side-effect",
        "The rebase algorithm intentionally randomizes SHAs to prevent conflicts",
        "New commit objects are created with updated parent pointers and potentially new timestamps, changing the SHA even if the diff is the same",
        "Git reruns the diff algorithm during rebase and produces slightly different patches that change the SHA"
      ],
      correctIndex: 2,
      explanation: "A commit's SHA-1 is derived from all its fields: the tree, parent(s), author, committer, timestamp, and message. Rebase creates new commit objects with updated parent pointers (and usually new committer timestamps), so the SHA-1 changes even when the patch content is byte-for-byte identical."
    },
    {
      question: "You run `git cat-file -p <commit-sha>` and see `encoding utf-8` as a field. When does git add this line to a commit object?",
      options: [
        "Always — all commit objects include the encoding field set to utf-8 by default",
        "Only when the commit message contains non-ASCII characters and the encoding is not UTF-8",
        "Only when `git config commit.encoding` is explicitly set to a non-default value",
        "When the commit was created on a Windows system where the default encoding is cp1252"
      ],
      correctIndex: 1,
      explanation: "Git assumes commit messages are UTF-8 and omits the encoding header for UTF-8 content. The `encoding` field is only written when the commit message uses a different character encoding (e.g., ISO-8859-1 or Shift-JIS). Setting `i18n.commitEncoding` in your git config causes git to record the encoding in commit objects."
    }
  ],

  // ─── Refs and HEAD ─────────────────────────────────────────────────────────
  "refs-and-head": [
    {
      question: "You run `cat .git/HEAD` and see `ref: refs/heads/main`. You then run `git checkout abc1234`. What does `cat .git/HEAD` show now?",
      options: [
        "ref: refs/heads/abc1234",
        "ref: refs/detached/abc1234",
        "abc1234 (the full 40-character SHA-1 of the commit)",
        "The content is unchanged — git never modifies .git/HEAD during checkout"
      ],
      correctIndex: 2,
      explanation: "When you check out a commit SHA directly (not a branch name), git enters detached HEAD state. It writes the full commit SHA directly into .git/HEAD instead of a symbolic reference. This means HEAD points to a commit object, not a branch ref, so new commits won't advance any branch."
    },
    {
      question: "You create a new branch with `git branch feature`. Where does git store this new ref?",
      options: [
        "Inside the .git/index file alongside the staged files",
        "In .git/refs/heads/feature as a file containing the current commit SHA",
        "In .git/FETCH_HEAD as a new entry",
        "In .git/packed-refs only — git no longer uses individual ref files"
      ],
      correctIndex: 1,
      explanation: "Git stores local branch refs as individual files under .git/refs/heads/. The file .git/refs/heads/feature contains the 40-character SHA-1 of the commit the branch points to. Git can also consolidate refs into .git/packed-refs for performance, but the loose file format remains the primary mechanism for newly created refs."
    },
    {
      question: "After detaching HEAD and making 3 commits, you run `git checkout main`. What happens to those 3 commits?",
      options: [
        "They are immediately deleted from the object store",
        "They are automatically merged into main",
        "They become unreachable (no ref points to them) but remain in the object store until `git gc` removes them",
        "They are saved automatically to a new branch called detached-HEAD"
      ],
      correctIndex: 2,
      explanation: "Commits made in detached HEAD state are not referenced by any branch. After checking out a branch, those commits become unreachable — no ref points to them. Git's garbage collector will prune unreachable objects after the reflog expiry period (default 30 days for unreachable objects), giving you a window to recover them with `git reflog`."
    },
    {
      question: "You want to find the SHA-1 a remote tracking branch points to without connecting to the network. Where does git store this information locally?",
      options: [
        "In .git/refs/remotes/<remote>/<branch> or .git/packed-refs",
        "In .git/FETCH_HEAD only — remote refs are not stored persistently",
        "In .git/config under the [branch] section for each remote-tracking branch",
        "In .git/objects/ as a special ref object type"
      ],
      correctIndex: 0,
      explanation: "Remote-tracking refs are stored in .git/refs/remotes/<remote>/<branch> (or consolidated into .git/packed-refs). They are updated every time you fetch or pull from the remote. These local copies let you inspect, diff, and merge against remote branches without a network connection."
    },
    {
      question: "You run `git symbolic-ref HEAD`. The command exits with an error: `fatal: ref HEAD is not a symbolic ref`. What state is git in?",
      options: [
        "The repository is corrupted and HEAD needs to be manually repaired",
        "HEAD is in detached state — it contains a direct SHA-1, not a ref: pointer",
        "The repository was created with `--bare` and symbolic refs are not supported",
        "The HEAD file is empty, indicating a freshly initialized repository with no commits"
      ],
      correctIndex: 1,
      explanation: "`git symbolic-ref HEAD` reads HEAD only if it contains a symbolic reference (`ref: refs/heads/...`). In detached HEAD state, the file contains a raw SHA-1 hash, which is not a symbolic ref. The command exits with a non-zero status in this case, which is useful for scripting to detect detached HEAD."
    },
    {
      question: "You run `git update-ref refs/heads/main abc1234`. What is the effect of this plumbing command?",
      options: [
        "It creates a new commit on main with the tree from abc1234",
        "It moves the main branch pointer to point at commit abc1234, equivalent to `git reset --hard abc1234` while on main",
        "It adds abc1234 as a second parent of the current main branch tip",
        "It creates a symbolic reference from main to abc1234"
      ],
      correctIndex: 1,
      explanation: "`git update-ref` is the low-level command for safely writing a ref. `git update-ref refs/heads/main abc1234` updates the main branch file to contain the SHA abc1234, effectively moving the branch pointer. Git uses this internally for branch moves, merges, and resets."
    },
    {
      question: "You push a branch to a remote. The remote rejects the push with `[rejected] main -> main (non-fast-forward)`. What does this mean about the remote ref?",
      options: [
        "The remote's main ref points to a commit that is not an ancestor of your local main",
        "The remote branch is protected and requires a pull request",
        "Your local commit has the same SHA as the remote, so there is nothing to push",
        "The remote's ref file is locked by another process"
      ],
      correctIndex: 0,
      explanation: "A non-fast-forward rejection means the remote's branch tip is not an ancestor of your local branch tip — the histories have diverged. Git refuses to overwrite the remote ref because doing so would discard commits on the remote. You need to fetch, integrate the remote's changes (merge or rebase), then push again."
    },
    {
      question: "You run `git show-ref --heads` and see both loose refs in .git/refs/heads/ and entries from .git/packed-refs. When does git write a ref to packed-refs instead of a loose file?",
      options: [
        "When the ref is for a remote branch — remotes always use packed-refs",
        "`git pack-refs` or `git gc` consolidates many loose refs into packed-refs to reduce filesystem overhead",
        "When the ref points to an annotated tag rather than a commit",
        "Whenever git cannot write to .git/refs/heads/ due to a permissions error"
      ],
      correctIndex: 1,
      explanation: "`git pack-refs --all` (called internally by `git gc`) consolidates loose ref files into the single .git/packed-refs file. This reduces the number of filesystem entries, which matters in repositories with thousands of branches or tags. Git checks packed-refs as a fallback after looking for a loose ref file."
    },
    {
      question: "You want a ref that always points to 'the commit two before HEAD'. You try to set this as a permanent alias. Which feature enables this?",
      options: [
        "You cannot store a relative ref expression permanently; you must use a static SHA",
        "A symbolic ref — `git symbolic-ref refs/custom/prev2 HEAD~2`",
        "Grafts in .git/info/grafts allow relative commit references",
        "You store the expression `HEAD~2` in a file under .git/refs/custom/ and git evaluates it lazily"
      ],
      correctIndex: 0,
      explanation: "Symbolic refs store references to other refs (e.g., `ref: refs/heads/main`), not expressions. Relative expressions like `HEAD~2` are resolved at the time a command runs — they cannot be stored as a symbolic ref that stays 'two before HEAD' as HEAD moves. You would need a script or alias to compute and update the SHA each time."
    },
    {
      question: "You run `git reflog show main` and see a dozen entries. Your teammate says reflog is 'like a local audit log of ref movements'. Which event does NOT appear in the reflog?",
      options: [
        "A commit that moved main forward",
        "A `git reset --hard` that moved main backward",
        "A push of main to a remote repository",
        "A rebase that rewrote commits on main"
      ],
      correctIndex: 2,
      explanation: "The reflog is a purely local record of how refs have moved in your repository. Pushing to a remote updates the remote's refs, not your local reflog. The remote maintains its own reflog. Operations that modify your local ref — commits, resets, merges, rebases, and branch checkouts — all produce reflog entries."
    }
  ],

  // ─── Index Internals ───────────────────────────────────────────────────────
  "index-internals": [
    {
      question: "You run `git ls-files --stage` and see three entries for `src/config.js` with stage numbers 1, 2, and 3. What caused this?",
      options: [
        "The file was staged three times with different `git add` calls",
        "A merge conflict — stage 1 is the common ancestor (base), stage 2 is the current branch (ours), stage 3 is the incoming branch (theirs)",
        "The file is tracked in three different branches simultaneously",
        "The index is corrupted and the file needs to be removed and re-added"
      ],
      correctIndex: 1,
      explanation: "During a merge conflict, git populates the index with three versions of the conflicting file. Stage 1 is the merge base (common ancestor), stage 2 is HEAD (your version), and stage 3 is the incoming commit (their version). Stage 0 is used for non-conflicting files. Resolving the conflict and staging the file replaces all three entries with a single stage-0 entry."
    },
    {
      question: "You run `git add file.txt` but the file's content hasn't changed since the last commit. Does git create a new blob object?",
      options: [
        "Yes — git always creates a new blob on every `git add` regardless of content",
        "No — git compares the file's stat data and content hash; identical content produces the same SHA-1, and the existing blob is reused",
        "No — `git add` on an unchanged file is a no-op; git ignores the command entirely",
        "Yes, but the duplicate blob is immediately deduplicated by an internal garbage collector"
      ],
      correctIndex: 1,
      explanation: "git add first checks the index's cached stat information (mtime, inode, etc.) to detect changes cheaply. If a change is detected, it hashes the file content; if the hash matches an existing object, no new blob is written — the index entry is simply updated to point to the existing blob. Identical content is automatically deduplicated."
    },
    {
      question: "You're resolving a merge conflict and want to see exactly what the common ancestor version of `api.py` looked like. Which command extracts stage 1 of that file?",
      options: [
        "git show MERGE_HEAD:api.py",
        "git checkout --ours api.py",
        "git show :1:api.py",
        "git diff --base api.py"
      ],
      correctIndex: 2,
      explanation: "The syntax `:N:path` addresses a specific stage in the index. `:1:api.py` gives the base (common ancestor), `:2:api.py` gives your version (ours), and `:3:api.py` gives the incoming version (theirs). You can pipe this to a file or use `git checkout --stage=1 api.py` to restore stage 1 into the working tree."
    },
    {
      question: "You run `git rm --cached sensitive.log`. What is the effect on the index and the working tree?",
      options: [
        "The file is deleted from both the index and the working tree",
        "The file is removed from the index only; the working tree copy is left untouched",
        "The file is moved to a staging area for deletion; it will be deleted on next commit",
        "The file is added to .gitignore automatically to prevent re-staging"
      ],
      correctIndex: 1,
      explanation: "`git rm --cached` removes the file from the index (staging area) without touching the working tree copy. After committing, the file will be untracked. This is the standard way to stop tracking a file that was accidentally committed — you can then add it to .gitignore to prevent it from being staged again."
    },
    {
      question: "You run `git diff` with no arguments and see changes. You then run `git diff --cached` and see different changes. What is the distinction?",
      options: [
        "`git diff` shows unstaged changes (working tree vs. index); `git diff --cached` shows staged changes (index vs. HEAD commit)",
        "`git diff` shows committed changes; `git diff --cached` shows uncommitted changes",
        "`git diff` compares the current branch to main; `git diff --cached` compares to the remote",
        "They show identical output; `--cached` is deprecated and equals the default behavior"
      ],
      correctIndex: 0,
      explanation: "`git diff` (no arguments) compares the working tree against the index — showing what you've modified but not yet staged. `git diff --cached` (alias: `--staged`) compares the index against the last commit — showing what will go into the next commit. Together they give a full picture of your in-progress changes."
    },
    {
      question: "You accidentally run `git add .` and stage a 500MB binary file. Without committing, how do you un-stage it while keeping the file in your working tree?",
      options: [
        "git reset HEAD <file> or git restore --staged <file>",
        "git checkout -- <file>",
        "git rm --cached <file> followed by git stash",
        "git revert HEAD -- <file>"
      ],
      correctIndex: 0,
      explanation: "`git restore --staged <file>` (or the older `git reset HEAD <file>`) removes the file from the index without changing the working tree copy. This unstages the file so it won't be included in the next commit, but leaves the 500MB binary on disk unchanged."
    },
    {
      question: "After running `git stash`, you notice the stash saves both your staged and unstaged changes. Where does git stash store the index state?",
      options: [
        "In a temporary branch called refs/stash-index",
        "In a commit object referenced by refs/stash, with the index state stored as a second parent commit",
        "In .git/stash as a binary file separate from the object store",
        "In the packed-refs file as a special stash entry type"
      ],
      correctIndex: 1,
      explanation: "git stash creates commit objects to preserve state. It creates one commit for the working tree changes and another for the index state, linking them: the stash commit's first parent is HEAD, its second parent is the index-state commit, and (optionally) its third parent captures untracked files. All of these are stored as normal git objects."
    },
    {
      question: "You run `git update-index --assume-unchanged config/local.yml`. Later you modify the file and run `git status`. What does git report?",
      options: [
        "The file shows as modified because git always checks all tracked files",
        "The file does not appear as modified — git skips its change check due to the assume-unchanged flag",
        "The file is automatically added to .gitignore",
        "git status exits with an error because the assume-unchanged flag is invalid for tracked files"
      ],
      correctIndex: 1,
      explanation: "`--assume-unchanged` sets a flag in the index entry that tells git to skip checking the file for changes. This is a performance optimization for large repositories where certain files change often on disk but should not be committed (e.g., local config overrides). The flag is local-only and not shared with the remote."
    },
    {
      question: "You have a repo with 10,000 files. `git status` is slow. Running `git update-index --untracked-cache` speeds it up. What does untracked cache do?",
      options: [
        "It precomputes SHA-1 hashes for all files and stores them in the index",
        "It caches the mtime of directories to detect when untracked file lists are stale, avoiding recursive directory traversal on every `git status`",
        "It moves all untracked files to a separate index file for faster lookup",
        "It compresses the index file to reduce I/O time during status checks"
      ],
      correctIndex: 1,
      explanation: "The untracked cache stores the mtime of each directory alongside the list of untracked files found in it. On subsequent `git status` calls, if a directory's mtime hasn't changed, git skips rescanning it. This dramatically reduces the number of filesystem stat calls in large working trees, making status much faster."
    },
    {
      question: "You run `git ls-files --others --exclude-standard` and see `build/output.bin` even though `.gitignore` contains `build/`. Why might this happen?",
      options: [
        "The `--others` flag bypasses .gitignore rules entirely",
        "`build/output.bin` was previously tracked and `git rm --cached` was not run, so it still appears",
        "`build/` in .gitignore matches only the directory entry, not files within it, when the directory was already tracked before the rule was added",
        "The `--exclude-standard` flag only applies to global ignore rules, not per-repo .gitignore"
      ],
      correctIndex: 2,
      explanation: "If `build/output.bin` was committed and tracked before `build/` was added to .gitignore, git continues tracking it — .gitignore does not un-track already-tracked files. You need `git rm --cached build/output.bin` to remove it from tracking. Only then will the .gitignore rule suppress it from `git status` and `ls-files --others`."
    }
  ],

  // ─── Packfiles ─────────────────────────────────────────────────────────────
  "packfiles": [
    {
      question: "After thousands of commits, `git count-objects -v` shows 50,000 loose objects. Running `git gc` drops this to a handful of pack files. What does `git gc` actually do during this process?",
      options: [
        "It deletes all loose objects and rewrites the entire history into a single commit",
        "It runs git pack-objects to bundle loose objects into pack files, creates pack indexes, and removes the original loose object files",
        "It compresses the .git directory into a tar archive and replaces it",
        "It pushes all loose objects to the remote for storage and deletes local copies"
      ],
      correctIndex: 1,
      explanation: "`git gc` (garbage collect) calls `git pack-objects` to collect loose objects into one or more .pack files, generates corresponding .idx index files for fast object lookup, writes the pack to .git/objects/pack/, and then removes the now-redundant loose object files. It also expires old reflog entries and removes unreachable objects."
    },
    {
      question: "You inspect a pack file and find that a 1MB file is stored as a small delta against an earlier version. How does git's delta compression work in pack files?",
      options: [
        "Git stores each version as a complete zlib-compressed copy; there is no delta compression in git",
        "Git represents newer objects as a base object plus a sequence of copy/insert instructions (deltas) against a similar earlier object",
        "Git uses binary diffing between consecutive commits and stores only the XOR of changed bytes",
        "Git applies gzip compression across all objects and groups similar ones into a single stream"
      ],
      correctIndex: 1,
      explanation: "Pack file delta compression works by finding objects with similar content, choosing one as the base, and storing the other as a series of COPY (copy bytes from base) and INSERT (insert literal bytes) instructions. Git can chain multiple deltas. A 1MB text file that changes by 10 bytes might be stored as a tiny delta, massively reducing pack file size."
    },
    {
      question: "You run `git verify-pack -v .git/objects/pack/pack-abc.idx` and see some objects listed as `OFS_DELTA` and others as `REF_DELTA`. What is the difference?",
      options: [
        "OFS_DELTA refers to deltas against objects in other pack files; REF_DELTA refers to deltas within the same pack",
        "OFS_DELTA refers to the delta base by offset within the same pack file; REF_DELTA refers to the delta base by SHA-1, which may be in another pack or loose",
        "OFS_DELTA is used for blobs; REF_DELTA is used for tree and commit objects",
        "There is no meaningful difference — they are two names for the same delta format"
      ],
      correctIndex: 1,
      explanation: "OFS_DELTA stores the delta base as a negative byte offset within the same pack file, enabling fast sequential access without SHA-1 lookup. REF_DELTA stores the base as a full SHA-1 reference, which can point to any object (in any pack or loose). OFS_DELTA is more efficient but requires both objects to be in the same pack."
    },
    {
      question: "You clone a large repository and notice a .idx file alongside each .pack file in .git/objects/pack/. What is the purpose of the .idx file?",
      options: [
        "It stores the pack file's delta base references for reconstruction during checkout",
        "It is a sorted SHA-1 index enabling O(log n) binary search to locate any object's offset within the corresponding .pack file",
        "It records the order in which objects were added to the pack for replay during `git bisect`",
        "It stores commit metadata separately from blob data to speed up `git log`"
      ],
      correctIndex: 1,
      explanation: "A pack index (.idx) file contains a sorted list of SHA-1 hashes paired with their byte offsets within the .pack file. When git needs an object, it binary-searches the .idx for the SHA-1, retrieves the offset, and seeks directly to that position in the .pack file. Without the .idx, git would have to scan the entire pack sequentially."
    },
    {
      question: "You run `git repack -a -d --depth=50 --window=250` on a large repository. What do `--depth` and `--window` control?",
      options: [
        "--depth controls the maximum number of commits to include; --window controls the pack file size limit",
        "--depth limits delta chain length (how many deltas deep before a full copy); --window controls how many objects git considers as potential delta bases",
        "--depth controls directory depth for tree objects; --window sets the zlib compression window size",
        "--depth and --window are synonyms for the same compression setting with different priorities"
      ],
      correctIndex: 1,
      explanation: "`--window=N` makes git compare each object against the N most recently seen objects to find the best delta base, improving compression at the cost of time. `--depth=N` limits how deep delta chains can be — a high delta chain improves compression but slows down object reconstruction since all deltas must be applied in sequence."
    },
    {
      question: "You run `git count-objects -v` and see `size-pack: 2048`. What unit is this in, and what does it represent?",
      options: [
        "Bytes — total size of all loose object files",
        "Kilobytes — total disk space used by all .pack files",
        "Megabytes — total repository size including the working tree",
        "Kilobytes — total size of the pack index files only"
      ],
      correctIndex: 1,
      explanation: "`git count-objects -v` reports `size-pack` in kilobytes, representing the total on-disk size of all .pack files. Other fields include `count` (loose objects), `size` (loose object KBs), `in-pack` (objects inside pack files), and `packs` (number of pack files). This gives you a breakdown of your .git/objects/ storage usage."
    },
    {
      question: "A developer pushes a 100MB binary file to the repo, then immediately removes it in the next commit. The repository still appears large after `git gc`. Why?",
      options: [
        "git gc never removes objects that are referenced by any commit, even in history",
        "The 100MB blob is still referenced by the first commit's tree object in history, so it is reachable and not pruned",
        "git gc has a minimum size threshold and does not remove objects smaller than 500MB",
        "The blob is referenced by the packed-refs file and cannot be pruned until packed-refs is cleared"
      ],
      correctIndex: 1,
      explanation: "git gc only removes objects that are completely unreachable — not referenced by any commit, tag, ref, reflog, or stash. Since the 100MB blob is part of a committed tree in history, it is reachable and will never be pruned by gc. To truly remove it, you must rewrite history with tools like `git filter-repo` and force-push."
    },
    {
      question: "After running `git bundle create repo.bundle --all`, what does the bundle file contain and how is it used?",
      options: [
        "A tar archive of the working directory at HEAD; used with `tar xf repo.bundle`",
        "A self-contained pack file plus ref advertisements; used with `git clone repo.bundle` or `git fetch repo.bundle`",
        "A compressed backup of .git/config and .gitignore; used to restore settings on a new machine",
        "A binary diff of all commits; used with `git apply repo.bundle`"
      ],
      correctIndex: 1,
      explanation: "A git bundle is a single file that contains a pack file and a list of refs, formatted to act as a portable git remote. You can clone from it (`git clone repo.bundle`), fetch from it, or use it as a transport for air-gapped systems. `--all` includes all refs (branches, tags) so the bundle is a complete snapshot."
    },
    {
      question: "You run `git gc --aggressive`. How does this differ from a regular `git gc`?",
      options: [
        "It deletes unreachable objects immediately without waiting for reflog expiry",
        "It uses larger --window and --depth values for repacking, producing smaller packs at the cost of significantly more CPU time",
        "It force-pushes packed objects to the remote for offsite storage",
        "It is identical to `git gc` — `--aggressive` is a no-op flag kept for backward compatibility"
      ],
      correctIndex: 1,
      explanation: "`git gc --aggressive` runs `git repack` with larger `--window` and `--depth` values (250 and 250 by default, vs 10 and 50 for regular gc), spending much more CPU time finding better delta bases. The resulting pack files can be significantly smaller. The tradeoff is that `--aggressive` can take many times longer than regular gc."
    },
    {
      question: "You have a shallow clone created with `--depth 1`. Running `git log` shows only one commit. After running `git fetch --unshallow`, what changes?",
      options: [
        "Git downloads all missing commits and objects, converting the shallow clone into a full clone",
        "Git re-fetches only the latest commit to refresh the shallow boundary",
        "Git creates a new branch pointing to the deep history without modifying the current branch",
        "`--unshallow` is not a valid git fetch flag; you must use `git fetch --depth=999999`"
      ],
      correctIndex: 0,
      explanation: "A shallow clone stores a `.git/shallow` file listing commits treated as roots (their parent links are severed). `git fetch --unshallow` removes those artificial boundaries, downloads all missing ancestor commits and their trees/blobs from the remote, and updates the object store to a full history. The `.git/shallow` file is removed or emptied."
    }
  ],

  // ─── Plumbing Commands ─────────────────────────────────────────────────────
  "plumbing-commands": [
    {
      question: "You want to create a git blob from stdin without touching any files on disk. Which command achieves this?",
      options: [
        "git add --stdin",
        "echo 'content' | git hash-object --stdin -w",
        "git write-tree --stdin",
        "git commit-tree --stdin -m 'msg'"
      ],
      correctIndex: 1,
      explanation: "`git hash-object --stdin -w` reads content from standard input, wraps it in a git blob object header, computes the SHA-1, writes it to the object store (the `-w` flag), and prints the SHA. Without `-w`, it only computes and prints the hash without writing. This is the lowest-level way to insert content into git's object store."
    },
    {
      question: "You manually build a commit using plumbing commands. After `git write-tree` outputs `<tree-sha>`, which command creates the commit object?",
      options: [
        "git commit --tree <tree-sha>",
        "git mktree <tree-sha>",
        "git commit-tree <tree-sha> -m 'message'",
        "git update-ref HEAD <tree-sha>"
      ],
      correctIndex: 2,
      explanation: "`git commit-tree <tree-sha> -m 'message'` creates a commit object pointing to the given tree. You can add parent commits with `-p <parent-sha>`. It prints the new commit's SHA to stdout. This is how `git commit` works internally — it writes the tree first, then calls commit-tree, then updates the branch ref."
    },
    {
      question: "You run `git cat-file --batch-check --batch-all-objects` and pipe the output to `wc -l`. What does the line count represent?",
      options: [
        "The number of commits in the repository",
        "The total number of files in the working tree",
        "The total number of objects (blobs, trees, commits, tags) in the object store",
        "The number of pack files in .git/objects/pack/"
      ],
      correctIndex: 2,
      explanation: "`--batch-all-objects` instructs `git cat-file` to enumerate every object in the repository's object store — loose and packed. Each line represents one object with its SHA, type, and size. Counting lines gives the total object count, which is useful for auditing repository size or scripting bulk object processing."
    },
    {
      question: "You want to create a tree object from the current index state. Which plumbing command produces the tree SHA without creating a commit?",
      options: [
        "git read-tree HEAD",
        "git write-tree",
        "git mktree",
        "git update-index --write-tree"
      ],
      correctIndex: 1,
      explanation: "`git write-tree` takes the current index state and writes it as a tree object to the object store, printing the resulting SHA. This is a snapshot of what would become the root tree of a commit. It is idempotent: running it twice with the same index produces the same SHA."
    },
    {
      question: "You need to add a file to the index without using `git add`, for scripting purposes. Which plumbing command updates the index directly?",
      options: [
        "git update-index --add --cacheinfo <mode>,<sha>,<path>",
        "git index-pack --add <sha> <path>",
        "git write-index --add <path> <sha>",
        "git stage --plumbing <mode> <sha> <path>"
      ],
      correctIndex: 0,
      explanation: "`git update-index --add --cacheinfo <mode>,<sha>,<path>` inserts an entry directly into the index with the given file mode, blob SHA, and path — without reading from the filesystem. This is useful for scripting or building commit pipelines where you want to stage virtual or pre-computed content."
    },
    {
      question: "You run `git read-tree <tree-sha>` in a script. What does this do to the index?",
      options: [
        "It reads the tree and prints its contents to stdout without modifying the index",
        "It replaces the current index with the contents of the specified tree object",
        "It merges the specified tree into the current index using a 3-way merge",
        "It creates a new branch pointing to the tree SHA"
      ],
      correctIndex: 1,
      explanation: "`git read-tree <tree-sha>` loads the specified tree into the index, replacing its current contents. This is the inverse of `git write-tree`. It is used internally by `git checkout` to populate the index from a commit's tree before updating the working tree. With `-m`, it performs a 3-way merge in the index."
    },
    {
      question: "You want to build a complete commit pipeline using only plumbing commands. Put the following in the correct order: `git commit-tree`, `git hash-object -w`, `git write-tree`, `git update-ref`.",
      options: [
        "git hash-object -w → git write-tree → git commit-tree → git update-ref",
        "git write-tree → git hash-object -w → git commit-tree → git update-ref",
        "git commit-tree → git write-tree → git hash-object -w → git update-ref",
        "git update-ref → git hash-object -w → git write-tree → git commit-tree"
      ],
      correctIndex: 0,
      explanation: "The correct pipeline is: (1) `git hash-object -w` to create blob objects from file content, (2) `git update-index` to populate the index (not listed here), (3) `git write-tree` to snapshot the index as a tree object, (4) `git commit-tree` to wrap the tree in a commit with a message and parent, and (5) `git update-ref` to move a branch pointer to the new commit."
    },
    {
      question: "You run `git diff-tree --no-commit-id -r HEAD` instead of `git show HEAD`. What is the advantage of the plumbing version?",
      options: [
        "It includes the commit message in a machine-parseable format",
        "It outputs a stable, easily-parseable format with NUL-delimited fields, better suited for scripting than `git show`'s human-readable output",
        "It runs significantly faster because it skips the delta decompression step",
        "It can diff trees from different repositories in a single command"
      ],
      correctIndex: 1,
      explanation: "Plumbing commands like `git diff-tree` output in a stable, script-friendly format. With `-r` (recursive), it lists each changed file with its old and new SHA-1, mode, and status character (A/M/D). Unlike `git show`, the output format doesn't change between git versions and doesn't include human-friendly headers, making it reliable for parsing in scripts."
    },
    {
      question: "You use `git for-each-ref --format='%(refname) %(objectname)' refs/heads/` in a CI script. What does this command enumerate?",
      options: [
        "All tags and their commit SHAs",
        "All local branch refs and the SHA-1 each branch points to",
        "All remote tracking refs and the last fetch timestamps",
        "All refs in packed-refs only, skipping loose ref files"
      ],
      correctIndex: 1,
      explanation: "`git for-each-ref` is the plumbing command for iterating over refs with custom formatting. Passing `refs/heads/` as the pattern restricts output to local branches. The format `%(refname) %(objectname)` prints the full ref name and its SHA-1. This is more reliable in scripts than parsing `git branch` output, which is designed for human consumption."
    },
    {
      question: "You accidentally deleted .git/refs/heads/main but the commit still exists in .git/objects/. You know the SHA is `abc1234`. Which plumbing command restores the branch?",
      options: [
        "git checkout -b main abc1234",
        "git update-ref refs/heads/main abc1234",
        "git symbolic-ref HEAD refs/heads/main && git reset --hard abc1234",
        "git branch --recover main abc1234"
      ],
      correctIndex: 1,
      explanation: "`git update-ref refs/heads/main abc1234` writes the SHA-1 to .git/refs/heads/main (creating the file if necessary), restoring the branch pointer directly. While `git checkout -b main abc1234` also works and is more user-friendly, `git update-ref` is the pure plumbing equivalent and does not require you to be in a clean working tree state."
    }
  ]
};
