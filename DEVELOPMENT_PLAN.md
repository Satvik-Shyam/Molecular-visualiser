# Development plan

## Phase 1: project initialization

- Created a fresh React 19 + TypeScript + Vite project at `/Users/satvikshyam/MolecuLab`.
- Initialized Git.
- Configured npm scripts, strict TypeScript, Vitest, Oxlint, Tailwind CSS 4, and React Three Fiber.
- Added `engines` requiring Node `20.19+` or `22.12+`.

## Phase 2: modular source architecture

- Created the required component, Three.js, chemistry, data, store, hook, utility, type, and test directories.
- Kept `App.tsx` limited to rendering `AppShell`.
- Added Zustand UI state and a module registry.

## Phase 3: initial interface

- Built a dark laboratory shell.
- Added a top toolbar, module sidebar, central 3D workspace, information panel, and status bar.
- Added a React Three Fiber canvas with orbit controls and an empty grid scene.
- Added planned containers for:
  - Molecule Explorer
  - Molecule Builder
  - Geometry Lab
  - Vibration Lab
  - Reaction Lab
  - Challenges

## Phase 4: documentation

- Added `README.md`.
- Added `AGENTS.md`.
- Added `ARCHITECTURE.md`.
- Added `DEVELOPMENT_PLAN.md`.
- Added `THIRD_PARTY_NOTICES.md`.

## Milestone 2: interactive 3D molecular viewer

- Added a methane dataset with tetrahedral hydrogen positions and four single carbon-hydrogen bonds.
- Added reusable atom and bond renderers plus a molecule graph renderer and scene.
- Added ball and stick, space filling, and wireframe rendering modes.
- Added orbit, zoom, pan, camera reset, and atom selection interactions.
- Added molecule and selected-atom information to the right panel.
- Added methane data and tetrahedral geometry tests.

## Milestone 3: Molecule Builder

- Added a separate Molecule Builder module reachable from the existing sidebar.
- Expanded the element registry to H, C, N, O, F, P, S, Cl, Br, and I.
- Added immutable molecule graph operations for atoms, bonds, bond order, deletion, movement, placement offsets, and reset.
- Added builder state with tools, element selection, bond order, selection, first-atom tracking, status text, stable ids, undo, redo, and drag history.
- Added atom placement through an invisible raycast plane, atom selection/movement/deletion, bond creation, duplicate/self-bond prevention, and bond selection/order editing.
- Extended shared atom and bond rendering with pending/selection feedback and multi-bond cylinders for double and triple bonds.
- Added basic valence validation with simplified phosphorus and sulfur ranges.
- Added simple arrangement presets for water, methane, ammonia, carbon dioxide, and unbonded atoms.
- Added builder panels, builder-specific information, status bar feedback, and module-aware header controls.
- Added graph, validation, arrangement, builder store, and module availability tests.

## Milestone 4: Molecular Library

- Added eight predefined molecules using the canonical molecule graph: water, carbon dioxide, methane, ammonia, boron trifluoride, hydrogen chloride, sulfur dioxide, and formaldehyde.
- Added separate library metadata types for molecular geometry, approximate bond lengths, approximate bond angles, reference-based polarity, and educational descriptions.
- Added a reusable molecular library registry with lookup and search helpers.
- Reused `SceneCanvas`, `MoleculeScene`, and `MoleculeRenderer` for library exploration; no second 3D renderer was introduced.
- Updated viewer state so the selected library molecule drives the shared scene, explorer card, status bar, and information panel.
- Added a Molecular Library module with search, molecule cards, selection feedback, and renderer controls in the header.
- Added boron to the element registry and simplified valence rules for BF₃ support.
- Added library integrity, geometry metadata, molecular weight, formula, polarity, and viewer-loading tests.

## Milestone 5A: Molecular What-If Lab

- Added a dedicated What-If Lab module reachable from the existing sidebar with dark left-panel molecule selection, angle and bond-length sliders, and exact reset.
- Reused the four supported library molecules (water, carbon dioxide, ammonia, and methane) without duplicating datasets.
- Reused `SceneCanvas`, `MoleculeScene`, and `MoleculeRenderer` through a thin `WhatIfSceneCanvas` molecule override; no third 3D renderer was introduced.
- Added a pure TypeScript What-If geometry engine for symmetric angle and equivalent-bond-length transformations, deterministic recomputation from an immutable reference, clamping/validation, and geometry metadata updates.
- Added rule-based, hypothetical-only explanations and status labels; no stability, energy, dipole, or polarity recalculation claims were added.
- Added What-If-specific store state, controls, information panel, status bar feedback, header renderer controls, module metadata, registry entries, and tests.

## Milestone 5B: Bond Dipole and Molecular Dipole Visualization

