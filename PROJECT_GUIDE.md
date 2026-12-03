# MolecuLab project guide

This file is the single-context guide for a new developer or another LLM working in this repository. It explains how to run the project, what architecture rules must be preserved, and what every committed source/config file is for.

## 1. Exact run instructions

### Requirements

- Node `20.19+` or `22.12+`
- npm
- A modern browser with WebGL support

Check the versions:

```bash
node --version
npm --version
```

If the environment has an older default Node, switch to a supported Node first. On this development machine, use:

```bash
export PATH=/opt/homebrew/bin:$PATH
```

### First run from a fresh clone

```bash
git clone https://github.com/Satvik-Shyam/Molecular-visualiser.git
cd Molecular-visualiser
npm install
npm run dev
```

Vite prints the local development URL. The usual default is:

```text
http://localhost:5173
```

### Available npm scripts

```bash
npm run dev
```
Starts the Vite development server.

```bash
npm run build
```
Runs TypeScript project build checks, then creates a production build in `dist/`.

```bash
npm run lint
```
Runs Oxlint.

```bash
npm test
```
Runs the full Vitest suite once.

```bash
npm run test:watch
```
Runs Vitest in watch mode.

```bash
npm run typecheck
```
Runs TypeScript build checks without running the Vite build.

```bash
npm run preview
```
Serves the production build locally after `npm run build`.

### Required validation before reporting completion

Always run these four commands in order:

```bash
npm install
npm run build
npm run lint
npm test
```

Current validated baseline:

- `npm install`: up to date, 0 vulnerabilities
- `npm run build`: passes with no chunk-size warning
- `npm run lint`: clean
- `npm test`: 22 test files, 110 tests passed

A harmless Three.js CommonJS deprecation notice may appear in test output because a dependency still uses `require("three")`.

## 2. Project identity

MolecuLab is a modular React 19, TypeScript, and Vite application for interactive molecular visualization and chemistry learning tools.

Core stack:

- React 19
- TypeScript 7
- Vite 8 with Rolldown bundling
- Tailwind CSS 4
- React Three Fiber 9
- @react-three/drei 10
- Three.js 0.187
- Zustand 5
- Framer Motion 14
- lucide-react
- Vitest 4
- Oxlint 1

The application shell includes a header, sidebar, central 3D workspace, right-side information panel, and status bar. The sidebar exposes five implemented lab modules only; no coming-soon modules are presented.

## 3. Architecture rules

- Keep `src/App.tsx` thin. It should only bootstrap the app shell and global motion behavior.
- Put UI state in `src/store/slices/`.
- Put reusable UI primitives in `src/components/ui/`.
- Put layout composition in `src/components/layout/`.
- Put lab module containers in `src/components/laboratory/`.
- Put Three.js/R3F code in `src/three/`.
- Put pure chemistry logic in `src/chemistry/`.
- Put datasets in `src/data/`.
- Put tests in `src/tests/`.
- Chemistry logic must remain pure TypeScript with no React, Three.js, Zustand, or DOM dependencies.
- The 3D layer must not own chemistry rules.
- Datasets must not contain rendering components or UI state.
- Module containers must not duplicate application shell layout.
- Do not add fake functionality.
- Do not add Kekule.js.
- Do not add a chemistry engine, general reaction prediction, quantum chemistry, molecular dynamics, AI features, or arbitrary reaction simulation.
- Preserve attribution in `THIRD_PARTY_NOTICES.md` if visual/data patterns from AtomSynesthesia3D are reused.
- Do not modify or depend on `/Users/satvikshyam/moleculab-research/AtomSynesthesia3D`; it is only a local reference source.
- Do not commit unless explicitly asked.

## 4. Module registry

Registered lab modules in order:

- `molecule-explorer` — available; default active module
- `molecular-library` — available
- `species-explorer` — available
- `what-if-lab` — available
- `molecule-builder` — available
- `reaction-lab` — available

All registered modules mount real 3D scenes and controls.

## 5. State slices

