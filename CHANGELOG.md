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

## 2026-12-30 — SearchBar behavior tests

- **Did:** Selected the first three SearchBar behaviors to test: text input, unit selection, and form submission. Test implementation remains TODO.
- **Options considered:** Start with a small component (`SearchBar`) or test the full app-level not-found flow; for `SearchBar`, cover input, units, submission, or the empty-input boundary. Reading: `docs/README.md` → Testing strategy (Vitest / React Testing Library).
- **Decision & justification:** Chose the first three because they are functionality of the component.
- **Concepts explained:** The city-not-found message belongs to the search/data-flow behavior outside SearchBar; tests should assert user-visible behavior rather than implementation details.
- **TODO:** Student to create and implement colocated SearchBar behavior tests.
- **Skills used:** /test-ideas
