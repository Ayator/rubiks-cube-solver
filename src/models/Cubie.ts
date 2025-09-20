import { Vector3D, CubieData } from './Types';
import { Sticker } from './Sticker';
import { MathUtils } from '../utils/MathUtils';

export class Cubie {
  public position: Vector3D;
  public rotation: Vector3D = { x: 0, y: 0, z: 0 };

  public stickers: Sticker[];
  public type: 'corner' | 'edge' | 'center';
  public name: string;
  public id: string;

  // Animation fields for interpolation
  public startPosition?: Vector3D;
  public targetPosition?: Vector3D;
  
  // Add startRotation and targetRotation for animation
  public startRotation?: Vector3D;
  public targetRotation?: Vector3D;


  constructor(
    position: Vector3D, 
    type: 'corner' | 'edge' | 'center', 
    name: string,
    id: string
  ) {
    this.position = position;
    this.type = type;
    this.name = name;
    this.id = id;
    this.stickers = [];
  }

  /**
   * Creates corner cubie with 3 stickers
   */
  static createCorner(coordinates: Vector3D, cubeSize: number, cornerIndex: number, cubeOrigin: Vector3D): Cubie {
    const position: Vector3D = {
      x: coordinates.x * (cubeSize - 1),
      y: coordinates.y * (cubeSize - 1),
      z: coordinates.z * (cubeSize - 1)
    };

    const name = `Corner${coordinates.x}${coordinates.y}${coordinates.z}`;
    const id = `corner-${cornerIndex}`;
    const cubie = new Cubie(position, 'corner', name, id);

    // Calculate piece direction
    const pieceDirection = MathUtils.getPieceDirection(position, cubeOrigin);
    
    // Create stickers
    cubie.stickers = Sticker.createCornerStickers(position, pieceDirection, name);

    return cubie;
  }

  /**
   * Creates edge cubie with 2 stickers
   */
  static createEdge(
    edgeCoordinates: Vector3D,
    pieceIndex: number,
    cubeSize: number,
    edgeIndex: number,
    cubeOrigin: Vector3D
  ): Cubie {
    // Calculate initial location and delta based on edge coordinates
    let currentEdgeLocation: Vector3D = {
      x: edgeCoordinates.x * cubeOrigin.x,
      y: edgeCoordinates.y * cubeOrigin.y,
      z: edgeCoordinates.z * cubeOrigin.z
    };
    let deltaLocation: Vector3D = { x: 0, y: 0, z: 0 };

    if (edgeCoordinates.x === 1) {
      currentEdgeLocation.x = 1 + pieceIndex;
      deltaLocation.x = 1;
    } else if (edgeCoordinates.y === 1) {
      currentEdgeLocation.y = 1 + pieceIndex;
      deltaLocation.y = 1;
    } else {
      currentEdgeLocation.z = 1 + pieceIndex;
      deltaLocation.z = 1;
    }

    const name = `Edge${edgeCoordinates.x}${edgeCoordinates.y}${edgeCoordinates.z}#${pieceIndex}`;
    const id = `edge-${edgeIndex}-${pieceIndex}`;
    const cubie = new Cubie(currentEdgeLocation, 'edge', name, id);

    // Calculate piece direction
    const pieceDirection = MathUtils.getPieceDirection(currentEdgeLocation, cubeOrigin);
    
    // Create stickers
    cubie.stickers = Sticker.createEdgeStickers(currentEdgeLocation, pieceDirection, deltaLocation, name);

    return cubie;
  }

  /**
   * Creates center cubie with 1 sticker
   */
  static createCenter(
    centerCoordinates: Vector3D,
    jIndex: number,
    kIndex: number,
    cubeSize: number,
    centerIndex: number,
    cubeOrigin: Vector3D
  ): Cubie {
    // Calculate location and deltas based on center coordinates
    let currentCenterLocation = {
      x: centerCoordinates.x * cubeOrigin.x,
      y: centerCoordinates.y * cubeOrigin.y,
      z: centerCoordinates.z * cubeOrigin.z
    };
    let jDeltaLocation: Vector3D = { x: 0, y: 0, z: 0 };
    let kDeltaLocation: Vector3D = { x: 0, y: 0, z: 0 };

    if (centerCoordinates.x % 2 === 0) {
      currentCenterLocation.y = 1 + jIndex;
      currentCenterLocation.z = 1 + kIndex;
      jDeltaLocation.y = 1;
      kDeltaLocation.z = 1;
    } else if (centerCoordinates.y % 2 === 0) {
      currentCenterLocation.x = 1 + jIndex;
      currentCenterLocation.z = 1 + kIndex;
      jDeltaLocation.x = 1;
      kDeltaLocation.z = 1;
    } else {
      currentCenterLocation.x = 1 + jIndex;
      currentCenterLocation.y = 1 + kIndex;
      jDeltaLocation.x = 1;
      kDeltaLocation.y = 1;
    }

    const name = `Center${centerCoordinates.x}${centerCoordinates.y}${centerCoordinates.z}#${jIndex}${kIndex}`;
    const id = `center-${centerIndex}-${jIndex}-${kIndex}`;
    const cubie = new Cubie(currentCenterLocation, 'center', name, id);

    // Calculate piece direction
    const pieceDirection = MathUtils.getPieceDirection(currentCenterLocation, cubeOrigin);
    
    // Create stickers
    cubie.stickers = Sticker.createCenterSticker(
      currentCenterLocation, 
      pieceDirection, 
      jDeltaLocation, 
      kDeltaLocation, 
      name
    );

    return cubie;
  }

