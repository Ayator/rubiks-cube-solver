# React Rubik's Cube Simulator

A 3D Rubik's Cube simulator built with React, TypeScript, and Three.js, maintaining object-oriented design principles from the original Unity implementation.

## Project Structure

```
rubiks-cube-react/
├── src/
│   ├── components/
│   │   ├── RubiksCube.tsx
│   │   ├── Controls.tsx
│   │   └── CubeRenderer.tsx
│   ├── models/
│   │   ├── CubeModel.ts
│   │   ├── Cubie.ts
│   │   ├── Sticker.ts
│   │   └── Types.ts
│   ├── utils/
│   │   ├── MathUtils.ts
│   │   └── KeyboardHandler.ts
│   ├── App.tsx
│   └── index.tsx
├── package.json
├── tsconfig.json
└── README.md
```

## Installation

```bash
npm create vite@latest rubiks-cube-react -- --template react-ts
cd rubiks-cube-react
npm install three @types/three @react-three/fiber @react-three/drei
npm install lucide-react
```

## Dependencies

- **React 18+**: Core framework
- **TypeScript**: Type safety and OOP support
- **Three.js**: 3D graphics engine
- **@react-three/fiber**: React renderer for Three.js
- **@react-three/drei**: Useful Three.js helpers for React
- **Vite**: Build tool and dev server

## Usage

```bash
npm run dev
```

### Controls

- **R, U, F, L, D, B**: Execute face rotations
- **Shift + [Move]**: Execute prime (counterclockwise) moves
- **+/-**: Increase/decrease cube size
- **Mouse**: Rotate camera view
- **Scroll**: Zoom in/out