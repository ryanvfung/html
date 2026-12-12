Baseline version: 20261212

# Agentic Coding Standards — Baseline

## Purpose
This folder contains the topical agentic coding standards (`agents-baseline-*.md`) that form the shared baseline. Standards here are versioned by the baseline date on the first line of this file; any change to a baseline topic bumps this date.

`<REPO-ROOT>` below is the project's git repo root — the repo-dir name is derived at bootstrap (`<workspace-folder>_app/` is the default). `agentic-git-workflow.md` is a baseline topic that predates the `agents-baseline-*` naming scheme and keeps its name.

## Baseline vs project-specific
Baseline standards use the `agents-baseline-<name>.md` naming and ship with this baseline. Project-specific additions live in the project's own repo under `docs/agentic-instructions/agents-project-<name>.md` and are not tracked by the baseline version.

Treat `agents-baseline-*.md` as **read-only in a project**: a baseline sync replaces them, so local edits are lost or cause drift. Start project topics from the shipped placeholder `agents-project-placeholder.md` (copy or rename it to `agents-project-<topic>.md`) and add each one to the project `AGENTS.md` index.

## Sync mechanism
Project workspaces mirror root files from `<REPO-ROOT>/.root/` via `<REPO-ROOT>/.root/copy-to-root.ps1` (one-way, recursive; edit `.root/`, re-run sync, commit). Topical standards are read in place from `<REPO-ROOT>/docs/agentic-instructions/`; never copy them up to the workspace root.

## Establishing project-level standards
A project that needs its own standards creates `agents-project-<name>.md` in `<REPO-ROOT>/docs/agentic-instructions/` and adds it to the project `AGENTS.md` index.

## Updating the baseline
After copying the baseline into a project, re-run the sync when the baseline date advances. Project-specific `agents-project-*.md` files are never touched.