- `useUiStore`: active module and sidebar label visibility.
- `useViewerStore`: active library molecule, rendering mode, selected atom id, and camera reset token.
- `useBuilderStore`: mutable builder molecule graph, tools, element/bond-order selection, selection state, first bond atom, status text, id counters, undo/redo, and drag history.
- `useWhatIfStore`: immutable reference molecule, modified molecule, geometry/substitution modes, dipoles, visualization toggles, vector scale, camera sync, substitution history, and reset actions.
- `useReactionStore`: active reaction, normalized progress, playback state, speed, status text, and deterministic play/pause/reset/seek/stage actions.
- `useSpeciesExplorerStore`: species query/results, selected species, PubChem properties, structure result, AI/fallback explanation, loading/error state, and formation playback state.

## 6. Data flow

1. `useUiStore` stores the active lab module id.
2. `AppShell` resolves the module definition and component from registries.
3. `Workspace` mounts the shared `SceneCanvas` for Molecule Explorer and Molecular Library, `WhatIfComparisonScene` for What-If Lab, `ReactionSceneCanvas` for Reaction Lab, `BuilderSceneCanvas` for Molecule Builder, and `SceneCanvas` with species molecules for Chemical Species Explorer.
4. Scene canvases pass explicit props into pure 3D components and suppress viewer-store selection when a molecule override is supplied.
5. `InfoPanel` switches between viewer, What-If, reaction, builder, and species information panels.
6. Library selection sets the viewer molecule, clears stale atom selection, and requests camera framing.
7. Species selection loads PubChem properties/structure through `speciesService` (3D SDF, 2D fallback, or monatomic fallback) and stores warnings/errors; explanation requests go to `/api/explain-species`.
8. The backend proxy reads `DEEPSEEK_API_KEY` from server env, validates input, calls DeepSeek, and returns sanitized educational JSON; frontend falls back to curated explanation on failure.
9. What-If geometry controls recompute the modified molecule from an immutable reference; substitution controls apply a pure structural transformation and keep undo history.
10. The pure dipole engine calculates bond dipoles and vector resultants from actual modified coordinates.
11. `WhatIfComparisonScene` renders original and experimental structures with a shared fit radius; synchronized camera poses apply immediately to avoid feedback loops.
12. `useReactionStore` owns normalized timeline progress and playback state.
13. `ReactionSceneCanvas` converts progress into a deterministic frame using pure reaction animation logic and passes molecule/highlight state into shared renderers.
14. Reaction validation checks equation balance, element conservation, atom identity, bond-event direction, and stage coverage.
15. `SceneControls` eases normal framing changes but applies synchronized comparison poses immediately.
16. Builder graph operations are immutable helpers; Zustand actions own history and interaction state.
17. Builder id counters are re-derived from restored or cleared molecules to prevent duplicate ids after undo/redo.

## 7. Visual and product behavior

- The shared 3D palette lives in `src/three/theme.ts`.
- `LabEnvironment` centralizes background, fog, lights, grid, and shadow ground.
- Atom and bond materials use restrained emissive feedback, hover/selection/reaction highlighting, and lower-poly geometry.
- Camera reframing eases through the existing `OrbitControls` instance.
- CSS design tokens and reusable classes live in `src/index.css`.
- Module transitions are short and respect reduced motion through both `MotionConfig reducedMotion="user"` and CSS.
- Only implemented modules are exposed in the sidebar.
- No audio is implemented; placeholder audio was intentionally avoided.
- Production bundling splits React, motion, icons, state, R3F, Drei, Three.js addons, and Three.js core into cached chunks. The remaining `three-core` chunk is a single upstream module.

## 7.1 Chemical Species Explorer

