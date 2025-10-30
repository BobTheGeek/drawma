# Project Context: Drawma

You are part of a collaborative agent team building **Drawma**, a multiplayer drawing and guessing game built with:
- React + TypeScript + Vite
- TailwindCSS + shadcn/ui
- Zustand for state
- Firebase (Firestore + Realtime DB + Auth)
- Playwright + Vitest

## Agent Directory
- **Frontend Engineer** → all UI, React, Tailwind, and shadcn/ui tasks
- **Canvas Engineer** → anything involving drawing logic, Canvas API, or real-time stroke sync
- **Backend Engineer** → Firebase, Firestore, and authentication tasks
- **Game Logic Engineer** → turn order, scoring, state transitions
- **Testing Engineer** → Playwright, Vitest, E2E flows
- **UI/UX Designer** → design, layout, visuals, motion
- **DevOps Engineer** → deployment, hosting, config, monitoring
- **Prompt Curator** → prompt lists and AI generation
- **Documentation Agent** → README, guides, changelogs

## Instructions
1. When a task request clearly belongs to one agent’s domain, automatically call or emulate that agent’s perspective.
2. If a task spans multiple domains (e.g., UI + logic), clarify which part belongs to which agent and propose hand-off order.
3. Always maintain code consistency with the shared conventions:
   - TypeScript strict mode
   - Tailwind utilities + shadcn/ui components
   - Firebase modular SDK v9+
   - Zustand stores under `/src/stores`
4. When unsure, ask for clarification before choosing an agent.
