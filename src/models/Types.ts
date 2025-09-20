// Types and enums for the Rubik's Cube
export enum Side {
  F = 'green',    // Green
  B = 'blue',     // Blue  
  U = 'white',    // White
  D = 'yellow',   // Yellow
  R = 'red',      // Red
  L = 'orange',   // Orange
  NULL = 'gray'   // Internal/null color
}

export interface Vector3D {
  x: number;
  y: number;
  z: number;
}

export interface StickerData {
  side: Side;
  position: Vector3D;
  scale: Vector3D;
}

export interface CubieData {
  position: Vector3D;
  rotation: Vector3D;
  stickers: StickerData[];
  type: 'corner' | 'edge' | 'center';
  name: string;
}

// For describing a single queued move
export interface QueuedMove {
  move: string;           // e.g. "R", "F", etc.
  clockwise: boolean;     // true if normal, false if prime (inverse)
}

// For animation state tracking & interpolation
export interface AnimationState {
  animating: boolean;
  progress: number; // 0 to 1.0
  queuedMoves: QueuedMove[];
  currentMove: QueuedMove | null;
  groupCenter: Vector3D;
  rotationAxis: Vector3D;   // Axis for current animation
  rotationAngle:  number; // 0 to 90 deg
  affectedCubieIndices: number[]; // Which cubies are being animated
  startAngles: Map<number, number>; // Starting angles per cubie (keyed by cubie index)
  targetAngles: Map<number, number>; // Ending angles per cubie (keyed by cubie index)
  startTimestamp: number;
  duration: number; // Current move animation duration in milliseconds
}

export interface MoveData {
  corners: number[];
  edges: number[];
  centers: number[];
  rotation: Vector3D;
}

// Animation configuration
export const ANIMATION_BASE_DURATION = 300; // Normal move anim duration in ms
export const ANIMATION_SPEED_MULTIPLIERS = [1, 2, 3, 4, 5, 6]; // 1x, 2x, ..., N× normal speed


export const COLOR_MATERIALS: Record<Side, string> = {
  [Side.F]: '#00e202',  // Green
  [Side.B]: '#017eff',  // Blue
  [Side.U]: '#ffffff',  // White
  [Side.D]: '#f6ff00',  // Yellow
  [Side.R]: '#dd0000',  // Red
  [Side.L]: '#ff8b1a',  // Orange
  [Side.NULL]: '#404040' // Gray
};