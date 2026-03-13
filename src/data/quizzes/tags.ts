import type { QuizQuestion } from "@/types";

export const tagsQuizzes: Record<string, QuizQuestion[]> = {
  "tag-types": [
    {
      question:
        "You create a tag with `git tag v1.0.0`. A colleague creates one with `git tag -a v1.0.0 -m 'Release 1.0'`. What is the fundamental difference between the two resulting tags?",
      options: [
        "The first tag points to the commit tree; the second points to the commit directly",
        "The first is a lightweight tag (just a ref pointing to a commit SHA); the second is an annotated tag (a full tag object in the object store with metadata)",
        "The first tag is signed with GPG; the second is unsigned",
        "The first creates a branch; the second creates a proper tag object",
      ],
      correctIndex: 1,
      explanation:
        "A lightweight tag is simply a named pointer (a file in `.git/refs/tags/`) that stores a commit SHA—no extra object is created. An annotated tag creates a tag object in the Git object store with a tagger name, date, message, and optionally a GPG signature, making it richer and more suitable for releases.",
    },
    {
      question:
        "You run `git show v1.0.0` on an annotated tag. What extra information appears compared to running `git show` on a lightweight tag pointing to the same commit?",
      options: [
        "The annotated tag shows the full diff of all changed files across the release",
        "The annotated tag shows the tag object metadata (tagger, date, tag message) before the commit information",
        "The annotated tag shows the GPG signature even if none was created",
        "There is no difference; both show identical output",
      ],
      correctIndex: 1,
      explanation:
        "`git show` on an annotated tag first prints the tag object itself—tagger, tag date, and tag message—followed by the commit the tag points to. For a lightweight tag, `git show` goes directly to the commit (and optionally the diff), skipping the tag-object layer entirely.",
    },
    {
      question:
        "You want to list all tags whose names start with `v2.`. Which command does this?",
      options: [
        "git tag --filter 'v2.*'",
        "git tag -l 'v2.*'",
        "git tag --match 'v2.*'",
        "git show-ref --tags v2.*",
      ],
      correctIndex: 1,
      explanation:
        "`git tag -l <pattern>` (or `--list`) lists only tags matching the given shell glob pattern. `'v2.*'` matches any tag starting with `v2.`, so `git tag -l 'v2.*'` prints only those tags.",
    },
    {
      question:
        "What object type does an annotated tag point to in the Git object database?",
      options: [
        "blob",
        "tree",
        "commit",
        "tag",
      ],
      correctIndex: 3,
      explanation:
        "An annotated tag creates a `tag` object in the Git object store. That tag object then points to the commit (or any other object) being tagged. This extra indirection is what allows the tag to carry its own message, tagger, and signature.",
    },
    {
      question:
        "You have an annotated tag `v2.0.0`. Which command shows the SHA of the commit that the tag ultimately points to (dereferencing the tag object)?",
      options: [
        "git rev-parse v2.0.0",
        "git rev-parse v2.0.0^{}",
        "git show-ref v2.0.0",
        "git cat-file -t v2.0.0",
      ],
      correctIndex: 1,
      explanation:
        "The `^{}` suffix (peel operator) dereferences a tag object all the way to the underlying commit. `git rev-parse v2.0.0` returns the SHA of the tag object itself, while `git rev-parse v2.0.0^{}` returns the SHA of the commit the tag points to.",
    },
    {
      question:
        "A junior developer asks why release tags in your repository always use `git tag -a` instead of plain `git tag`. What is the best justification?",
      options: [
        "Annotated tags are pushed automatically; lightweight tags are not",
        "Annotated tags are stored as proper objects with tagger, date, and message, making releases traceable and auditable; lightweight tags are ephemeral bookmarks",
        "Lightweight tags cannot be GPG-signed, whereas annotated tags are always signed",
        "Plain `git tag` creates a branch, not a tag",
      ],
      correctIndex: 1,
      explanation:
        "Annotated tags are first-class Git objects and carry metadata about who created the tag, when, and why. This makes them ideal for marking software releases. Lightweight tags are just pointers with no extra context—they are suitable for temporary or private bookmarks but not for documented release milestones.",
    },
    {
      question:
        "You want to create an annotated tag for commit `abc1234` on `main` without checking out that commit. Which command achieves this?",
      options: [
        "git tag -a v3.0.0 abc1234 -m 'Release 3.0'",
        "git tag -a v3.0.0 -m 'Release 3.0' && git reset --hard abc1234",
        "git tag v3.0.0 --annotate abc1234 -m 'Release 3.0'",
        "git checkout abc1234 && git tag -a v3.0.0 -m 'Release 3.0'",
      ],
      correctIndex: 0,
      explanation:
        "`git tag -a v3.0.0 abc1234 -m 'Release 3.0'` creates an annotated tag pointing to the specified commit SHA without requiring a checkout. The commit reference can be placed after the tag name in both lightweight and annotated tag commands.",
    },
    {
      question:
        "After running `git cat-file -t v1.0.0` you see the output `tag`. What can you conclude?",
      options: [
        "v1.0.0 is a lightweight tag",
        "v1.0.0 is a branch, not a tag",
        "v1.0.0 is an annotated tag whose ref points to a tag object",
        "v1.0.0 points to a tree object, not a commit",
      ],
      correctIndex: 2,
      explanation:
        "`git cat-file -t <ref>` prints the type of the object that the ref resolves to. An output of `tag` means the ref points to a tag object in the Git store—the signature of an annotated tag. A lightweight tag would resolve directly to `commit`.",
    },
    {
      question:
        "You ran `git log --decorate` and see `tag: v1.0.0` next to a commit, but a colleague's identical repo shows `HEAD -> main, tag: v1.0.0` at the same commit. Why do the decorations differ?",
      options: [
        "Your colleague's repo has a different git version that formats decorations differently",
        "Your HEAD is not currently pointing at that commit; your colleague's HEAD (on main) is",
        "You have a detached HEAD state, so no branch is shown",
        "The tag was created locally on your machine and not yet pushed",
      ],
      correctIndex: 1,
      explanation:
        "`--decorate` shows all refs (branches, tags, HEAD) that point to each commit. If your HEAD/branch pointer does not currently sit on that commit, it will not appear in your decoration. Your colleague is on `main` which points to that same commit, so `HEAD -> main` appears alongside the tag.",
    },
    {
      question:
        "What is the key behavioural difference between `git describe` working with annotated tags versus lightweight tags by default?",
      options: [
        "`git describe` works identically with both tag types",
        "`git describe` uses only annotated tags by default; lightweight tags are ignored unless you pass `--tags`",
        "`git describe` uses only lightweight tags by default; annotated tags are ignored unless you pass `--annotated`",
        "`git describe` fails entirely if only lightweight tags exist in the repository",
      ],
      correctIndex: 1,
      explanation:
        "`git describe` looks for the most recent annotated tag reachable from the current commit by default, because annotated tags represent intentional release points. To include lightweight tags in the search, you must pass the `--tags` flag.",
    },
  ],

  "release-workflow": [
    {
      question:
        "Your team is about to release version 2.3.1 as a patch fix on top of 2.3.0. Using semantic versioning, which tag name is correct and how do you create an annotated tag for it?",
      options: [
        "git tag v2.3.1-patch -m 'Patch release'",
        "git tag -a v2.3.1 -m 'Release v2.3.1: fix null pointer in auth module'",
        "git tag -s 2.3.1 -m 'Release'",
        "git tag --release v2.3.1",
      ],
      correctIndex: 1,
      explanation:
        "Semantic versioning (semver) uses MAJOR.MINOR.PATCH format prefixed with `v`. A patch release increments the PATCH number. The command `git tag -a v2.3.1 -m '<message>'` creates a properly annotated semver tag for this release.",
    },
    {
      question:
        "You created tags locally for releases v1.0, v1.1, and v1.2. A CI/CD system cannot find them on the remote. Which command pushes all local tags to origin?",
      options: [
        "git push origin main --include-tags",
        "git push origin --tags",
        "git push origin tag v1.0 v1.1 v1.2",
        "git push --all-tags origin",
      ],
      correctIndex: 1,
      explanation:
        "`git push origin --tags` pushes all local tags that are not yet present on the remote. Unlike branches, tags are not pushed automatically when you `git push`—you must explicitly push them, either all at once with `--tags` or individually with `git push origin v1.0`.",
    },
    {
      question:
        "You want to push only a single new tag `v2.0.0` to origin without pushing any other local tags. Which command achieves this?",
      options: [
        "git push origin --tags v2.0.0",
        "git push origin v2.0.0",
        "git push origin refs/tags/v2.0.0",
        "git push origin tag v2.0.0",
      ],
      correctIndex: 2,
      explanation:
        "Using the full refspec `refs/tags/v2.0.0` unambiguously pushes only that specific tag. `git push origin v2.0.0` would also work in most configurations (Git interprets the bare tag name), but the full refspec form `git push origin refs/tags/v2.0.0` is explicit and unambiguous.",
    },
    {
      question:
        "You accidentally tagged the wrong commit as `v3.0.0`. The tag has NOT been pushed to origin. How do you delete the local tag and recreate it on the correct commit?",
      options: [
        "git tag --move v3.0.0 <correct-commit>",
        "git tag -d v3.0.0 && git tag -a v3.0.0 <correct-commit> -m 'Release v3.0.0'",
        "git tag -f v3.0.0 (automatically reassigns to HEAD)",
        "git tag --amend v3.0.0 <correct-commit>",
      ],
      correctIndex: 1,
      explanation:
        "`git tag -d v3.0.0` deletes the local tag, then you recreate it on the correct commit with `git tag -a v3.0.0 <correct-commit> -m '...'`. Alternatively, `git tag -f v3.0.0 <correct-commit>` forces the tag to move in one step, but `-f` is risky if the tag is already on the remote.",
    },
    {
      question:
        "A tag `v2.0.0` was pushed to origin with the wrong commit. You have corrected it locally with `git tag -f v2.0.0`. How do you update the remote tag?",
      options: [
        "git push origin v2.0.0",
        "git push --force origin v2.0.0",
        "git push origin --tags --force",
        "git push --force-with-lease origin refs/tags/v2.0.0",
      ],
      correctIndex: 1,
      explanation:
        "Because the tag already exists on the remote, a normal push is rejected. You must use `git push --force origin v2.0.0` (or the full refspec) to overwrite the remote tag. Be cautious—if collaborators have already pulled or based work on the old tag, this will cause confusion.",
    },
    {
      question:
        "How do you delete a tag `v0.9-beta` from the remote repository origin?",
      options: [
        "git push origin --delete v0.9-beta",
        "git remote remove-tag origin v0.9-beta",
        "git tag -d origin/v0.9-beta",
        "git push origin :v0.9-beta (the old syntax, but not recommended)",
      ],
      correctIndex: 0,
      explanation:
        "`git push origin --delete v0.9-beta` deletes the tag from the remote. The older equivalent `git push origin :refs/tags/v0.9-beta` also works by pushing an empty ref. You must also delete the local tag separately with `git tag -d v0.9-beta` if desired.",
    },
    {
      question:
        "Your project follows the convention of creating GitHub Releases from tags. A teammate commits a hotfix and wants to release v2.1.1 immediately. What is the correct sequence?",
      options: [
        "Open a GitHub Release in the UI, then Git automatically creates the tag",
        "git tag -a v2.1.1 -m 'Hotfix release' && git push origin v2.1.1, then create the GitHub Release from the tag",
        "git release v2.1.1 --hotfix",
        "git push origin main:v2.1.1",
      ],
      correctIndex: 1,
      explanation:
        "The standard workflow is to create and push the annotated tag locally, then create the GitHub Release pointing to that tag. GitHub can also create a tag when you publish a release in the UI, but the Git-first approach is more reproducible and works in automated pipelines.",
    },
    {
      question:
        "You use `git push origin --follow-tags` instead of `--tags` in your CI pipeline. What is the difference?",
      options: [
        "--follow-tags pushes all tags regardless; --tags only pushes annotated tags",
        "--follow-tags pushes only annotated tags that point to commits being pushed in the same operation; --tags pushes all local tags",
        "--follow-tags includes branch history; --tags does not",
        "There is no difference; both flags are aliases",
      ],
      correctIndex: 1,
      explanation:
        "`--follow-tags` pushes only annotated tags that are reachable from the commits being pushed and are not already on the remote. `--tags` pushes all local tags (including lightweight ones) regardless of whether their commits are being pushed in the same operation. `--follow-tags` is generally safer for CI pipelines.",
    },
    {
      question:
        "Your release tooling uses `git describe --tags` to embed a version string in your binary (e.g., `v1.4.0-3-gabcdef`). What does the `3` mean in this output?",
      options: [
        "The tag is version 3 of the v1.4.0 tag",
        "There are 3 commits between the tag v1.4.0 and the current HEAD",
        "The tag was pushed 3 times to the remote",
        "There are 3 branches referencing the same tag",
      ],
      correctIndex: 1,
      explanation:
        "`git describe` outputs `<tag>-<n>-g<hash>` where `<n>` is the number of commits since the most recent reachable tag. `v1.4.0-3-gabcdef` means HEAD is 3 commits ahead of `v1.4.0`, and the short hash of HEAD is `abcdef`. When HEAD is exactly at a tag, there is no suffix.",
    },
    {
      question:
        "You want to list all tags sorted by version number (semver order) rather than alphabetically. Which command achieves this?",
      options: [
        "git tag -l --sort=version:refname",
        "git tag --semver-sort",
        "git tag -l | sort -V",
        "git tag --order=semver",
      ],
      correctIndex: 0,
      explanation:
        "`git tag -l --sort=version:refname` uses Git's built-in version sort, which correctly orders tags like v1.9.0, v1.10.0, v2.0.0 by their numeric components rather than lexicographically. Lexicographic sort would place v1.10.0 before v1.9.0, which is incorrect for semver.",
    },
  ],

  "signing": [
    {
      question:
        "You want to create a GPG-signed annotated tag for the `v4.0.0` release to provide cryptographic proof that you created it. Which command does this?",
      options: [
        "git tag -a v4.0.0 -m 'Release v4.0.0'",
        "git tag -s v4.0.0 -m 'Release v4.0.0'",
        "git tag --gpg v4.0.0 -m 'Release v4.0.0'",
        "git tag -a --sign v4.0.0 -m 'Release v4.0.0'",
      ],
      correctIndex: 1,
      explanation:
        "`git tag -s` creates an annotated tag and signs it with your GPG key (defaulting to the key associated with your Git `user.email`). The `-a` flag creates an annotated tag without signing; `-s` implies `-a` and additionally embeds a GPG signature in the tag object.",
    },
    {
      question:
        "How do you verify the GPG signature on an existing tag `v4.0.0`?",
      options: [
        "git tag --verify v4.0.0",
        "git verify-tag v4.0.0",
        "gpg --verify v4.0.0",
        "git show --verify v4.0.0",
      ],
      correctIndex: 1,
      explanation:
        "`git verify-tag v4.0.0` checks the GPG signature embedded in the tag object and reports whether it is valid and which key signed it. `git tag -v v4.0.0` is an alias. The command requires the signer's public key to be in your GPG keyring.",
    },
    {
      question:
        "You signed a commit with `git commit -S -m 'Add feature'`. Later, a collaborator runs a verification command and gets 'Good signature from <your name>'. Which command did they run?",
      options: [
        "git show --signature HEAD",
        "git log --show-signature",
        "git verify-commit HEAD",
        "git verify-commit HEAD or git log --show-signature both work",
      ],
      correctIndex: 3,
      explanation:
        "Both `git verify-commit <commit>` and `git log --show-signature` can display and verify GPG signatures on commits. `git verify-commit` exits non-zero if the signature is invalid, making it suitable for scripts; `git log --show-signature` embeds signature info in the log output for human review.",
    },
    {
      question:
        "You configured Git to always sign commits with `git config --global commit.gpgSign true`. A junior developer on your team cannot push because their commits lack GPG signatures and your repository requires signed commits. What is the most likely root cause?",
      options: [
        "The junior developer did not run `git config --global commit.gpgSign true` on their machine",
        "GPG signing only works on macOS; the junior developer uses Linux",
        "commit.gpgSign requires a GitHub Enterprise account",
        "The junior developer must use git commit -S explicitly on every commit; the config has no effect",
      ],
      correctIndex: 0,
      explanation:
        "`commit.gpgSign = true` is a per-machine git config. Each developer must set it on their own system (or it must be set in the repo's local config). The junior developer's machine does not have the setting, so their commits are unsigned. Additionally, they need a GPG key configured via `user.signingKey`.",
    },
    {
      question:
        "Your GPG key has expired. You try `git tag -s v5.0.0 -m 'Release'` and get an error. What must you do to sign again?",
      options: [
        "Generate a new GPG key, add the public key to your keyring and Git host, and update `user.signingKey` if it changed",
        "Renew the key with `git gpg --renew`",
        "Switch to SSH signing instead—GPG keys cannot be renewed",
        "Delete the expired key and restart Git; it will auto-generate a new key",
      ],
      correctIndex: 0,
      explanation:
        "An expired GPG key cannot sign new content. You must either extend the key's expiry using GPG tooling (`gpg --edit-key <id>` → `expire`) or generate a fresh key pair. After extending or generating, upload the public key to your Git host (GitHub/GitLab) and update your Git `user.signingKey` config if the key ID changed.",
    },
    {
      question:
        "Git supports SSH-based commit signing as an alternative to GPG. Which config setting specifies that SSH should be used for signing?",
      options: [
        "gpg.format = ssh",
        "commit.signingMethod = ssh",
        "core.signingKey = ssh",
        "user.signWith = ssh-key",
      ],
      correctIndex: 0,
      explanation:
        "Setting `gpg.format = ssh` in your Git config tells Git to use SSH signing instead of GPG. You also set `user.signingKey` to the path of your SSH public key (or the key literal). SSH signing was introduced in Git 2.34 and is increasingly popular for its simpler key management.",
    },
    {
      question:
        "You want your CI pipeline to verify that the release commit is signed by a trusted team member before deploying. Which command should the pipeline run, and what exit code indicates a valid signature?",
      options: [
        "git show --signature HEAD; exit 0 always",
        "git verify-commit HEAD; exit 0 means valid signature",
        "gpg --verify HEAD; exit 0 always",
        "git log --show-signature HEAD; exit code is always 0",
      ],
      correctIndex: 1,
      explanation:
        "`git verify-commit HEAD` exits with code 0 if the signature is valid and the key is trusted, and non-zero otherwise. This makes it suitable as a pipeline gate: if it exits non-zero, the deploy step can be aborted. `git log --show-signature` always exits 0 regardless of signature validity.",
    },
    {
      question:
        "What is the purpose of the `allowed_signers` file (used with SSH signing) and how does Git know where to find it?",
      options: [
        "It lists SSH public keys of developers whose signatures are trusted; configured via `gpg.ssh.allowedSignersFile`",
        "It stores private keys used for signing; Git finds it in `~/.ssh/allowed_signers` automatically",
        "It is a GitHub feature, not a local git config file",
        "It defines which branches require signed commits; stored in `.git/allowed_signers`",
      ],
      correctIndex: 0,
      explanation:
        "For SSH signature verification, Git needs a list of trusted public keys and their associated identities. You create an `allowed_signers` file (format: `<email> <key-type> <public-key>`) and point Git to it with `git config gpg.ssh.allowedSignersFile ~/.ssh/allowed_signers`. Without this file, SSH signature verification fails.",
    },
    {
      question:
        "A signed tag passes `git verify-tag` but a security-conscious teammate says 'the signature is good but I don't trust the key.' What does this mean in GPG terms?",
      options: [
        "The tag was signed with a weak key algorithm (e.g., DSA-1024)",
        "The GPG signature is cryptographically valid but the signing key does not have a trusted path in your GPG web of trust",
        "The key is self-signed and Git refuses to honour self-signed keys",
        "The key expired between signing and verification",
      ],
      correctIndex: 1,
      explanation:
        "GPG distinguishes between a valid signature (the data matches the signature mathematically) and a trusted signature (the signing key is in your web of trust or explicitly trusted). A 'good but untrusted' signature means the cryptographic check passed, but you have not verified the identity of the key owner through GPG's trust model.",
    },
    {
      question:
        "You want every tag in your repository to be signed by default without passing `-s` each time. Which git configuration achieves this?",
      options: [
        "tag.gpgSign = true",
        "gpg.signTags = always",
        "tag.signAll = true",
        "commit.gpgSign = true (this also signs tags)",
      ],
      correctIndex: 0,
      explanation:
        "Setting `tag.gpgSign = true` in your git config makes `git tag` behave as if `-s` was always passed, requiring a GPG signature for every annotated tag. `commit.gpgSign = true` only applies to commits, not tags. There is no `gpg.signTags` config key.",
    },
  ],
};