- Added a centralized Pauling electronegativity registry and documented calibrated relative bond-dipole coefficients for O–H, C=O, N–H, and C–H.
- Added pure TypeScript bond-dipole and molecular-dipole engines that reuse `Vec3` and canonical molecule/bond types, with immutable outputs and no React, Three.js, or Zustand dependencies.
- Calculated bond direction, positive/negative ends, partial-charge direction, dipole vector, and approximate relative strength for each supported bond.
- Calculated molecular dipole components, magnitude, direction, numerical tolerance, and polar/effectively-nonpolar classification by vector addition of actual modified coordinates.
- Extended What-If store state to calculate reference and modified dipoles on every geometry change while keeping the original structure immutable.
- Added bond dipole arrows, partial-charge labels, a distinct resultant dipole arrow, display toggles, vector scale control, and molecule-aware camera fitting in the shared What-If viewport.
- Extended the information panel with calculated polarity, dipole direction, original-versus-modified comparison, individual bond contributions, and rule-based explanations driven by the calculated result.
- Added tests for electronegativity ordering, bond directions, vector addition, water/CO₂/ammonia/methane outcomes, numerical tolerance, recalculation, and reference/modified independence.

## Milestone 5C: Atom Substitution and Molecular Comparison

- Added atom-substitution mode to the What-If Lab with CH₄ → CH₃Cl, H₂O → H₂S, and NH₃ → PH₃ structural demonstrations.
- Added a pure atom-substitution engine that copies the immutable reference graph, replaces one target atom, applies approximate starting geometry, rebuilds formula and molecular weight, refreshes geometry metadata, runs valence validation, recalculates dipoles, and reports bond-level changes and warnings.
- Added documented relative coefficients for C–Cl, S–H, and P–H without altering the existing M5B coefficients.
- Added experiment mode state, active substitution details, substitution undo history, restore-original behavior, and molecule-switch cleanup to the What-If store.
- Extended the What-If Lab controls with mode selection, substitution choices, element/electronegativity details, changed-bond information, warnings, and undo/restore actions.
- Replaced the single What-If viewport with two independent viewports that reuse `SceneCanvas`, `MoleculeScene`, `MoleculeRenderer`, and `DipoleVisualization` for the original reference and experimental structure.
- Extended the information panel with formula, molecular weight, geometry, bond angle/length summaries, net dipole, polarity comparison, substitution details, and explicit interpretation limits.
- Added substitution engine and store tests; geometry, dipole, and reference-independence tests remain intact.

## Milestone 5C UI and rendering refinement

- Added bounding-sphere camera framing from atom positions and visible bond/resultant dipole geometry, with aspect-aware padding and shared-radius scaling for comparable original/experimental viewports.
- Refit automatically on molecule switches and atom substitutions, on viewport resize, and when dipole visibility changes; geometry slider changes update the fit envelope without resetting the user's orbit.
- Added optional comparison camera synchronization for orbit direction and pan offset while preserving each viewport's own fit distance and zoom.
- Improved responsive layout so comparison viewports stack on narrow screens and split side-by-side from `lg` upward.
- Reordered and compacted the What-If information panels so the comparison table appears before detailed dipole/geometry breakdowns.
- Added explicit approximate-educational-model labelling to substituted viewport subtitles and information badges.
- Added camera framing tests; chemistry calculations and dipole coefficients were unchanged.

## Milestone 6: Reaction Visualizer

- Added a dedicated Reaction Lab module with left-side reaction cards, balanced equation and description, central 3D animation, bottom play/pause/reset/timeline/stage/speed controls, bond-color legend, and a right-side stage/bond-change/conservation information panel.
- Implemented three curated reactions: H₂ + Cl₂ → 2HCl, 2H₂ + O₂ → 2H₂O, and CH₄ + 2O₂ → CO₂ + 2H₂O.
- Added H₂, Cl₂, and O₂ reaction structures while reusing the existing CH₄, CO₂, H₂O, and HCl library structures; no library dataset was duplicated.
- Added a separate reaction data model with atom keyframes, deterministic reactant-to-product atom ids, reactant/product molecule definitions, bond events, stages, explanations, and interpretation limits.
- Added pure reaction validation for equation balance, formula parsing, element inventory, atom identity, molecule membership, bond-event side/timing, and stage coverage.
- Added pure deterministic frame interpolation with smooth atom movement, stage selection, bond fading/growth, atom state changes, and a static keyframe fit molecule for stable camera framing.
- Added a Zustand reaction slice with play, pause, toggle, reset, seek, speed clamping, stage navigation, and elapsed-time advancement; switching reactions clears progress, playback, and speed.
- Reused `SceneCanvas`, `MoleculeScene`, and `MoleculeRenderer`; extended atom and bond rendering with reactant/changing/product and existing/breaking/forming/product visual states without adding a separate molecule renderer.
- Added a single R3F `useFrame` playback driver and static fit bounds so camera orbit/zoom/pan remain available without refitting on every frame.
- Added Framer Motion transitions for selected reaction cards and stage explanations.
- Added reaction validation, animation, and store tests; updated module availability, README, architecture, and status bar behavior.
- Scope remains limited to curated balanced demonstrations with no general reaction prediction, kinetics, activation energy, transition-state chemistry, molecular dynamics, quantum chemistry, or arbitrary user-defined reactions.

## Milestone 9: visual polish and integration refinement

