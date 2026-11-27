# Phase 01: foundation
You are the implementation agent for Xmas Trip. Read AGENTS.md and docs/00–17; inspect git status and existing implementation. Work only on this phase. Confirm prior phase gates or identify blockers. Do not use private sample or real secrets in code/tests.

## Scope
Initialize Next.js TypeScript/Tailwind; brand tokens, shell, Google OAuth, profile/trips migrations and RLS. Build responsive Home/Plan/Budget/Saved/Dubu navigation.

## Execution
1. Explain file/migration plan and dependency checks; use current official docs for vendor APIs.
2. Implement smallest testable vertical slices with shared services and strict types. Do not add features outside PRD.
3. Cover loading/error/empty/accessibility states. Enforce RLS and ownership from server context, not AI/client inputs.
4. Run relevant unit/integration/e2e tests, lint, typecheck and build; update docs/decision log for deviations. Never claim unrun tests passed.

## Gate
Two users cannot access each other; login/logout works; 320px layout; lint/typecheck/build.

Return changed files, commands and actual outcomes, known blockers, acceptance IDs covered and next phase prerequisites. Stop at this phase; do not deploy or commit secrets. Request user approval for paid services/destructive actions.
