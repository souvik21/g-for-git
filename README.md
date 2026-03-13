# Git Visualizations

An interactive learning platform for Git — understand commits, branches, merges, rebases, and internals through step-by-step visualizations.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38bdf8?style=flat-square&logo=tailwindcss)](https://tailwindcss.com)

## What is this?

**Git Visualizations** is a hands-on learning tool that teaches Git through animated, interactive diagrams. Instead of reading docs, you step through operations and watch the commit DAG change in real time. Each topic includes:

- An interactive visualization you can control (step through, play/pause, adjust speed)
- A terminal simulator where you can type real Git commands
- A "Learn More" section with key concepts
- A quiz to test your understanding 

## Learning Path

The 9 categories are ordered as a progressive curriculum:

| # | Category | Topics |
|---|----------|--------|
| 01 | **Git Fundamentals** | Three areas, init, staging, commits, diffs, log |
| 02 | **Branching & Merging** | Branch basics, fast-forward, three-way merge, conflicts, strategies |
| 03 | **Remotes & Collaboration** | Remote basics, fetch vs pull, push & force, tracking branches, fork workflow |
| 04 | **Undoing & Recovery** | Restore & unstage, amend, reset modes, revert, stash, reflog |
| 05 | **Rebase & History Rewriting** | Basic rebase, interactive rebase, rebase --onto, cherry-pick, bisect |
| 06 | **Tags & Releases** | Lightweight vs annotated, release workflow, GPG signing |
| 07 | **Advanced Search & Debugging** | Blame, advanced log, automated bisect, git grep |
| 08 | **Git Internals** | Object model, commit anatomy, refs & HEAD, index, packfiles, plumbing |
| 09 | **Advanced Git Features** | Submodules, worktrees, hooks, attributes, sparse checkout, filter-repo |

**46 visualizations** across all categories, each fully interactive.

## Features

- **Step-by-step animations** — walk through Git operations one state change at a time
- **Terminal simulator** — type Git commands and see the DAG update live
- **Playback controls** — play, pause, step forward/back, adjustable speed (0.5x–2x)
- **Quizzes** — scenario-based questions per topic to reinforce understanding
- **Global search** — `Cmd+K` / `Ctrl+K` to jump to any visualization instantly
- **Difficulty badges** — Beginner / Intermediate / Advanced / Expert per topic
- **Continue learning** — each visualization links to the next in sequence
- **Fully responsive** — works on mobile, tablet, and desktop

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build   # production build
npm start       # start production server
```

## Tech Stack

| Layer | Library |
|-------|---------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Animations | Framer Motion |
| DAG Layout | D3 (topological sort) |
| Icons | Lucide React |
| Font | Geist Sans & Geist Mono |

## Project Structure

```
src/
├── app/                        # Next.js routes ([category]/[viz]/page.tsx)
├── components/
│   ├── git/                    # CommitDAG, CommitNode, BranchLabel, HeadArrow
│   ├── layout/                 # Sidebar, MobileNav, VisualizationShell, CommandPalette
│   ├── terminal/               # TerminalSimulator, TerminalOutput
│   ├── ui/                     # AnimationControls, Button, Badge, QuizModal
│   └── visualizations/         # One folder per category, one component per viz
├── contexts/                   # VizModeContext, ThemeContext
├── data/
│   ├── explanations.ts         # "Learn More" content per topic
│   └── quizzes/                # Quiz questions per category
├── lib/
│   ├── constants.ts            # All visualization metadata + category ordering
│   ├── dagLayout.ts            # DAG positioning (Kahn's algorithm)
│   ├── useAnimationSequence.ts # Step-by-step animation hook
│   ├── useArcadeSFX.ts         # Synthesized sound effects (Web Audio API)
│   └── utils.ts                # Hash generation, formatting
└── types/
    └── index.ts
```

## Adding a Visualization

1. Create `src/components/visualizations/<category>/<MyConceptViz>.tsx`
2. Create `src/app/<category>/<my-concept>/page.tsx` using `VisualizationShell`
3. Register it in `src/lib/constants.ts` under the right category
4. Optionally add quiz questions to `src/data/quizzes/<category>.ts`
