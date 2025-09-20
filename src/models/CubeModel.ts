import { Cubie } from './Cubie';
import { MathUtils } from '../utils/MathUtils';
import {
  Vector3D,
  MoveData,
  QueuedMove,
  AnimationState,
  ANIMATION_BASE_DURATION,
  ANIMATION_SPEED_MULTIPLIERS
} from './Types';

export class CubeModel {
  private cubeSize: number;
  private cubies: Cubie[];
  private cubeOrigin: Vector3D;

  // Animation & Move Queue
  private moveQueue: QueuedMove[] = [];
  private animation: AnimationState = {
    animating: false,
    progress: 0,
    queuedMoves: [],
    currentMove: null,
    groupCenter: { x: 0, y: 0, z: 0 },
    rotationAxis: { x: 0, y: 0, z: 0 },
    rotationAngle: 0,
    affectedCubieIndices: [],
    startAngles: new Map(),
    targetAngles: new Map(),
    startTimestamp: 0,
    duration: ANIMATION_BASE_DURATION
  };
  
  // Predefined mappings from Unity version
  private readonly EDGE_MAP: Vector3D[] = [
    { x: 1, y: 2, z: 0 }, { x: 0, y: 2, z: 1 }, { x: 2, y: 2, z: 1 }, { x: 1, y: 2, z: 2 }, // Top edges
    { x: 0, y: 1, z: 2 }, { x: 2, y: 1, z: 2 },                                             // Middle edges
    { x: 1, y: 0, z: 2 }, { x: 0, y: 0, z: 1 }, { x: 2, y: 0, z: 1 }, { x: 1, y: 0, z: 0 }, // Bottom edges
    { x: 0, y: 1, z: 0 }, { x: 2, y: 1, z: 0 }                                              // Side edges
  ];

  private readonly CENTER_MAP: Vector3D[] = [
    { x: 1, y: 2, z: 1 }, { x: 1, y: 1, z: 2 }, { x: 1, y: 0, z: 1 }, // Top, Right, Bottom
    { x: 1, y: 1, z: 0 }, { x: 0, y: 1, z: 1 }, { x: 2, y: 1, z: 1 }  // Left, Front, Back
  ];

  private readonly MOVE_DATA: Record<string, MoveData> = {    
    R: { corners: [7, 5, 3, 1], edges: [11, 8, 5, 2], centers: [5], rotation: { x: -Math.PI/2, y: 0, z: 0 } },
    U: { corners: [0, 1, 3, 2], edges: [0, 2, 3, 1], centers: [0], rotation: { x: 0, y: -Math.PI/2, z: 0 } },
    F: { corners: [2, 3, 5, 4], edges: [3, 5, 6, 4], centers: [1], rotation: { x: 0, y: 0, z: -Math.PI/2 } },
    L: { corners: [0, 2, 4, 6], edges: [1, 4, 7, 10], centers: [4], rotation: { x: Math.PI/2, y: 0, z: 0 } },
    D: { corners: [4, 5, 7, 6], edges: [6, 8, 9, 7], centers: [2], rotation: { x: 0, y: Math.PI/2, z: 0 } },
    B: { corners: [0, 6, 7, 1], edges: [0, 10, 9, 11], centers: [3], rotation: { x: 0, y: 0, z: Math.PI/2 } }
  };

  constructor(cubeSize: number = 3) {
    this.cubeSize = Math.max(2, cubeSize); // Minimum cube size is 2x2
    this.cubeOrigin = MathUtils.getCubeOrigin(this.cubeSize);
    this.cubies = [];
    this.generateCube();
  }

  /**
   * Generates the complete cube with all pieces
   */
  private generateCube(): void {
    this.cubies = [];
    this.generateCorners();
    this.generateEdges();
    this.generateCenters();
    this.moveQueue = [];
    this.animation = {
      animating: false,
      progress: 0,
      queuedMoves: [],
      currentMove: null,
      rotationAxis: { x: 0, y: 0, z: 0 },
      affectedCubieIndices: [],
      startAngles: new Map(),
      targetAngles: new Map(),
      startTimestamp: 0,
      duration: ANIMATION_BASE_DURATION
    };
  }

