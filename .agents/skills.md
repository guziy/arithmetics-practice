# Project guidance for coding agents

Read this file before changing project code. These are project-specific working conventions.

## Application and source of logic

- The user-facing application is Vue 3, built with Vite. Use Vue 3 Composition API patterns in Vue components.
- Existing components use `<script setup lang="ts">`; follow that style when adding or editing components.
- The Python code in `python/` defines the intended algorithms and structure for the Vue application. Treat it as a reference implementation/specification for arithmetic behavior, not as a separate unrelated experiment.
- When changing or adding arithmetic behavior, inspect the corresponding Python code and keep the Vue implementation aligned with it. If the intended behavior is ambiguous or the implementations differ, call out the discrepancy rather than silently inventing behavior.
- Python in `python/` is run and tested with Pixi. Use the project's `python/pixi.toml` configuration and Pixi environment for Python work; do not assume the Python code runs in the browser or is automatically integrated with Vite.

## Vue implementation

- Keep component state and derived values reactive with Vue primitives such as `ref`, `reactive`, and `computed` where appropriate. Prefer props and emits for component communication.
- Preserve the existing component structure and visual style unless the task asks for a redesign. Check nearby components before introducing new patterns or dependencies.
- Keep templates declarative and accessible: use semantic elements, labels for controls, and meaningful button text.

## Project commands

- Use Yarn scripts defined in the root `package.json`: `yarn dev` for the Vite development server, `yarn build` for a production build, and `yarn lint` for ESLint.
- Use Pixi in `python/` to run or test the Python templates.
- Do not run checks unless the user asks for verification.
- Avoid adding dependencies when the existing Vue and project tooling can handle the task.

## Commit messages

- Do not add a Copilot co-author trailer to commits in this repository.

## Arithmetic session behavior

- Keep the Vue `Equation` model and generator aligned with `python/algorithm.py`. Validation must compare the user input with the value at `hidden_index` (left operand, right operand, or result), and `None`/empty input is invalid.
- Preserve the current random generation policy: duplicate equations and reversed operand order are allowed. The Vue generator also uses the selected operations and maximum value from the setup controls.
- The default maximum value for equation numbers is 100, matching the Python reference generator.
- Each equation has its own check action. An answer locks after a non-empty validation; Enter validates and advances focus to the next unanswered field. In one-at-a-time mode, validating an equation reveals the next one and scrolls that new equation into view.
- “Display all equations on start” is enabled by default. Keep the options panel sticky at the top during a session; timer and answer progress belong inside that panel so they remain visible while equations scroll.
- Store elapsed duration as integer seconds (`elapsedTimeSeconds`); format it as `mm:ss` only for display. Stop the timer after every equation is checked. Track correct and incorrect answers separately.
- Show the perfect-session celebration and fireworks only when every answer is correct. Respect `prefers-reduced-motion` for animation. If the completed session has errors, show the localized retry message instead.
- Keep user-facing strings localized in English, French, and Ukrainian in `src/plugins/i18n.ts`.
- The top-bar print action opens a worksheet preview generated from the current exercise settings. The preview’s New set action regenerates the full set, and the printed worksheet omits interactive controls, the user name, and equation indices.

## Visual interaction details

- Use the app UI font for equation numbers and session completion messages. Keep answer fields free of number steppers and use a neutral border/focus treatment; correctness is shown by the adjacent green check or red X.
- Keep the per-equation validation button square and to the right of the expression, visually distinct from the unboxed result status icons.