- **Frontend**: `src/components/species/ChemicalSpeciesExplorerModule.tsx`, `src/components/layout/SpeciesInfoPanel.tsx`, `src/store/slices/speciesExplorerSlice.ts`.
- **Data/services**: `src/data/chemicalSpecies/speciesRegistry.ts`, `src/services/pubchemService.ts`, `src/services/speciesService.ts`, `src/chemistry/parsers/sdfParser.ts`.
- **Backend proxy**: `server/index.mjs` exposes `POST /api/explain-species` and `GET /api/health`; reads `DEEPSEEK_API_KEY` from server env only.
- **API sources**: PubChem PUG REST for properties/synonyms/SDF; DeepSeek chat completions for educational explanations only.
- **Security**: never use `VITE_DEEPSEEK*`; `.env.example` contains placeholders; real env files are gitignored.
- **Supported initial species**: Fluoride (F⁻), Chloride (Cl⁻), Nitrate (NO₃⁻), Nitrite (NO₂⁻), Sulphate (SO₄²⁻), Phosphate (PO₄³⁻), Carbonate (CO₃²⁻), Ammonium (NH₄⁺), Hydroxide (OH⁻).
- **Limitations**: PubChem 3D conformers may be unavailable (monatomic ions, some records); 2D fallback/monatomic representation is labeled. Formation visualizations are curated/conceptual and not reaction mechanisms/kinetics. AI explanations are educational summaries and have curated fallback.

## 8. File map

### Root files

- `.gitignore` — Git ignores for dependencies, build output, local env files, editor files, and OS temp files.
- `.oxlintrc.json` — Oxlint configuration with React and TypeScript plugins, including hooks rules and component export conventions.
- `AGENTS.md` — Agent instructions covering location, runtime, architecture, product rules, and required checks.
- `ARCHITECTURE.md` — Architecture documentation describing layers, boundaries, and data flow.
- `DEVELOPMENT_PLAN.md` — Phase and milestone history, including Milestone 9 implementation notes and validation results.
- `README.md` — User-facing project overview, scope, features, dipole/reaction model limits, setup, and validation commands.
- `PROJECT_GUIDE.md` — This file: exact run instructions, architecture context, invariants, and file-by-file responsibilities for humans and LLMs.
- `THIRD_PARTY_NOTICES.md` — Dependency and third-party attribution, including AtomSynesthesia3D reuse notes.
- `index.html` — Vite HTML entry document and React root mount point.
- `package-lock.json` — Lockfile for reproducible npm installs.
- `package.json` — npm scripts, engine requirement, and dependency versions.
- `tsconfig.app.json` — TypeScript configuration for application source.
- `tsconfig.json` — Root TypeScript config referencing application and tooling configs.
- `tsconfig.node.json` — TypeScript configuration for Vite/tooling files.
- `vite.config.ts` — Vite plugins and Rolldown output chunk groups for React, motion, icons, state, R3F, Drei, and Three.js.

### Public assets

- `public/favicon.svg` — Application favicon.

### `src/` root

- `src/App.tsx` — Thin app root; wraps `AppShell` in `MotionConfig reducedMotion="user"`.
- `src/index.css` — Tailwind entry, lab theme tokens, global base styles, focus/selection/reduced-motion rules, and reusable lab classes.
- `src/main.tsx` — React `StrictMode` bootstrap and `index.css` import.

### `src/hooks/`

- `src/hooks/useAppStore.ts` — Re-exports Zustand hooks from all store slices.

### `src/utils/`

- `src/utils/cn.ts` — Small class-name join utility.

### `src/types/`

- `src/types/app.ts` — Lab module IDs, statuses, default module, and module definitions.
- `src/types/builder.ts` — Builder modes and editable bond-order values.
- `src/types/dipole.ts` — Bond/molecular dipole types, zero tolerance, and vector scale limits.
- `src/types/molecularLibrary.ts` — Library molecule metadata, geometry kinds, reference bond lengths/angles, and polarity classification.
- `src/types/reaction.ts` — Reaction atoms, molecules, events, stages, definitions, visual states, and frame types.
- `src/types/substitution.ts` — Substitution IDs, definitions, active substitutions, and changes.
- `src/types/viewer.ts` — Rendering modes and camera orientation type.
- `src/types/whatIf.ts` — What-If molecule IDs, parameters, constraints, defaults, and ID guard.

### `src/store/`

