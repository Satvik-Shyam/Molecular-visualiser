# Architecture

## Overview

MolecuLab is split into presentation, 3D rendering, state, molecule data, and future chemistry layers. The shell establishes boundaries so later chemistry work does not collapse into `App.tsx`.

## Layers

### `src/components/layout`

Owns application composition: header, sidebar, workspace frame, information panel, status bar, and the top-level `AppShell`. `AppShell` resolves every registered module id and applies short reduced-motion-aware module transitions.

### `src/components/ui`

Contains reusable presentation primitives: toned badges, buttons, icon buttons, segmented controls, panels, and the shared information-panel shell. Global design tokens and component classes live in `src/index.css`.

### `src/components/laboratory`

Contains lab module metadata, the active module registry, and one container per implemented lab area. All modules delegate 3D rendering to shared viewer scenes. The Molecular Library container provides search and molecule cards, the What-If Lab container provides geometry controls, atom-substitution controls, and comparison status, and the Reaction Lab container provides reaction selection, playback, timeline, speed, stage navigation, and bond-color legend.

### `src/components/builder`

Contains builder-specific presentation panels for tools, element selection, and the right-side builder information panel.

### `src/three`

Owns React Three Fiber scene composition, camera/control setup, atom and bond rendering, molecule graph rendering, builder placement geometry, reaction playback driving, and future visual effects. `LabEnvironment` centralizes background, fog, lights, grid, and shadow ground; `theme.ts` centralizes the 3D palette. `SceneCanvas` is the viewer store boundary with an optional explicit molecule override that suppresses stale viewer selection, `WhatIfComparisonScene` supplies independent reference and experimental viewports with a shared fit radius, `ReactionSceneCanvas` derives deterministic frames from reaction progress and drives playback through one `useFrame` loop, and `BuilderSceneCanvas` is the builder store boundary. `cameraFraming` derives bounding-sphere framing from atoms, bonds, and visible dipole arrows; `SceneControls` eases framing changes through the existing `OrbitControls` instance and applies synchronized comparison poses immediately through explicit props.

### `src/chemistry`

Contains the molecule data model, immutable graph operations, element presentation data, pure geometry helpers, arrangement helpers, molecular weight calculation, formula construction, basic valence validation, deterministic What-If geometry transformations, a simplified relative bond/molecular dipole model, pure atom-substitution transformations, rule-based explanations, reaction balance/atom-mapping validation, deterministic reaction frame interpolation, and a WeakMap reaction-validation cache for immutable reaction datasets. It is not a full chemistry engine; it supports the viewer, builder, library, What-If Lab, Reaction Lab, and tests.

### `src/data`

Contains molecule, chemistry, and reaction datasets. The eight predefined library molecules are defined here with canonical graphs plus separate geometry and property metadata, kept independent from rendering and UI. The What-If Lab registry references four of those molecules without duplicating source data. Electronegativity, calibrated relative bond-dipole coefficients, and supported atom-substitution definitions live here as documented data. Reaction datasets reuse CH₄, CO₂, H₂O, and HCl library structures and add only missing H₂, Cl₂, and O₂ demonstration structures alongside explicit atom mappings, bond events, stages, and explanations.

### `src/store`

Contains Zustand state. UI state tracks the active module and sidebar label visibility. Viewer state tracks the active library molecule, rendering mode, selected atom id, and the camera reset token. What-If state tracks the selected reference molecule, an immutable reference copy, the modified molecule copy, reference/modified dipole results, experiment mode, active substitution result and undo history, angle, bond length, dipole visualization toggles, vector scale, comparison camera synchronization state, status text, and reset/change actions. Reaction state tracks the active reaction id, normalized progress, playback state, speed, status text, and deterministic play/pause/reset/seek/stage/advance actions. Builder state tracks the mutable molecule graph, active tool, selected element, bond order, atom/bond selection, first bond atom, status text, id counters, history, and future states; counters are re-derived from each restored or cleared molecule so undo/redo cannot recreate duplicate atom or bond ids. Species Explorer state tracks query/results, selected species, PubChem properties, structure result, warnings/errors, DeepSeek/fallback explanation, and formation playback/scene toggle state.

### `src/hooks`, `src/utils`, `src/types`, `src/tests`