  /**
   * Generates 8 corner pieces
   * x is R
   * y is U
   * z is F
   */
  private generateCorners(): void {
    for (let i = 0; i < 8; i++) {
      /* mapping to my preferred locations
        * 0 to 010 | 1 to 110
        * 2 to 011 | 3 to 111
        * 4 to 001 | 5 to 101
        * 6 to 000 | 7 to 100
        * */
      const cornerLocation = (i + (1 << ((i >> 1) % 3 + 1))) % 8;
      const cornerCoordinates: Vector3D = {
        x: cornerLocation & 1,
        y: (cornerLocation & 2) >> 1,
        z: cornerLocation >> 2
      };

      const corner = Cubie.createCorner(cornerCoordinates, this.cubeSize, i, this.cubeOrigin);
      this.cubies.push(corner);
    }
  }

  /**
   * Generates edge pieces
   */
  private generateEdges(): void {
    for (let i = 0; i < 12; i++) {
      const edgeCoordinates = this.EDGE_MAP[i];
      
      for (let j = 0; j < this.cubeSize - 2; j++) {
        const edge = Cubie.createEdge(edgeCoordinates, j, this.cubeSize, i, this.cubeOrigin);
        this.cubies.push(edge);
      }
    }
  }

  /**
   * Generates center pieces
   */
  private generateCenters(): void {
    for (let i = 0; i < 6; i++) {
      const centerCoordinates = this.CENTER_MAP[i];
      
      for (let j = 0; j < this.cubeSize - 2; j++) {
        for (let k = 0; k < this.cubeSize - 2; k++) {
          const center = Cubie.createCenter(centerCoordinates, j, k, this.cubeSize, i, this.cubeOrigin);
          this.cubies.push(center);
        }
      }
    }
  }

  /**
   * Adds a move to the queue and starts animation if needed
   */
  public queueMove(move: string, clockwise: boolean = true): void {
    this.moveQueue.push({ move, clockwise });
    if (!this.animation.animating) {
      this.processNextMove();
    }
  }

  /**
   * Processes the next move in the queue
   */
  private processNextMove(): void {
    if (this.moveQueue.length === 0) {
      this.animation.animating = false;
      this.animation.currentMove = null;
      this.animation.queuedMoves = [];
      return;
    }
    const currentMove = this.moveQueue.shift()!;
    const moveData = this.MOVE_DATA[currentMove.move.toUpperCase()];
    if (!moveData) {
      this.processNextMove();
      return;
    }

    // Animation setup
    const pieces = this.getPiecesIndexes(moveData.corners, moveData.edges, moveData.centers);
    const queueSize = this.moveQueue.length; // Remaining moves after this one
    const speedMultiplier = 
      ANIMATION_SPEED_MULTIPLIERS[Math.min(queueSize, ANIMATION_SPEED_MULTIPLIERS.length - 1)];
    const duration = ANIMATION_BASE_DURATION / speedMultiplier;

    // Set up animation state
    this.animation = {
      animating: true,
      progress: 0,
      queuedMoves: this.moveQueue.slice(),
      currentMove,
      rotationAxis: moveData.rotation,
      affectedCubieIndices: pieces,
      startAngles: new Map(),
      targetAngles: new Map(),
      startTimestamp: performance.now(),
      duration
    };


    // When queueing a move, for each affected cubie:
    pieces.forEach(idx => {
      const cubie = this.cubies[idx];

      cubie.setPositionAnimation(
        cubie.position,
        this.getRotatedPosition(
          cubie,
          moveData.rotation,
          currentMove.clockwise
        )
      );

      cubie.setRotationAnimation(
        cubie.rotation,
        {
          x: cubie.rotation.x + moveData.rotation.x * (currentMove.clockwise ? 1 : -1),
          y: cubie.rotation.y + moveData.rotation.y * (currentMove.clockwise ? 1 : -1),
          z: cubie.rotation.z + moveData.rotation.z * (currentMove.clockwise ? 1 : -1)
        }
      );
    });
  }