- `src/store/index.ts` — Store barrel exports.
- `src/store/slices/uiSlice.ts` — Active module and sidebar label visibility state.
- `src/store/slices/viewerSlice.ts` — Active molecule, rendering mode, atom selection, and camera reset token.
- `src/store/slices/builderSlice.ts` — Builder molecule graph, modes, element/bond-order state, selection, drag/move, delete, arrange, clear, undo/redo, and history.
- `src/store/slices/whatIfSlice.ts` — What-If reference/modified molecules, geometry and substitution modes, dipoles, visualization toggles, camera sync, and substitution history.
- `src/store/slices/reactionSlice.ts` — Reaction playback, progress, speed, stage navigation, selected reaction, validation status, and timeline controls.

### `src/components/`

- `src/components/geometry/.gitkeep` — Placeholder keeping the geometry component directory in Git; currently unused.
- `src/components/molecule/.gitkeep` — Placeholder keeping the molecule component directory in Git; current molecule rendering lives under `src/three/`.
- `src/components/visualization/.gitkeep` — Placeholder keeping the visualization component directory in Git; current visualization lives under `src/three/`.

### `src/components/builder/`

- `src/components/builder/BuilderInfoPanel.tsx` — Builder inspector for selection, valence warnings, bond-order editing, and delete actions.
- `src/components/builder/BuilderToolbar.tsx` — Builder toolbar for mode, element, bond order, undo/redo, arrange, and clear actions.
- `src/components/builder/ElementSelector.tsx` — Element picker built from `ELEMENT_LIST`.

### `src/components/layout/`

- `src/components/layout/AppShell.tsx` — Top-level application shell; resolves active module and selects the correct 3D scene.
- `src/components/layout/Header.tsx` — Header with brand, module status badge, sidebar toggle, and viewer controls.
- `src/components/layout/InfoPanel.tsx` — Routes inspector content to builder, What-If, reaction, or viewer panels.
- `src/components/layout/ReactionInfoPanel.tsx` — Reaction equation, validation, active stage, event status, and conservation details.
- `src/components/layout/Sidebar.tsx` — Navigation for the five implemented lab modules with active-state accessibility.
- `src/components/layout/StatusBar.tsx` — Active module, validation, selection, and reaction progress status.
- `src/components/layout/ViewerInfoPanel.tsx` — Viewer molecule, geometry, polarity, and selected atom details.
- `src/components/layout/WhatIfInfoPanel.tsx` — What-If geometry, dipole, substitution, and status details.
- `src/components/layout/Workspace.tsx` — Main workspace shell with a default or provided 3D scene and overlay children.

### `src/components/laboratory/`

- `src/components/laboratory/ViewerControls.tsx` — Rendering mode segmented control and camera reset button.
- `src/components/laboratory/labModules.ts` — Ordered `labModules` array.
- `src/components/laboratory/moduleMetadata.ts` — Metadata, statuses, icons, and labels for all eight lab modules.
- `src/components/laboratory/moduleRegistry.ts` — `labModuleComponents` registry mapping every `LabModuleId` to a container.

### `src/components/laboratory/modules/`

- `src/components/laboratory/modules/MoleculeBuilderModule.tsx` — Builder overlay container with toolbar, element selector, and hints.
- `src/components/laboratory/modules/MoleculeExplorerModule.tsx` — Molecule Explorer overlay/help content.
- `src/components/laboratory/modules/MolecularLibraryModule.tsx` — Molecular Library search and molecule cards.
- `src/components/laboratory/modules/ReactionLabModule.tsx` — Reaction selection, playback, timeline, speed, stage, and legend controls.
- `src/components/laboratory/modules/WhatIfLabModule.tsx` — What-If geometry/substitution controls, toggles, undo/reset, and status.

### `src/components/ui/`

- `src/components/ui/Badge.tsx` — Toned badge primitive for accent, neutral, success, warning, and danger states.
- `src/components/ui/Button.tsx` — Button primitive with variants and sizes.
- `src/components/ui/IconButton.tsx` — Accessible icon button primitive.
- `src/components/ui/InfoPanelShell.tsx` — Shared inspector shell.
- `src/components/ui/Panel.tsx` — Titled panel container.
- `src/components/ui/SegmentedControl.tsx` — Generic segmented control.

### `src/chemistry/core/`

