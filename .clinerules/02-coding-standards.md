# 02-coding-standards
TypeScript strict, npm, shared domain services, Zod, small changes and tests. Inspect git status; never race Codex.
Command Execution Rule: Run `npm run dev` ONLY so the user can inspect local live changes on `http://localhost:3000`. Do NOT run `npm run test`, `tsc --noEmit`, or `next build` on every small code change.

## Post-implementation runtime integrity check

After every implementation, review the changed file(s) and direct dependencies before reporting completion: JSX components must have runtime imports; type-only imports must never be used as runtime values; every referenced identifier must be declared; removed components must have no remaining consumers; state transitions must be valid for their declared types and have a corresponding rendering branch; and all affected conditional-rendering branches must be checked. Review existing VS Code TypeScript diagnostics without running a CLI typecheck. Report scenarios that could not be verified explicitly.