  /**
   * Called on each animation tick, progressing the current move
   * Returns true if animation is ongoing
   */
  public updateAnimation(now: number): boolean {
    if (!this.animation.animating) return false;
    const anim = this.animation;
    const t = Math.min(1.0, (now - anim.startTimestamp) / anim.duration);
    const progress = MathUtils.easeInOutCubic(t);

    // Interpolate all affected cubie positions
    anim.affectedCubieIndices.forEach(idx => {
      const cubie = this.cubies[idx];
      if (cubie.startPosition && cubie.targetPosition) cubie.interpolatePosition(progress);
      if (cubie.startRotation && cubie.targetRotation) cubie.interpolateRotation(progress);
    });

    if (t >= 1.0) {
      // Finalize move at the end
      anim.affectedCubieIndices.forEach(idx => {
        const cubie = this.cubies[idx];
        cubie.updatePosition(cubie.targetPosition!);
        // Clear anim positions
        cubie.startPosition = undefined;
        cubie.targetPosition = undefined;
      });
      // Actually update logical cubie array to reflect the completed move
      this.doPermutation(anim.affectedCubieIndices, anim.currentMove!.clockwise);
      // Start next move if queue is not empty
      this.processNextMove();
      return false;
    }
    return true;
  }

  /**
   * Determines position after rotation for animation
   */
  private getRotatedPosition(
    cubie: Cubie,
    rotation: Vector3D,
    isClockwise: boolean
  ): Vector3D {
    // Determine which axis/angle
    let rotationMatrix: number[][];
    let angle =
      rotation.x !== 0
        ? rotation.x
        : rotation.y !== 0
        ? rotation.y
        : rotation.z;

    const axis = rotation.x !== 0 ? 'x' : rotation.y !== 0 ? 'y' : 'z';
    rotationMatrix =
      axis === 'x'
        ? MathUtils.getXRotationMatrix(isClockwise === (angle > 0) ? 90 : -90)
        : axis === 'y'
        ? MathUtils.getYRotationMatrix(isClockwise === (angle > 0) ? 90 : -90)
        : MathUtils.getZRotationMatrix(isClockwise === (angle > 0) ? 90 : -90);

    const translated = {
      x: cubie.position.x - this.cubeOrigin.x,
      y: cubie.position.y - this.cubeOrigin.y,
      z: cubie.position.z - this.cubeOrigin.z
    };
    const rotatedPosition = MathUtils.multiplyMatrixVector(rotationMatrix, translated);
    return MathUtils.roundVector({
      x: rotatedPosition.x + this.cubeOrigin.x,
      y: rotatedPosition.y + this.cubeOrigin.y,
      z: rotatedPosition.z + this.cubeOrigin.z
    });
  }

  /**
   * Gets piece indexes for a move
   */
  private getPiecesIndexes(corners: number[], edges: number[], centers: number[]): number[] {
    const piecesIndexes: number[] = [];

    // Add corners
    corners.forEach(i => piecesIndexes.push(i));

    // Add edges
    for (let j = 0; j < this.cubeSize - 2; j++) {
      edges.forEach(i => {
        piecesIndexes.push(8 + i * (this.cubeSize - 2) + j);
      });
    }

    // Add centers
    for (let k = 0; k < this.cubeSize - 2; k++) {
      for (let j = 0; j < this.cubeSize - 2; j++) {
        centers.forEach(i => {
          piecesIndexes.push(8 + 12 * (this.cubeSize - 2) + i * (this.cubeSize - 2) * (this.cubeSize - 2) + j * (this.cubeSize - 2) + k);
        });
      }
    }

    return piecesIndexes;
  }

  /**
   * Executes a face rotation
   */
  public executeMove(move: string, clockwise: boolean = true): void {
    const moveData = this.MOVE_DATA[move.toUpperCase()];
    if (!moveData) return;

    const pieces = this.getPiecesIndexes(moveData.corners, moveData.edges, moveData.centers);
    this.doMove(pieces, moveData.rotation, clockwise);
    this.doPermutation(pieces, clockwise);
  }