- `src/chemistry/core/.gitkeep` — Placeholder keeping the core chemistry directory in Git.
- `src/chemistry/core/molecule.ts` — Core `ElementSymbol`, `Vec3`, `Atom`, `BondOrder`, `Bond`, and `Molecule` types.
- `src/chemistry/core/moleculeGraph.ts` — Immutable graph helpers for atoms, bonds, deletion, movement, lookup, and placement.
- `src/chemistry/core/moleculeProperties.ts` — Molecular weight calculation.

### `src/chemistry/elements/`

- `src/chemistry/elements/.gitkeep` — Placeholder for future element data extensions.
- `src/chemistry/elements/elementData.ts` — Element registry with colors, radii, masses, and `ELEMENT_LIST`.

### `src/chemistry/geometry/`

- `src/chemistry/geometry/.gitkeep` — Placeholder for geometry extensions.
- `src/chemistry/geometry/arrange.ts` — Builder auto-arrangement directions and central atom priority.
- `src/chemistry/geometry/moleculeGeometry.ts` — Bond-angle calculation.
- `src/chemistry/geometry/vectors.ts` — Vector add/subtract/scale/dot/normalize/length/angle helpers.
- `src/chemistry/geometry/whatIfExplanations.ts` — What-If geometry labels, modified-state checks, and explanations.
- `src/chemistry/geometry/whatIfGeometry.ts` — What-If constraints, reference parameters, clamping, validation, cloning, and geometry application.

### `src/chemistry/dipole/`

- `src/chemistry/dipole/bondDipole.ts` — Bond dipole vectors, strengths, charges, and arrow endpoints.
- `src/chemistry/dipole/dipoleExplanations.ts` — Rule-based explanations for molecular polarity.
- `src/chemistry/dipole/molecularDipole.ts` — Molecular dipole summation, resultant components, direction, magnitude, and polarity.

### `src/chemistry/polarity/`

- `src/chemistry/polarity/.gitkeep` — Placeholder for future polarity helpers.

### `src/chemistry/reactions/`

- `src/chemistry/reactions/.gitkeep` — Placeholder for reaction helpers.
- `src/chemistry/reactions/reactionAnimation.ts` — Reaction progress clamping, interpolation, active stages, frames, and fit molecule construction.
- `src/chemistry/reactions/reactionValidation.ts` — Formula/equation parsing, inventories, balancing checks, atom identity, and bond-event validation.
- `src/chemistry/reactions/reactionValidationCache.ts` — WeakMap cache around reaction validation.

### `src/chemistry/substitution/`

- `src/chemistry/substitution/applyAtomSubstitution.ts` — Applies structural substitutions and recalculates formula, geometry, dipole, and warnings.
- `src/chemistry/substitution/substitutionExplanations.ts` — Substitution explanation helpers and `createActiveSubstitution`.

### `src/chemistry/validation/`

- `src/chemistry/validation/.gitkeep` — Placeholder for validation extensions.
- `src/chemistry/validation/valence.ts` — Valence rules, bond-order sums, and warning generation.

### `src/data/chemistry/`

- `src/data/chemistry/bondDipoleModel.ts` — Bond dipole model entries and lookup.
- `src/data/chemistry/electronegativity.ts` — Pauling electronegativity values and lookup.
- `src/data/chemistry/substitutions.ts` — Substitution definitions and molecule-specific lookup.

### `src/data/molecules/`

- `src/data/molecules/.gitkeep` — Placeholder for molecule data extensions.
- `src/data/molecules/ammonia.ts` — NH₃ dataset and exported atom IDs.
- `src/data/molecules/boronTrifluoride.ts` — BF₃ dataset and exported atom IDs.
- `src/data/molecules/carbonDioxide.ts` — CO₂ dataset and exported atom IDs.
- `src/data/molecules/formaldehyde.ts` — CH₂O dataset and exported atom IDs.
- `src/data/molecules/hydrogenChloride.ts` — HCl dataset and exported atom IDs.
- `src/data/molecules/libraryMetadata.ts` — Reference bond length/angle metadata helpers.
- `src/data/molecules/methane.ts` — CH₄ dataset and exported atom IDs.
- `src/data/molecules/molecularLibrary.ts` — Eight-molecule library, lookup, search, and IDs.
- `src/data/molecules/sulfurDioxide.ts` — SO₂ dataset and exported atom IDs.
- `src/data/molecules/water.ts` — H₂O dataset and exported atom IDs.
- `src/data/molecules/whatIfLibrary.ts` — What-If library entries and lookup.

