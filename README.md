# GraphCore — Interactive 3D Optical Processor Emulator

A Progressive Web App (PWA) that emulates a programmable photonic graphene processor with 256-state spectral logic.

## Overview

GraphCore is a conceptual computing architecture that proposes a radically new paradigm: a photonic processor built on a programmable graphene substrate where hardware architecture is dynamically encoded and executed via light. This emulator provides an interactive 3D visualization of the processor, allowing users to explore and operate a virtual GraphCore processor.

**This is a conceptual research proposal, not a claim of existing hardware.**

## Features

### 3D Visualization
- Real-time 3D rendering of the GraphCore processor using Three.js and React Three Fiber
- Graphene-based computational substrate with animated lattice
- Programmable optical waveguides with dynamic signal routing
- Optical interference nodes with visual feedback
- Photonic signal propagation with wavelength and phase modulation
- Optical memory and cavity loops
- Full camera controls (orbit, zoom, pan, preset views)

### Functional Processor Emulator
- **Spectral Logic Model**: 16 wavelengths × 16 phases = 256 spectral states
- **State Formula**: `SpectralState = (λ_index × 16) + φ_index`
- **Primitive Operations**:
  - `ADD_spectral(A, B)` — Additive interference augmenting wavelength parity
  - `SHIFT_spectral(A)` — Phase modulation for controlled logical escalation
  - `MAP_spectral(A)` — Topological relocation across routing domain
  - `INTERFERE(A, B)` — Forced collision in confinement loop for non-linear derivation
- Animated signal propagation connected to actual computation

### Interactive Control Panel
- Processor status (START/PAUSE/RESET)
- Input A and Input B spectral state selectors
- Wavelength (λ) and Phase (φ) index controls
- Operation selector with descriptions
- Real-time spectral state viewer (256-state grid)
- Output state inspection
- Active computational nodes monitoring

### Technical Specification Panel
- Architecture: Software-defined photonic substrate
- Computational medium: Graphene (conceptual)
- Logic model: Spectral Base-256
- 16 wavelength dimensions, 16 phase dimensions
- 256 total spectral states
- Computational primitives: ADD / SHIFT / MAP / INTERFERE
- Execution model: Optical interference and continuous signal propagation
- Status: Conceptual research proposal, v0.1

### Internationalization
- Norwegian Bokmål (NO) — default
- English (EN)
- Complete translation of all UI elements, tooltips, and specifications

### PWA Features
- Installable on desktop and mobile
- Offline-capable application shell
- Service worker with caching strategies
- Web app manifest with icons
- Responsive design for all screen sizes

## Getting Started

### Prerequisites
- Node.js 18+
- npm 9+

### Installation

```bash
cd GraphCore
npm install
```

### Development

```bash
npm run dev
```

Open http://localhost:5173/GraphCore-Interactive-3D-Optical-Processor-Emulator/

### Production Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Deployment

This project is configured for GitHub Pages deployment at:
https://github.com/muracciolei/GraphCore-Interactive-3D-Optical-Processor-Emulator.git

The `base` path in `vite.config.ts` is set to `/GraphCore-Interactive-3D-Optical-Processor-Emulator/` for GitHub Pages.

## Architecture

```
src/
├── main.tsx                 # Application entry point
├── App.tsx                  # Main app component
├── i18n.ts                  # Internationalization (NO/EN)
├── index.css                # Global styles with Tailwind CSS v4
├── types/
│   └── index.ts             # TypeScript types and constants
├── engine/
│   └── simulation.ts        # GraphCore simulation engine
├── components/
│   ├── canvas/
│   │   └── GraphCoreProcessor.tsx  # 3D visualization
│   └── ui/
│       ├── ControlPanel.tsx        # Main control interface
│       ├── SpectralViewer.tsx      # 256-state grid viewer
│       ├── SpecificationPanel.tsx  # Technical specs & header/footer
│       └── UIPrimitives.tsx        # Reusable UI components
```

## Scientific Integrity

This emulator implements a **mathematical simulation** of a **theoretical architecture**. It explicitly distinguishes between:

1. **Theoretical Architecture** — The GraphCore concept as described in the research paper
2. **Mathematical Simulation** — The implemented computational model with deterministic operations
3. **Visual Representation** — The 3D visualization for educational and exploratory purposes
4. **Experimentally Validated Hardware** — None; this is a conceptual proposal

The application never claims that the virtual processor proves physical feasibility, real-world computational speed, energy efficiency, or manufacturing readiness.

## References

- **Visual Reference**: https://graphcore-7g9dxt.freebuff.site
- **Technical Paper**: https://muracciolei.github.io/graphcore-paper/
- **Author**: Ivan Muracciole
- **Version**: 0.1 (March 2026)

## License

This project is a conceptual research prototype. See the technical paper for details on the GraphCore architecture.

## Acknowledgments

Built with:
- React 19 + TypeScript
- Three.js + React Three Fiber + React Three Drei
- Vite + PWA plugin
- Tailwind CSS v4
- i18next for internationalization
- Zustand for state management