  /**
   * Physically rotates pieces in 3D space
   */
  private doMove(pieces: number[], rotation: Vector3D, isClockwise: boolean): void {
    let rotationMatrix: number[][];
    let angle =
      rotation.x !== 0
        ? rotation.x
        : rotation.y !== 0
        ? rotation.y
        : rotation.z;

    if (rotation.x !== 0) {
      rotationMatrix = MathUtils.getXRotationMatrix(isClockwise === (angle > 0) ? 90 : -90);
    } else if (rotation.y !== 0) {
      rotationMatrix = MathUtils.getYRotationMatrix(isClockwise === (angle > 0) ? 90 : -90);
    } else {
      rotationMatrix = MathUtils.getZRotationMatrix(isClockwise === (angle > 0) ? 90 : -90);
    }
    
    pieces.forEach(pieceIndex => {
      if (pieceIndex < this.cubies.length) {
        this.cubies[pieceIndex].rotate(rotationMatrix, this.cubeOrigin);
      }
    });
  }

  /**
   * Updates internal piece array to reflect new positions (permutation)
   */
  private doPermutation(pieces: number[], isClockwise: boolean): void {
    const nPieces = 4 + 4 * (this.cubeSize - 2); // Ignore centers for permutation
    const affectedPieces = pieces.slice(0, nPieces);

    for (let i = 0; i < affectedPieces.length; i += 4) {
      const cycle = [
        affectedPieces[i],
        affectedPieces[i + 1],
        affectedPieces[i + 2],
        affectedPieces[i + 3]
      ];

      // Perform 4-cycle permutation
      if (isClockwise) {
        const temp = this.cubies[cycle[0]];
        this.cubies[cycle[0]] = this.cubies[cycle[3]];
        this.cubies[cycle[3]] = this.cubies[cycle[2]];
        this.cubies[cycle[2]] = this.cubies[cycle[1]];
        this.cubies[cycle[1]] = temp;
      } else {
        const temp = this.cubies[cycle[0]];
        this.cubies[cycle[0]] = this.cubies[cycle[1]];
        this.cubies[cycle[1]] = this.cubies[cycle[2]];
        this.cubies[cycle[2]] = this.cubies[cycle[3]];
        this.cubies[cycle[3]] = temp;
      }
    }
  }

  /**
   * Executes a scramble sequence
   */
  public scramble(moves: number = 20): string[] {
    const moveNames = ['R', 'U', 'F', 'L', 'D', 'B'];
    const sequence: string[] = [];

    for (let i = 0; i < moves; i++) {
      const move = moveNames[Math.floor(Math.random() * moveNames.length)];
      const prime = Math.random() < 0.5;
      const notation = prime ? `${move}'` : move;
      
      this.executeMove(move, !prime);
      sequence.push(notation);
    }

    return sequence;
  }

  /**
   * Changes cube size and regenerates
   */
  public resize(newSize: number): void {
    if (newSize >= 2 && newSize !== this.cubeSize) {
      this.cubeSize = newSize;
      this.cubeOrigin = MathUtils.getCubeOrigin(this.cubeSize);
      this.generateCube();
    }
  }

  // Getters
  public getCubies(): Cubie[] {
    return [...this.cubies]; // Return copy to prevent external modification
  }

  public getCubeSize(): number {
    return this.cubeSize;
  }

  public getCubeOrigin(): Vector3D {
    return { ...this.cubeOrigin };
  }

  public getTotalPieces(): number {
    return 8 + 12 * (this.cubeSize - 2) + 6 * (this.cubeSize - 2) * (this.cubeSize - 2);
  }

  public getCameraPosition(): Vector3D {
    return MathUtils.getCameraPosition(this.cubeSize);
  }

  // Animation getters
  public isAnimating(): boolean {
    return this.animation.animating;
  }
  public getAnimationState(): AnimationState {
    return this.animation;
  }
  public getMoveQueue(): QueuedMove[] {
    return [...this.moveQueue];
  }
}