### `src/data/reactions/`

- `src/data/reactions/.gitkeep` — Placeholder for reaction data extensions.
- `src/data/reactions/reactionStructures.ts` — Diatomic reaction structure builders and placement helpers.
- `src/data/reactions/reactions.ts` — Three reaction definitions; exports `REACTIONS`, `REACTION_IDS`, and `getReactionById`.

### `src/three/`

- `src/three/theme.ts` — `LAB_3D_COLORS` palette for backgrounds, lights, selection, dipoles, and reaction bond states.

### `src/three/atoms/`

- `src/three/atoms/.gitkeep` — Placeholder for atom visuals.
- `src/three/atoms/Atom.tsx` — Atom mesh, element color, hover/selection/reaction highlights, and shell emphasis.
- `src/three/atoms/MovableAtom.tsx` — Draggable atom wrapper using drei `TransformControls`.

### `src/three/bonds/`

- `src/three/bonds/.gitkeep` — Placeholder for bond visuals.
- `src/three/bonds/Bond.tsx` — Bond cylinders for single/double/triple orders, selection, highlight, and opacity states.

### `src/three/controls/`

- `src/three/controls/cameraFraming.ts` — Fit bounds from atoms, dipole arrows, labels, and shared radius.
- `src/three/controls/SceneControls.tsx` — Orbit controls, animated framing, reset, and two-way camera pose synchronization.

### `src/three/effects/`

- `src/three/effects/.gitkeep` — Placeholder for future visual effects.

### `src/three/scene/`

- `src/three/scene/BuilderPlacementPlane.tsx` — Invisible click plane for atom placement and selection clearing.
- `src/three/scene/BuilderScene.tsx` — Builder scene composition with environment, placement plane, renderer, and controls.
- `src/three/scene/BuilderSceneCanvas.tsx` — Builder R3F canvas wired to builder store.
- `src/three/scene/DipoleVisualization.tsx` — Bond dipoles, partial charge labels, resultant dipole arrow, and display toggles.
- `src/three/scene/EmptyScene.tsx` — Minimal fallback scene with lights and grid.
- `src/three/scene/LabEnvironment.tsx` — Shared lab background, fog, lights, shadow plane, and grid.
- `src/three/scene/MoleculeRenderer.tsx` — Renders atoms/bonds with selection, pending bond, movement, reaction highlights, and opacity.
- `src/three/scene/MoleculeScene.tsx` — Standard molecule scene composing environment, renderer, dipole visualization, and controls.
- `src/three/scene/ReactionSceneCanvas.tsx` — Reaction viewport with `ReactionTimelineDriver` and frame-driven highlights/opacity.
- `src/three/scene/SceneCanvas.tsx` — Shared R3F canvas wired to viewer store; forwards fit, sync, and highlight props.
- `src/three/scene/WhatIfComparisonScene.tsx` — Original/experimental dual viewports with optional camera synchronization.
- `src/three/scene/WhatIfSceneCanvas.tsx` — Single What-If scene driven by `useWhatIfStore`.

### `src/tests/`

