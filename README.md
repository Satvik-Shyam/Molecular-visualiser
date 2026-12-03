# MolecuLab

MolecuLab is a modular React 19, TypeScript, and Vite foundation for interactive molecular visualization and chemistry learning tools.

## Current scope

This repository contains the application shell, the Molecular Library, the Chemical Species Explorer, the Molecular What-If Lab, the Reaction Lab, the shared 3D Molecule Explorer, the Molecule Builder, and Milestone 9 visual/interaction polish:

- Dark laboratory interface with top toolbar, module sidebar, 3D workspace, and information panel.
- Molecular Library with eight predefined molecules, search by name or formula, molecule cards, and documented reference geometry/property metadata.
- Library molecules: H₂O, CO₂, CH₄, NH₃, BF₃, HCl, SO₂, and CH₂O.
- Chemical Species Explorer with PubChem-backed species search, authoritative chemical properties, 3D/2D structure retrieval via PubChem SDF, monatomic-ion fallback handling, curated/conceptual formation visualizations, and DeepSeek-backed educational explanations through a server-side proxy.
- Molecule Explorer with orbit, zoom, pan, camera reset, ball and stick, space filling, and wireframe rendering modes.
- Selection in the library loads the molecule into the same viewer used by Molecule Explorer; no separate 3D renderer is used.
- Molecular What-If Lab with reference-derived bond-angle and equivalent-bond-length sliders, approximate bond/molecular dipole visualization, responsive original-versus-experimental 3D viewports with shared-scale camera framing and optional synchronized orbit/pan, structural atom substitutions (CH₄ → CH₃Cl, H₂O → H₂S, NH₃ → PH₃), undo/restore, exact reset, hypothetical geometry labels, and rule-based explanations; the shared 3D renderer is reused.
- Reaction Lab with three predefined balanced reactions (H₂ + Cl₂ → 2HCl, 2H₂ + O₂ → 2H₂O, and CH₄ + 2O₂ → CO₂ + 2H₂O), deterministic play/pause/reset/timeline/speed/stage controls, atom-identity mapping, color-coded bond breaking and forming, atom conservation reporting, and stage-specific explanations; the shared 3D renderer is reused.
- Molecule Builder with atom placement, single/double/triple bonds, atom movement, selection, deletion, bond-order editing, undo/redo, arrangement presets, and basic valence warnings.
- Element palette for B, H, C, N, O, F, P, S, Cl, Br, and I.
- Reusable atom, bond, molecule renderer, molecule scene, and shared laboratory environment components.
- Coherent design tokens, badge tones, buttons, icon buttons, segmented controls, and a shared information-panel shell.
- Six implemented lab modules exposed in the sidebar; no coming-soon navigation remains.
- No full chemistry engine, general reaction-prediction engine, vibration engine, quantum-chemistry model, electron-density calculation, or Kekule.js integration yet. Library polarity labels use documented reference metadata; What-If Lab uses a simplified relative dipole model and explicitly hypothetical geometry changes; Reaction Lab animates only curated datasets and makes no kinetics, mechanism, activation-energy, or transition-state claims; Chemical Species Explorer uses authoritative PubChem data for structures/properties and AI only for educational explanations.

The separate AtomSynesthesia3D reference repository is intentionally untouched.

## Dipole model

The What-If Lab uses rounded Pauling electronegativities for dipole direction: H 2.20, B 2.04, C 2.55, N 3.04, O 3.44, F 3.98, P 2.19, S 2.58, Cl 3.16, Br 2.96, and I 2.66. Each bond arrow points from the less electronegative atom toward the more electronegative atom.

Bond strength uses calibrated relative coefficients in arbitrary model units, not Debye: O–H 1.00, C=O 1.35, N–H 0.85, C–H 0.14, C–Cl 0.35, S–H 0.40, and P–H 0.08. The displayed strength is `coefficient × (current bond length / reference bond length)`. Molecular dipole magnitude is the vector sum of those bond contributions, and resultants below `1e-4` model units are treated as effectively nonpolar.