  /**
   * Updates cubie position and all sticker positions
   */
  public updatePosition(newPosition: Vector3D): void {
    // const deltaPosition: Vector3D = {
    //   x: newPosition.x - this.position.x,
    //   y: newPosition.y - this.position.y,
    //   z: newPosition.z - this.position.z
    // };

    this.position = newPosition;

    // Update all sticker positions
    // this.stickers.forEach(sticker => {
    //   sticker.updatePosition({
    //     x: sticker.position.x + deltaPosition.x,
    //     y: sticker.position.y + deltaPosition.y,
    //     z: sticker.position.z + deltaPosition.z
    //   });
    // });
  }

  /**
   * Sets position animation targets (for interpolation)
   */
  public setPositionAnimation(start: Vector3D, target: Vector3D) {
    this.startPosition = { ...start };
    this.targetPosition = { ...target };
  }

  /**
   * Sets rotation animation targets (for interpolation)
   */
  public setRotationAnimation(start: Vector3D, target: Vector3D) {
    this.startRotation = { ...start };
    this.targetRotation = { ...target };
  }

  /**
   * Interpolates current cubie position (t in [0,1])
   */
  public interpolatePosition(t: number) {
    if (this.startPosition && this.targetPosition) {
      this.position = {
        x: this.startPosition.x + (this.targetPosition.x - this.startPosition.x) * t,
        y: this.startPosition.y + (this.targetPosition.y - this.startPosition.y) * t,
        z: this.startPosition.z + (this.targetPosition.z - this.startPosition.z) * t
      };
    }
    // Also interpolate all stickers if they're animatable
    // this.stickers.forEach(sticker => {
    //   if (typeof sticker.interpolate === "function") {
    //     sticker.interpolate(t);
    //   }
    // });
  }

  /**
   * Interpolates current cubie rotation (t in [0,1])
   */
  public interpolateRotation(t: number) {
    if (this.startRotation && this.targetRotation) {
      this.rotation = {
        x: this.startRotation.x + (this.targetRotation.x - this.startRotation.x) * t,
        y: this.startRotation.y + (this.targetRotation.y - this.startRotation.y) * t,
        z: this.startRotation.z + (this.targetRotation.z - this.startRotation.z) * t,
      };
    }
  }

  /**
   * Rotates cubie around origin using rotation matrix
   * (For instant application; animation uses setAnimation/interpolate)
   */
  public rotate(rotationMatrix: number[][], origin: Vector3D): void {
    // Translate to origin
    const translatedPosition = {
      x: this.position.x - origin.x,
      y: this.position.y - origin.y,
      z: this.position.z - origin.z
    };

    // Apply rotation
    const rotatedPosition = MathUtils.multiplyMatrixVector(rotationMatrix, translatedPosition);

    // Translate back and round to handle floating point precision
    const finalPosition = MathUtils.roundVector({
      x: rotatedPosition.x + origin.x,
      y: rotatedPosition.y + origin.y,
      z: rotatedPosition.z + origin.z
    });

    this.updatePosition(finalPosition);

    // Update all sticker positions
    this.stickers.forEach(sticker => {
      const newPosition = MathUtils.multiplyMatrixVector(rotationMatrix, sticker.position);
      sticker.scale = MathUtils.multiplyMatrixVector(rotationMatrix, sticker.scale);
      sticker.updatePosition({
        x: newPosition.x,
        y: newPosition.y,
        z: newPosition.z
      });
    });
  }

  /**
   * Gets cubie data for rendering
   */
  public getData(): CubieData {
    return {
      position: this.position,
      rotation: this.rotation,
      stickers: this.stickers.map(sticker => sticker.getData()),
      type: this.type,
      name: this.name
    };
  }

  /**
   * Creates a clone of this cubie
   */
  public clone(): Cubie {
    const clone = new Cubie(
      { ...this.position },
      this.type,
      this.name,
      this.id
    );
    
    clone.stickers = this.stickers.map(sticker => 
      new Sticker(
        sticker.side,
        { ...sticker.position },
        { ...sticker.scale },
        sticker.id
      )
    );

    return clone;
  }
}