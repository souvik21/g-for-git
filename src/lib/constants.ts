import type { CategoryMeta, VizMeta } from '@/types';

export const CATEGORIES: CategoryMeta[] = [
  {
    slug: 'fundamentals',
    label: 'Git Fundamentals',
    description: 'Core mental model: working tree, index, commits, and diffs.',
    accent: '#22c55e',
    accentVar: '--accent-green',
    order: 1,
    vizzes: [
      { id: 1,  slug: 'three-areas',    title: 'The Three Areas',      description: 'Animates Working Tree → Index → Repository zones.',           difficulty: 'Beginner',     category: 'fundamentals', categoryLabel: 'Git Fundamentals', accent: '#22c55e', path: '/fundamentals/three-areas', commands: ['git add', 'git commit', 'git status'] },
      { id: 2,  slug: 'git-init',       title: 'Init & .git Directory', description: 'Explore what git init creates inside .git/.',                 difficulty: 'Beginner',     category: 'fundamentals', categoryLabel: 'Git Fundamentals', accent: '#22c55e', path: '/fundamentals/git-init', commands: ['git init'] },
      { id: 3,  slug: 'staging-files',  title: 'Staging & Hunks',       description: 'Stage individual hunks with git add -p.',                     difficulty: 'Beginner',     category: 'fundamentals', categoryLabel: 'Git Fundamentals', accent: '#22c55e', path: '/fundamentals/staging-files', commands: ['git add', 'git add -p', 'git add --patch'] },
      { id: 4,  slug: 'making-commits', title: 'The Commit Workflow',   description: 'Staged changes collapse into a commit object.',               difficulty: 'Beginner',     category: 'fundamentals', categoryLabel: 'Git Fundamentals', accent: '#22c55e', path: '/fundamentals/making-commits', commands: ['git commit', 'git commit -m'] },
      { id: 5,  slug: 'git-diff',       title: 'Understanding Diffs',   description: 'Three-panel diff: working tree vs index vs HEAD.',            difficulty: 'Beginner',     category: 'fundamentals', categoryLabel: 'Git Fundamentals', accent: '#22c55e', path: '/fundamentals/git-diff', commands: ['git diff', 'git diff --staged', 'git diff HEAD'] },
      { id: 6,  slug: 'git-log',        title: 'Viewing History',        description: 'Live commit DAG with toggleable log flags.',                  difficulty: 'Beginner',     category: 'fundamentals', categoryLabel: 'Git Fundamentals', accent: '#22c55e', path: '/fundamentals/git-log', commands: ['git log', 'git log --oneline', 'git log --graph'] },
    ],
  },
  {
    slug: 'branching',
    label: 'Branching & Merging',
    description: 'Parallel lines of work: branches, merges, and conflict resolution.',
    accent: '#a855f7',
    accentVar: '--accent-purple',
    order: 2,
    vizzes: [
      { id: 7,  slug: 'branch-basics',      title: 'Branches & HEAD',          description: 'Branch pointers and HEAD movement.',                     difficulty: 'Beginner',     category: 'branching', categoryLabel: 'Branching & Merging', accent: '#a855f7', path: '/branching/branch-basics', commands: ['git branch', 'git checkout', 'git switch'] },
      { id: 8,  slug: 'merge-fast-forward', title: 'Fast-Forward Merge',       description: 'When the main pointer simply glides forward.',           difficulty: 'Beginner',     category: 'branching', categoryLabel: 'Branching & Merging', accent: '#a855f7', path: '/branching/merge-fast-forward', commands: ['git merge', 'git merge --ff'] },
      { id: 9,  slug: 'merge-three-way',    title: 'Three-Way Merge',          description: 'Common ancestor + two diverged branches = merge commit.', difficulty: 'Intermediate', category: 'branching', categoryLabel: 'Branching & Merging', accent: '#a855f7', path: '/branching/merge-three-way', commands: ['git merge'] },
      { id: 10, slug: 'merge-conflicts',    title: 'Merge Conflicts',          description: 'Resolve conflict markers and complete the merge.',        difficulty: 'Intermediate', category: 'branching', categoryLabel: 'Branching & Merging', accent: '#a855f7', path: '/branching/merge-conflicts', commands: ['git merge', 'git mergetool', 'git add', 'git commit'] },
      { id: 11, slug: 'merge-strategies',   title: 'Merge Strategies & Flags', description: '--no-ff, --squash, --ff-only produce different DAG shapes.', difficulty: 'Intermediate', category: 'branching', categoryLabel: 'Branching & Merging', accent: '#a855f7', path: '/branching/merge-strategies', commands: ['git merge --no-ff', 'git merge --squash', 'git merge --ff-only'] },
    ],
  },
  {
    slug: 'remotes',
    label: 'Remotes & Collaboration',
    description: 'Fetch, push, pull, and the fork workflow.',
    accent: '#3b82f6',
    accentVar: '--accent-blue',
    order: 3,
    vizzes: [
      { id: 12, slug: 'remote-basics',      title: 'Working with Remotes',        description: 'Add remotes, fetch, and push commit nodes between panes.',   difficulty: 'Beginner',     category: 'remotes', categoryLabel: 'Remotes & Collaboration', accent: '#3b82f6', path: '/remotes/remote-basics', commands: ['git remote', 'git remote add', 'git remote -v'] },
      { id: 13, slug: 'fetch-vs-pull',      title: 'Fetch vs Pull',               description: 'Fetch updates origin/main; pull adds the merge step.',        difficulty: 'Intermediate', category: 'remotes', categoryLabel: 'Remotes & Collaboration', accent: '#3b82f6', path: '/remotes/fetch-vs-pull', commands: ['git fetch', 'git pull', 'git pull --rebase'] },
      { id: 14, slug: 'push-and-force',     title: 'Push, Force & Force-with-Lease', description: 'Safe vs unsafe force-push on diverged history.',           difficulty: 'Intermediate', category: 'remotes', categoryLabel: 'Remotes & Collaboration', accent: '#3b82f6', path: '/remotes/push-and-force', commands: ['git push', 'git push --force', 'git push --force-with-lease'] },
      { id: 15, slug: 'tracking-branches',  title: 'Tracking Branches & Upstream', description: 'Local ↔ remote tracking relationships and ahead/behind.',   difficulty: 'Intermediate', category: 'remotes', categoryLabel: 'Remotes & Collaboration', accent: '#3b82f6', path: '/remotes/tracking-branches', commands: ['git branch -u', 'git branch --set-upstream-to', 'git status'] },
      { id: 16, slug: 'fork-workflow',      title: 'Fork & Sync Workflow',        description: 'upstream → fork → local: adding upstream and syncing.',       difficulty: 'Intermediate', category: 'remotes', categoryLabel: 'Remotes & Collaboration', accent: '#3b82f6', path: '/remotes/fork-workflow', commands: ['git remote add upstream', 'git fetch upstream', 'git merge upstream/main'] },
    ],
  },
  {
    slug: 'undoing',
    label: 'Undoing & Recovery',
    description: 'The safety net: restore, reset, revert, stash, and reflog.',
    accent: '#f59e0b',
    accentVar: '--accent-amber',
    order: 4,
    vizzes: [
      { id: 17, slug: 'restore-unstage', title: 'Restore & Unstage',        description: 'Flip files back to HEAD or unstage from index.',            difficulty: 'Beginner',     category: 'undoing', categoryLabel: 'Undoing & Recovery', accent: '#f59e0b', path: '/undoing/restore-unstage', commands: ['git restore', 'git restore --staged'] },
      { id: 18, slug: 'commit-amend',   title: 'Amending Commits',          description: 'Replace the last commit node with a new hash.',             difficulty: 'Beginner',     category: 'undoing', categoryLabel: 'Undoing & Recovery', accent: '#f59e0b', path: '/undoing/commit-amend', commands: ['git commit --amend'] },
      { id: 19, slug: 'reset-modes',    title: 'Reset Soft / Mixed / Hard', description: 'Three zones cleared differently by each reset mode.',       difficulty: 'Intermediate', category: 'undoing', categoryLabel: 'Undoing & Recovery', accent: '#f59e0b', path: '/undoing/reset-modes', commands: ['git reset --soft', 'git reset --mixed', 'git reset --hard'] },
      { id: 20, slug: 'revert-commit',  title: 'Revert',                    description: 'Add a "Revert:" commit that undoes without rewriting.',      difficulty: 'Beginner',     category: 'undoing', categoryLabel: 'Undoing & Recovery', accent: '#f59e0b', path: '/undoing/revert-commit', commands: ['git revert'] },
      { id: 21, slug: 'stash',          title: 'Stash & Pop',               description: 'Sweep working-tree changes onto a visual stash stack.',      difficulty: 'Beginner',     category: 'undoing', categoryLabel: 'Undoing & Recovery', accent: '#f59e0b', path: '/undoing/stash', commands: ['git stash', 'git stash pop', 'git stash list', 'git stash apply'] },
      { id: 22, slug: 'reflog',         title: 'Reflog & Recovery',         description: 'Scrolling reflog table + recovering a deleted branch.',     difficulty: 'Advanced',     category: 'undoing', categoryLabel: 'Undoing & Recovery', accent: '#f59e0b', path: '/undoing/reflog', commands: ['git reflog', 'git checkout HEAD@{n}'] },
    ],
  },
  {
    slug: 'rebase',
    label: 'Rebase & History Rewriting',
    description: 'Rewrite commits for a clean, linear timeline.',
    accent: '#f97316',
    accentVar: '--accent-orange',
    order: 5,
    vizzes: [
      { id: 23, slug: 'rebase-basic',       title: 'Basic Rebase',        description: 'Lift commits off feature, replant on top of main.',             difficulty: 'Intermediate', category: 'rebase', categoryLabel: 'Rebase & History Rewriting', accent: '#f97316', path: '/rebase/rebase-basic', commands: ['git rebase', 'git rebase main'] },
      { id: 24, slug: 'interactive-rebase', title: 'Interactive Rebase',  description: 'pick/reword/squash/fixup/drop animate in the DAG.',             difficulty: 'Advanced',     category: 'rebase', categoryLabel: 'Rebase & History Rewriting', accent: '#f97316', path: '/rebase/interactive-rebase', commands: ['git rebase -i', 'git rebase --interactive'] },
      { id: 25, slug: 'rebase-onto',        title: 'Rebase --onto',       description: 'Detach a commit range and replant on a new base.',              difficulty: 'Advanced',     category: 'rebase', categoryLabel: 'Rebase & History Rewriting', accent: '#f97316', path: '/rebase/rebase-onto', commands: ['git rebase --onto'] },
      { id: 26, slug: 'cherry-pick',        title: 'Cherry-Pick',         description: 'Copy a commit (new hash, same message) onto another branch.',   difficulty: 'Intermediate', category: 'rebase', categoryLabel: 'Rebase & History Rewriting', accent: '#f97316', path: '/rebase/cherry-pick', commands: ['git cherry-pick'] },
      { id: 27, slug: 'bisect',             title: 'Git Bisect',          description: 'Binary search through history to find the first bad commit.',   difficulty: 'Intermediate', category: 'rebase', categoryLabel: 'Rebase & History Rewriting', accent: '#f97316', path: '/rebase/bisect', commands: ['git bisect', 'git bisect start', 'git bisect good', 'git bisect bad'] },
    ],
  },
  {
    slug: 'tags',
    label: 'Tags & Releases',
    description: 'Mark milestones with lightweight and annotated tags.',
    accent: '#ec4899',
    accentVar: '--accent-pink',
    order: 6,
    vizzes: [
      { id: 28, slug: 'tag-types',        title: 'Lightweight vs Annotated Tags', description: 'Object model: direct ref vs tag object pointing at commit.', difficulty: 'Beginner', category: 'tags', categoryLabel: 'Tags & Releases', accent: '#ec4899', path: '/tags/tag-types', commands: ['git tag', 'git tag -a'] },
      { id: 29, slug: 'release-workflow', title: 'Tagging Releases & Semver',    description: 'Semver tags on a commit timeline, push --tags, delete.',     difficulty: 'Beginner', category: 'tags', categoryLabel: 'Tags & Releases', accent: '#ec4899', path: '/tags/release-workflow', commands: ['git tag', 'git push --tags', 'git tag -d'] },
      { id: 30, slug: 'signing',          title: 'Signing Commits & Tags (GPG)', description: 'GPG signature field, verify-commit, verify-tag.',            difficulty: 'Advanced', category: 'tags', categoryLabel: 'Tags & Releases', accent: '#ec4899', path: '/tags/signing', commands: ['git commit -S', 'git tag -s', 'git verify-commit', 'git verify-tag'] },
    ],
  },
  {
    slug: 'search',
    label: 'Advanced Search & Debugging',
    description: 'Find anything in history and debug regressions with bisect.',
    accent: '#14b8a6',
    accentVar: '--accent-teal',
    order: 7,
    vizzes: [
      { id: 31, slug: 'git-blame',     title: 'Git Blame',                   description: 'Each line annotated by commit hash + author.',                    difficulty: 'Beginner',     category: 'search', categoryLabel: 'Advanced Search & Debugging', accent: '#14b8a6', path: '/search/git-blame', commands: ['git blame', 'git blame -L'] },
      { id: 32, slug: 'log-advanced',  title: 'Advanced Log & Searching',    description: '--author, --since, -S pickaxe, -G regex, --follow filters.',      difficulty: 'Intermediate', category: 'search', categoryLabel: 'Advanced Search & Debugging', accent: '#14b8a6', path: '/search/log-advanced', commands: ['git log --author', 'git log -S', 'git log -G', 'git log --since'] },
      { id: 33, slug: 'bisect-auto',   title: 'Automated Bisect (bisect run)', description: 'bisect run ./test.sh: watch binary search complete hands-free.', difficulty: 'Advanced',     category: 'search', categoryLabel: 'Advanced Search & Debugging', accent: '#14b8a6', path: '/search/bisect-auto', commands: ['git bisect run'] },
      { id: 34, slug: 'grep-and-search', title: 'Git Grep & Code Search',    description: 'Highlight matching lines across files with git grep.',            difficulty: 'Intermediate', category: 'search', categoryLabel: 'Advanced Search & Debugging', accent: '#14b8a6', path: '/search/grep-and-search', commands: ['git grep', 'git grep -n'] },
    ],
  },
  {
    slug: 'internals',
    label: 'Git Internals',
    description: 'How git actually works: objects, refs, index, and packfiles.',
    accent: '#06b6d4',
    accentVar: '--accent-cyan',
    order: 8,
    vizzes: [
      { id: 35, slug: 'object-model',      title: 'Git Object Model',             description: 'blob → tree → commit → ref: creation animated.',          difficulty: 'Intermediate', category: 'internals', categoryLabel: 'Git Internals', accent: '#06b6d4', path: '/internals/object-model', commands: ['git cat-file', 'git hash-object'] },
      { id: 36, slug: 'commit-anatomy',    title: 'Commit Anatomy & DAG',         description: 'A commit explodes: tree, parent, author, committer.',      difficulty: 'Beginner',     category: 'internals', categoryLabel: 'Git Internals', accent: '#06b6d4', path: '/internals/commit-anatomy', commands: ['git cat-file -p', 'git log --format=raw'] },
      { id: 37, slug: 'refs-and-head',     title: 'Refs, HEAD & Detached HEAD',   description: '.git/refs/ arrows and HEAD as a symbolic ref.',           difficulty: 'Intermediate', category: 'internals', categoryLabel: 'Git Internals', accent: '#06b6d4', path: '/internals/refs-and-head', commands: ['git symbolic-ref', 'git update-ref', 'git show-ref'] },
      { id: 38, slug: 'index-internals',   title: 'The Index (Staging Area)',     description: '.git/index as a table of entries with conflict stages.',   difficulty: 'Advanced',     category: 'internals', categoryLabel: 'Git Internals', accent: '#06b6d4', path: '/internals/index-internals', commands: ['git ls-files --stage', 'git update-index'] },
      { id: 39, slug: 'packfiles',         title: 'Packfiles & Delta Compression', description: 'git gc packs loose objects; delta chain stores diffs.',   difficulty: 'Advanced',     category: 'internals', categoryLabel: 'Git Internals', accent: '#06b6d4', path: '/internals/packfiles', commands: ['git gc', 'git verify-pack', 'git count-objects'] },
      { id: 40, slug: 'plumbing-commands', title: 'Plumbing: Building Git from Scratch', description: 'hash-object → write-tree → commit-tree manually.',  difficulty: 'Expert',       category: 'internals', categoryLabel: 'Git Internals', accent: '#06b6d4', path: '/internals/plumbing-commands', commands: ['git hash-object', 'git write-tree', 'git commit-tree', 'git update-ref'] },
    ],
  },
  {
    slug: 'advanced',
    label: 'Advanced Git Features',
    description: 'Power features: submodules, worktrees, hooks, attributes, sparse checkout.',
    accent: '#ef4444',
    accentVar: '--accent-red',
    order: 9,
    vizzes: [
      { id: 41, slug: 'submodules',      title: 'Git Submodules',                      description: '.gitmodules, submodule update --init, detached HEAD.',        difficulty: 'Advanced',     category: 'advanced', categoryLabel: 'Advanced Git Features', accent: '#ef4444', path: '/advanced/submodules', commands: ['git submodule', 'git submodule add', 'git submodule update --init'] },
      { id: 42, slug: 'worktrees',       title: 'Git Worktrees',                       description: 'One .git dir shared by two working directories.',              difficulty: 'Intermediate', category: 'advanced', categoryLabel: 'Advanced Git Features', accent: '#ef4444', path: '/advanced/worktrees', commands: ['git worktree add', 'git worktree list', 'git worktree remove'] },
      { id: 43, slug: 'hooks',           title: 'Git Hooks Lifecycle',                 description: 'pre-commit → commit-msg → post-commit → pre-push gates.',      difficulty: 'Intermediate', category: 'advanced', categoryLabel: 'Advanced Git Features', accent: '#ef4444', path: '/advanced/hooks', commands: ['git hooks', 'pre-commit', 'commit-msg', 'pre-push'] },
      { id: 44, slug: 'git-attributes',  title: 'Git Attributes',                      description: '.gitattributes rules: CRLF, binary, custom diff drivers.',     difficulty: 'Intermediate', category: 'advanced', categoryLabel: 'Advanced Git Features', accent: '#ef4444', path: '/advanced/git-attributes', commands: ['git check-attr', '.gitattributes'] },
      { id: 45, slug: 'sparse-checkout', title: 'Sparse Checkout & Shallow Clone',     description: 'Only materialize matching paths; truncated DAG with depth 1.',  difficulty: 'Advanced',     category: 'advanced', categoryLabel: 'Advanced Git Features', accent: '#ef4444', path: '/advanced/sparse-checkout', commands: ['git sparse-checkout', 'git clone --depth', 'git clone --filter'] },
      { id: 46, slug: 'filter-repo',     title: 'Rewriting History (filter-repo)',     description: 'Remove a secret file, rewrite every commit with new hashes.',   difficulty: 'Expert',       category: 'advanced', categoryLabel: 'Advanced Git Features', accent: '#ef4444', path: '/advanced/filter-repo', commands: ['git filter-repo', 'git filter-branch'] },
    ],
  },
];

export const ALL_VIZZES: VizMeta[] = CATEGORIES.flatMap(c => c.vizzes);

export const getCategoryBySlug = (slug: string): CategoryMeta | undefined =>
  CATEGORIES.find(c => c.slug === slug);

export const getVizBySlug = (slug: string): VizMeta | undefined =>
  ALL_VIZZES.find(v => v.slug === slug);

export const getAdjacentVizzes = (slug: string): { prev?: VizMeta; next?: VizMeta } => {
  const idx = ALL_VIZZES.findIndex(v => v.slug === slug);
  return {
    prev: idx > 0 ? ALL_VIZZES[idx - 1] : undefined,
    next: idx < ALL_VIZZES.length - 1 ? ALL_VIZZES[idx + 1] : undefined,
  };
};

export const DIFFICULTY_COLORS: Record<string, string> = {
  Beginner: '#22c55e',
  Intermediate: '#3b82f6',
  Advanced: '#f59e0b',
  Expert: '#ef4444',
};
