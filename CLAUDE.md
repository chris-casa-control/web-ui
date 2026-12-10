<!-- nx configuration start-->
<!-- Leave the start & end comments to automatically receive updates. -->

# General Guidelines for working with Nx

- For navigating/exploring the workspace, invoke the `nx-workspace` skill first - it has patterns for querying projects, targets, and dependencies
- When running tasks (for example build, lint, test, e2e, etc.), always prefer running the task through `nx` (i.e. `nx run`, `nx run-many`, `nx affected`) instead of using the underlying tooling directly
- Prefix nx commands with the workspace's package manager (e.g., `pnpm nx build`, `npm exec nx test`) - avoids using globally installed CLI
- You have access to the Nx MCP server and its tools, use them to help the user
- For Nx plugin best practices, check `node_modules/@nx/<plugin>/PLUGIN.md`. Not all plugins have this file - proceed without it if unavailable.
- NEVER guess CLI flags - always check nx_docs or `--help` first when unsure

## Scaffolding & Generators

- For scaffolding tasks (creating apps, libs, project structure, setup), ALWAYS invoke the `nx-generate` skill FIRST before exploring or calling MCP tools

## When to use nx_docs

- USE for: advanced config options, unfamiliar flags, migration guides, plugin configuration, edge cases
- DON'T USE for: basic generator syntax (`nx g @nx/react:app`), standard commands, things you already know
- The `nx-generate` skill handles generator discovery internally - don't call nx_docs just to look up generator syntax

<!-- nx configuration end-->

<!-- general configuration start -->

# General configuration

- Review your plans at least once before suggesting me

<!-- general configuration end -->

<!-- project configuration start -->

# Information about the project ccc web ui

This is a monorepo to manage the web uis for ccc (chris casa control).

## Apps

| Name    | Path         | Description                                                                                |
| ------- | ------------ | ------------------------------------------------------------------------------------------ |
| Recipes | apps/recipes | I want to show, manage and share my recipes. The web ui has the goal to simplify my needs. |

## Coding conventions

- Separate ui and business logic strictly. Components should only contain code necessary for the ui. The whole business logic has to be in services.

## Prohibitions

- It is forbidden to add or commit anything. (no `git add ...` or `git commit ...`)
- It is forbidden to modify `./AGENTS.md` or `./CLAUDE.md`.

<!-- project configuration end -->
