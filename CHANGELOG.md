# Decision log — Weather Dashboard (Task 1)

## 2026-12-09 — Saved-locations state management

- **Did:** Chose state tool for saved locations collection and per-item fetch lifecycle.
- **Options considered:** `useState` vs `useReducer` (reading: `docs/hooks.md` -> Basic Hooks / Advanced Hooks).
- **Decision & justification:** Chose `useState` because we don't have multiple complex actions here and simple state management is sufficient.
- **Concepts explained:** Discussed trade-offs between `useState` and `useReducer` for managing lists and fetch lifecycles.
- **TODO:** Implement SearchBar and layout (Feature 2).