Provide shared hooks, pure helpers, shared types, and Vitest coverage.

## Data flow

1. `useUiStore` stores the active lab module id.
2. `useViewerStore` stores the active library molecule, rendering mode, atom selection, and camera reset requests.
3. `useBuilderStore` stores the builder graph and editing interaction state.
4. `AppShell` resolves the module definition and component from registries.
5. `Workspace` mounts the shared `SceneCanvas` for Molecule Explorer and Molecular Library, `WhatIfComparisonScene` for the What-If Lab, `ReactionSceneCanvas` for Reaction Lab, `BuilderSceneCanvas` for Molecule Builder, and `SceneCanvas` for Chemical Species Explorer structures/formation stages.
6. Scene canvases pass explicit props into pure 3D components and suppress viewer-store selection when a molecule override is supplied.
7. `InfoPanel` switches between viewer, What-If, reaction, builder, and species panels based on the active module.
8. Library selection sets the viewer's active molecule, clears stale atom selection, and requests a camera reset; viewer panels read the same molecule object.
9. Chemical Species Explorer searches a curated supported-species registry, loads PubChem properties and SDF structures through frontend services, parses SDF into the existing `Molecule` model, and falls back to labeled 2D/monatomic representations when 3D conformers are unavailable.
10. Explanation requests go from the frontend to `/api/explain-species`; `server/index.mjs` validates input, reads `DEEPSEEK_API_KEY` from server env, requests DeepSeek, and returns sanitized JSON. The frontend displays curated fallback explanations on failure.
11. What-If geometry controls update a separate modified molecule by recomputing from the immutable reference copy; substitution controls apply a pure structural transformation to that reference and retain undo history.
12. The pure dipole engine recalculates bond dipoles and their vector resultant for both reference and modified structures from their actual coordinates.
13. `WhatIfComparisonScene` passes each molecule and its calculated dipole vectors to a separate `DipoleVisualization`; arrow direction, origin, and length come from the calculation result rather than fixed scene coordinates, and both viewports use a shared fit radius so their on-screen scales remain comparable.
14. `useReactionStore` owns the selected reaction, normalized timeline progress, speed, and playback state; selecting a reaction resets all prior playback state.
15. `ReactionSceneCanvas` converts progress into a deterministic frame through the pure reaction animation engine and passes the frame molecule plus atom/bond highlight state into the shared `SceneCanvas`, `MoleculeScene`, and `MoleculeRenderer`.
16. A single R3F `useFrame` driver advances reaction progress from elapsed time; pause, seek, stage navigation, and reset are store actions rather than component-local timers.
17. Reaction validation parses formula and equation inventories, compares element counts, verifies reactant-to-product atom id conservation, checks bond-event sides and timings, and verifies stage coverage before the UI labels a reaction balanced.


## Boundaries

- The 3D layer must not own chemistry rules.
- Molecule datasets must not contain rendering components or UI state.
- Chemistry logic must not directly manipulate React DOM.
- Builder graph operations must be pure and immutable; Zustand actions own history and interaction state.
- Module containers must not duplicate application shell layout.
- Library molecules must expose canonical graph data that can later be copied into builder state; no builder integration is performed in the library milestone.
- What-If geometry, dipole, and substitution logic must remain pure TypeScript with no React, Three.js, Zustand, or renderer objects. Dipole output is in relative model units, not Debye, and does not claim stability or quantum-chemical accuracy. Substitutions are structural demonstrations with approximate starting geometry, not reaction or equilibrium models.
- Reaction datasets, validation, and frame interpolation must remain pure TypeScript with no React, Three.js, or Zustand dependencies. Reaction Lab supports only curated balanced demonstrations with preserved atom identity; the animation is not a kinetics, mechanism, activation-energy, transition-state, or quantum-chemistry model, and the 3D layer only consumes derived visual state.
- Reference-repository code must not be copied wholesale.
- Only implemented modules are exposed in the sidebar; unimplemented lab areas are not presented as navigable features.
- 3D polish must reuse the shared environment and renderer boundaries rather than introducing parallel scene implementations.
- UI transitions must respect `prefers-reduced-motion`, and optional audio must be off by default with a mute control if added.
- Bundle chunking must preserve execution order and avoid hiding size regressions without real splitting.