This is a simplified educational model. Electronegativity difference alone is not an experimentally accurate bond dipole magnitude, and these values must not be interpreted as quantum-chemical or measured dipole moments. Atom substitutions are structural demonstrations with approximate starting geometry; they are not reaction pathways, energy predictions, or equilibrium structures.

## Reaction visualizer

Reaction Lab uses curated reaction datasets with deterministic atom keyframes, explicit atom mappings, bond-breaking and bond-forming events, stages, and balance validation. H₂, Cl₂, and O₂ reaction structures are defined only for these demonstrations; CH₄, CO₂, H₂O, and HCl reuse existing library structures. Each reactant atom keeps the same id in the corresponding product molecule, and validation checks equation balance, element conservation, atom identity, bond-event direction, and stage coverage.

The animation is a teaching visualization of stoichiometric rearrangement. It does not calculate reaction mechanisms, rate laws, activation energies, transition states, quantum states, or experimentally measured pathways.

## Visual and interaction polish

- The shared 3D environment uses deep navy backgrounds, restrained cyan/blue lighting, soft fog, a subtle reference grid, and a shadow-receiving ground plane.
- Atom and bond materials use tuned metalness/roughness, restrained emissive feedback, hover highlights, lower-poly geometry, and memoized dipole arrows.
- Camera reframing eases smoothly when molecules, reactions, substitutions, or visible fit bounds change; synchronized comparison cameras still apply poses immediately to avoid feedback loops.
- Panels, controls, chips, ranges, scroll areas, and focus rings share global CSS tokens and reusable UI primitives.
- Module switches use short opacity/position transitions with `MotionConfig reducedMotion="user"` and a global reduced-motion CSS fallback.
- The sidebar lists only implemented modules; no planned or coming-soon items are shown.
- Responsive layouts keep desktop sidebars on large screens, stack panels on narrow screens, hide the inactive sidebar-label toggle below `xl`, and let comparison viewports split from `lg` upward.
- No optional audio was added: there is no suitable license-cleared sound set or dependency-free synth requirement in this milestone, so placeholder sounds were avoided.
- Production bundling splits React, motion, icons, state, R3F, Drei, Three.js addons, and Three.js core into cached vendor chunks; the remaining `three-core` chunk is a single upstream module.

## Requirements

- Node `20.19+` or `22.12+`
- npm

## Setup

```bash
npm install
cp .env.example .env
# Add your DeepSeek key to .env (server-side only)
npm run dev:server
npm run dev
```

`npm run dev:server` starts the lightweight API proxy on `http://localhost:8787`. Vite proxies `/api/*` requests to it during development.

## Chemical Species Explorer

- **Data source**: PubChem PUG REST for chemical properties and SDF structures (authoritative).
- **AI explanations**: DeepSeek via server-side proxy endpoint `/api/explain-species`. The key is read from `DEEPSEEK_API_KEY` and never exposed to the browser.
- **Initial supported species**: F⁻, Cl⁻, NO₃⁻, NO₂⁻, SO₄²⁻, PO₄³⁻, CO₃²⁻, NH₄⁺, OH⁻.
- **Structure handling**: attempts PubChem 3D SDF, falls back to 2D SDF, then monatomic/supported fallback. Atom coordinates are never fabricated as PubChem data.
- **Formation visualizations**: curated for simple ion electron-gain cases and conceptual/labelled for polyatomic ions; no fake reaction mechanisms or kinetics.

## Validation

```bash
npm install
npm run build
npm run lint
npm test
```

## Project structure

```text
src/
  components/
    builder/
    layout/
    ui/
    laboratory/
  three/
    scene/
    atoms/
    bonds/
    controls/
    effects/
    theme.ts
  chemistry/
    core/
    dipole/
    elements/
    geometry/
    substitution/
    validation/
    polarity/
    reactions/
  data/
    molecules/
    reactions/
  store/
    slices/
  hooks/
  utils/
  types/
  tests/
```

See `ARCHITECTURE.md` for layer responsibilities and `DEVELOPMENT_PLAN.md` for implementation phases.