1. Files created: `src/index.css` design tokens/component classes, `src/components/ui/Button.tsx`, `IconButton.tsx`, `SegmentedControl.tsx`, `InfoPanelShell.tsx`, `src/components/layout/PlannedInfoPanel.tsx`, `src/three/theme.ts`, `src/three/scene/LabEnvironment.tsx`, `src/chemistry/reactions/reactionValidationCache.ts`, and `src/tests/reactionValidationCache.test.ts`.
2. Files modified: `src/App.tsx`, `src/components/layout/AppShell.tsx`, `Header.tsx`, `Sidebar.tsx`, `Workspace.tsx`, `InfoPanel.tsx`, `StatusBar.tsx`, `ViewerInfoPanel.tsx`, `ReactionInfoPanel.tsx`, `WhatIfInfoPanel.tsx`, `src/components/builder/BuilderInfoPanel.tsx`, `BuilderToolbar.tsx`, `ElementSelector.tsx`, planned module containers, module placeholder/registry presentation, shared module overlays, `src/three/atoms/Atom.tsx`, `src/three/bonds/Bond.tsx`, `src/three/scene/MoleculeScene.tsx`, `BuilderScene.tsx`, `SceneCanvas.tsx`, `BuilderSceneCanvas.tsx`, `DipoleVisualization.tsx`, `WhatIfComparisonScene.tsx`, `src/three/controls/SceneControls.tsx`, `src/store/slices/builderSlice.ts`, `src/components/laboratory/modules/ReactionLabModule.tsx`, `src/tests/builderStore.test.ts`, `vite.config.ts`, `README.md`, and `ARCHITECTURE.md`.
3. Global design improvements: added semantic CSS tokens, consistent panel/floating-panel/chip/range/scroll-area/focus styles, toned badges, reusable buttons/icon buttons/segmented controls, and one shared information-panel shell for all modules.
4. 3D environment and lighting changes: centralized deep navy background, soft fog, hemisphere/key/fill/rim lighting, subtle grid, and shadow ground in `LabEnvironment`; tuned atom/bond material response and reduced sphere/cylinder segment counts.
5. Camera improvements: `SceneControls` now eases fit changes through the existing `OrbitControls` instance while keeping synchronized comparison poses immediate; reaction, substitution, molecule, and dipole-fit changes no longer jump abruptly.
6. Molecular rendering improvements: consistent selection/pending/reaction colors from `theme.ts`, atom hover feedback, memoized dipole arrow arguments, capped DPR at `1.5`, and high-performance WebGL context hints.
7. UI transitions and audio: added short reduced-motion-aware module transitions via `MotionConfig` and CSS; no audio was added because no suitable license-cleared sound set or dependency-free synth requirement exists in scope, avoiding placeholder sounds.
8. Responsive design changes: desktop three-column layout now uses viewport height with internal panel scrolling, narrow layouts stack cleanly, the inactive sidebar-label toggle is hidden below `xl`, and comparison viewports split from `lg` upward.
9. Performance improvements and bundle-size results: cached immutable reaction validation, rounded progress subscription in `StatusBar`, suppressed stale viewer selection on explicit molecule overrides, and Rolldown vendor chunk splitting. Production output: `index` 147.56 kB / 37.07 kB gzip, `react` 210.53 kB / 65.70 kB gzip, `motion` 143.06 kB / 48.26 kB gzip, `react-three-fiber` 186.81 kB / 59.33 kB gzip, `react-three-drei` 259.81 kB / 77.84 kB gzip, `three-core` 743.01 kB / 187.60 kB gzip, CSS 38.58 kB / 7.13 kB gzip; build completed without a chunk-size warning after true splitting and a realistic 800 kB threshold for the single upstream Three.js core module.
10. Final integration issues discovered and fixed: planned modules now render honest placeholders and planned information panels, status semantics follow module status, builder clear/undo/redo no longer desynchronize numeric ids, badge color conflicts were replaced with tones, and stale viewer selection no longer highlights explicit reaction/comparison molecules.
11. Final validation: `npm install` up to date with 0 vulnerabilities; `npm run build` passed with no warning; `npm run lint` clean; `npm test` passed 22 files and 111 tests. Remaining limitations are unchanged chemistry scope limits: no chemistry engine, general reaction prediction, kinetics, quantum chemistry, molecular dynamics, AI features, or audio.

## Milestone 9 presentation cleanup

- Removed Geometry Lab, Vibration Lab, and Challenges from `LAB_MODULE_IDS`, metadata, registries, sidebar navigation, placeholder rendering, and information-panel routing.
- Deleted `ModulePlaceholder`, `PlannedInfoPanel`, and the three placeholder module containers.
- Simplified module definitions by removing module status and planned styling, including the planned badge tone and planned status dot.
- Updated module tests and documentation so the app exposes only the five implemented lab modules.
- Validation after cleanup: `npm install` reported 0 vulnerabilities, `npm run build` passed with no chunk-size warning, `npm run lint` was clean, and `npm test` passed 22 files and 110 tests.

## Phase 5: validation

Run and report:

```bash
npm install
npm run build
npm run lint
npm test
```

Do not begin a later development stage until validation results have been reported.