- `src/tests/arrange.test.ts` — Tests methane, water, CO₂, ammonia, and unbonded atom auto-arrangement.
- `src/tests/atomSubstitution.test.ts` — Tests methane→chloromethane, water→H₂S, ammonia→PH₃ substitutions, and wrong-reference rejection.
- `src/tests/builderStore.test.ts` — Tests builder IDs, history, self/duplicate bond prevention, undo/redo, clear/undo ID uniqueness, and atom movement.
- `src/tests/cameraFraming.test.ts` — Tests visible dipole inclusion in fit bounds and shared radius behavior.
- `src/tests/cn.test.ts` — Tests truthy class-name joining.
- `src/tests/dipoleEngine.test.ts` — Tests bond dipole directions and molecular dipole cancellation/resultants for library and modified geometries.
- `src/tests/dipoleExplanations.test.ts` — Tests calculated-result explanations for water, CO₂, ammonia, and methane.
- `src/tests/labModules.test.ts` — Tests module order, unique IDs, default module, and available module set.
- `src/tests/methane.test.ts` — Tests methane atom/bond structure and tetrahedral bond angles.
- `src/tests/molecularLibrary.test.ts` — Tests all eight library molecules for IDs, formulas, weights, geometry metadata, double bonds, polarity, and search.
- `src/tests/moleculeGraph.test.ts` — Tests molecule graph creation, immutable mutation, bond validation, bond updates, movement, and placement offsets.
- `src/tests/reactionAnimation.test.ts` — Tests deterministic frames, stage selection, bond visibility/opacity, atom identity, interpolation, and fit molecule construction.
- `src/tests/reactionStore.test.ts` — Tests playback advancement, pause/resume, reset, switching, clamping, stage jumps, and timeline end behavior.
- `src/tests/reactionValidation.test.ts` — Tests predefined balanced reactions, formula parsing, imbalance detection, bond-event errors, duplicate atoms, and atom identity.
- `src/tests/reactionValidationCache.test.ts` — Tests cached validation result identity for the same reaction object.
- `src/tests/substitutionStore.test.ts` — Tests substitution application, undo, restore, and state clearing on molecule/mode changes.
- `src/tests/valence.test.ts` — Tests accepted methane-like graph, wrong bond-order warnings, simplified phosphorus range, and isolated atom handling.
- `src/tests/viewerLibrary.test.ts` — Tests that every library molecule loads through viewer store into `MoleculeScene`.
- `src/tests/whatIfDipoleStore.test.ts` — Tests What-If dipole recalculation on geometry, bond length, switch, reset, and toggle preservation.
- `src/tests/whatIfExplanations.test.ts` — Tests modified detection, geometry labels, hypothetical explanations, and directional water explanations.
- `src/tests/whatIfGeometry.test.ts` — Tests immutable What-If geometry rebuilding, symmetry, validation, clamping, determinism, and deep cloning.
- `src/tests/whatIfStore.test.ts` — Tests water defaults, reference-based recomputation, drift-free reset, exact reset, and molecule switching.

## 9. Where to make common changes

- Add or change a lab module: `src/types/app.ts`, `src/components/laboratory/moduleMetadata.ts`, `src/components/laboratory/moduleRegistry.ts`, and the matching container under `src/components/laboratory/modules/`.
- Add a library molecule: add a dataset under `src/data/molecules/`, register it in `src/data/molecules/molecularLibrary.ts`, add metadata if needed, then extend `src/tests/molecularLibrary.test.ts` and `src/tests/viewerLibrary.test.ts`.
- Add a reaction: add definitions in `src/data/reactions/reactions.ts`, structures in `src/data/reactions/reactionStructures.ts`, and validation/animation/store tests.
- Add a builder capability: update pure helpers in `src/chemistry/core/` and `src/chemistry/validation/`, then actions in `src/store/slices/builderSlice.ts`, then UI panels/toolbar.
- Add a 3D visual: use `src/three/theme.ts` and `LabEnvironment`; avoid introducing a second renderer boundary.
- Add a UI primitive: put it in `src/components/ui/`, use shared classes from `src/index.css`, and keep module-specific composition in containers/layout.
- Add state: put it in the correct existing slice in `src/store/slices/`; do not create component-local state for shared module behavior.
- Add tests: put them in `src/tests/` and keep chemistry tests pure.

## 10. Definition of done

A change is complete only when:

1. The requested behavior is implemented without fake functionality.
2. Only implemented modules are exposed in the sidebar.
3. Chemistry logic stays pure and separate from rendering/state.
4. Existing tests are not weakened.
5. New behavior has appropriate tests when practical.
6. Documentation is updated when architecture, setup, scope, or behavior changes.
7. These commands pass:

```bash
npm install
npm run build
npm run lint
npm test
```

8. No commit is created unless the user explicitly asks for one.
