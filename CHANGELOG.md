# Decision log — Weather Dashboard (Task 1)

## 2026-12-09 — Saved-locations state management

- **Did:** Chose useState for saved locations and fetch lifecycle.
- **Options considered:** useState vs useReducer.
- **Decision & justification:** useState chosen because we do not have complex multi-action reducer requirements.
- **Concepts explained:** Basic hooks vs advanced hooks.
- **TODO:** Implement search and storage.

## 2026-12-09 — Custom-hook boundary

- **Did:** Chose to extract useLocalStorage custom hook.
- **Options considered:** Inline localStorage vs custom hook useLocalStorage (reading: docs/hooks.md -> Custom Hooks).
- **Decision & justification:** Chose custom hook because it keeps components clean and makes persistence reusable and testable in isolation.
- **Concepts explained:** Custom hooks encapsulation and reusability.
- **TODO:** Implement testing strategy.
