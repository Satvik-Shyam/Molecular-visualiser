# Agent instructions

## Location rules

- Work only in `/Users/satvikshyam/MolecuLab`.
- Do not modify, rename, or delete `/Users/satvikshyam/moleculab-research/AtomSynesthesia3D`.
- Treat AtomSynesthesia3D as a reference source for selective visual patterns and data structures only.

## Runtime rules

- Use Node `20.19+` or `22.12+`.
- In this environment, `/usr/local/bin/node` is too old and the default shell path may resolve to Node 18.
- Prefer commands prefixed with `PATH=/opt/homebrew/bin:$PATH` so Node 25.2.1 and npm 11.6.2 are used.

## Architecture rules

- Keep `src/App.tsx` thin; compose layout and features from modular components.
- Put UI state in `src/store/slices/`.
- Put reusable UI primitives in `src/components/ui/`.
- Put layout composition in `src/components/layout/`.
- Put lab module containers in `src/components/laboratory/`.
- Put Three.js/R3F code in `src/three/`.
- Put future chemistry logic in `src/chemistry/`.
- Put future datasets in `src/data/`.
- Put tests in `src/tests/`.

## Product rules

- Do not create fake functionality.
- Do not integrate Kekule.js yet.
- Do not implement the chemistry engine yet.
- Module placeholders must be labeled as planned until real functionality exists.
- When code is selectively reused from AtomSynesthesia3D, preserve attribution in `THIRD_PARTY_NOTICES.md`.

## Required checks

Run all of these before reporting completion:

```bash
npm install
npm run build
npm run lint
npm test
```
