import { Side, Vector3D, StickerData } from './Types';

export class Sticker {
  public side: Side;
  public position: Vector3D;
  public scale: Vector3D;
  public id: string;

  // Animation fields for interpolation
  public startPosition?: Vector3D;
  public targetPosition?: Vector3D;

  constructor(side: Side, position: Vector3D, scale: Vector3D, id: string) {
    this.side = side;
    this.position = position;
    this.scale = scale;
    this.id = id;
  }

  /**
   * Determines sticker side based on local position relative to cubie
   */
  static getSideFromVector3(localPosition: Vector3D): Side {
    if (localPosition.x <= -0.5) return Side.L;      // Left (negative X)
    if (localPosition.x >= 0.5) return Side.R;       // Right (positive X)
    if (localPosition.y <= -0.5) return Side.D;      // Down (negative Y)
    if (localPosition.y >= 0.5) return Side.U;       // Up (positive Y)
    if (localPosition.z <= -0.5) return Side.B;      // Back (negative Z)
    if (localPosition.z >= 0.5) return Side.F;       // Front (positive Z)
    return Side.NULL;                                // Internal/null
  }

  /**
   * Creates stickers for a corner piece (3 stickers)
   */
  static createCornerStickers(piecePosition: Vector3D, pieceDirection: Vector3D, cubieName: string): Sticker[] {
    const stickers: Sticker[] = [];

    // X-axis sticker
    const xScale: Vector3D = { x: 0.05, y: 0.9, z: 0.9 };
    const xLocalPosition: Vector3D = { x: pieceDirection.x / 2, y: 0, z: 0 };
    const xSide = Sticker.getSideFromVector3(xLocalPosition);
    stickers.push(new Sticker(xSide, xLocalPosition, xScale, `${cubieName}-x`));

    // Y-axis sticker
    const yScale: Vector3D = { x: 0.9, y: 0.05, z: 0.9 };
    const yLocalPosition: Vector3D = { x: 0, y: pieceDirection.y / 2, z: 0 };
    const ySide = Sticker.getSideFromVector3(yLocalPosition);
    stickers.push(new Sticker(ySide, yLocalPosition, yScale, `${cubieName}-y`));

    // Z-axis sticker
    const zScale: Vector3D = { x: 0.9, y: 0.9, z: 0.05 };
    const zLocalPosition: Vector3D = { x: 0, y: 0, z: pieceDirection.z / 2 };
    const zSide = Sticker.getSideFromVector3(zLocalPosition);
    stickers.push(new Sticker(zSide, zLocalPosition, zScale, `${cubieName}-z`));

    return stickers;
  }

  /**
   * Creates stickers for an edge piece (2 stickers)
   */
  static createEdgeStickers(piecePosition: Vector3D, pieceDirection: Vector3D, deltaLocation: Vector3D, cubieName: string): Sticker[] {
    const stickers: Sticker[] = [];

    // Create stickers for axes that are not being modified by deltaLocation
    if (deltaLocation.x === 0) {
      const xScale: Vector3D = { x: 0.05, y: 0.9, z: 0.9 };
      const xLocalPosition: Vector3D = { x: pieceDirection.x / 2, y: 0, z: 0 };
      const xSide = Sticker.getSideFromVector3(xLocalPosition);
      stickers.push(new Sticker(xSide, xLocalPosition, xScale, `${cubieName}-x`));
    }

    if (deltaLocation.y === 0) {
      const yScale: Vector3D = { x: 0.9, y: 0.05, z: 0.9 };
      const yLocalPosition: Vector3D = { x: 0, y: pieceDirection.y / 2, z: 0 };
      const ySide = Sticker.getSideFromVector3(yLocalPosition);
      stickers.push(new Sticker(ySide, yLocalPosition, yScale, `${cubieName}-y`));
    }

    if (deltaLocation.z === 0) {
      const zScale: Vector3D = { x: 0.9, y: 0.9, z: 0.05 };
      const zLocalPosition: Vector3D = { x: 0, y: 0, z: pieceDirection.z / 2 };
      const zSide = Sticker.getSideFromVector3(zLocalPosition);
      stickers.push(new Sticker(zSide, zLocalPosition, zScale, `${cubieName}-z`));
    }

    return stickers;
  }

  /**
   * Creates sticker for a center piece (1 sticker)
   */
  static createCenterSticker(piecePosition: Vector3D, pieceDirection: Vector3D, jDeltaLocation: Vector3D, kDeltaLocation: Vector3D, cubieName: string): Sticker[] {
    const stickers: Sticker[] = [];
    const combinedDelta = {
      x: jDeltaLocation.x + kDeltaLocation.x,
      y: jDeltaLocation.y + kDeltaLocation.y,
      z: jDeltaLocation.z + kDeltaLocation.z
    };

    // Create sticker for the axis not being modified by any deltaLocation
    if (combinedDelta.x === 0) {
      const xScale: Vector3D = { x: 0.05, y: 0.9, z: 0.9 };
      const xLocalPosition: Vector3D = { x: pieceDirection.x / 2, y: 0, z: 0 };
      const xSide = Sticker.getSideFromVector3(xLocalPosition);
      stickers.push(new Sticker(xSide, xLocalPosition, xScale, `${cubieName}-x`));
    } else if (combinedDelta.y === 0) {
      const yScale: Vector3D = { x: 0.9, y: 0.05, z: 0.9 };
      const yLocalPosition: Vector3D = { x: 0, y: pieceDirection.y / 2, z: 0 };
      const ySide = Sticker.getSideFromVector3(yLocalPosition);
      stickers.push(new Sticker(ySide, yLocalPosition, yScale, `${cubieName}-y`));
    } else {
      const zScale: Vector3D = { x: 0.9, y: 0.9, z: 0.05 };
      const zLocalPosition: Vector3D = { x: 0, y: 0, z: pieceDirection.z / 2 };
      const zSide = Sticker.getSideFromVector3(zLocalPosition);
      stickers.push(new Sticker(zSide, zLocalPosition, zScale, `${cubieName}-z`));
    }

    return stickers;
  }

  /**
   * Updates sticker position after rotation
   */
  public updatePosition(newPosition: Vector3D): void {
    // console.log("sticker old ", this.position);
    // console.log("sticker new ", newPosition);
    this.position = newPosition;
  }

  /**
   * Sets the sticker animation targets for smooth move (optional, used in animation)
   */
  public setAnimation(start: Vector3D, target: Vector3D) {
    this.startPosition = { ...start };
    this.targetPosition = { ...target };
  }

  /**
   * Interpolates current sticker position (t in [0,1])
   */
  public interpolate(t: number) {
    if (this.startPosition && this.targetPosition) {
      this.position = {
        x: this.startPosition.x + (this.targetPosition.x - this.startPosition.x) * t,
        y: this.startPosition.y + (this.targetPosition.y - this.startPosition.y) * t,
        z: this.startPosition.z + (this.targetPosition.z - this.startPosition.z) * t
      };
    }
  }

  /**
   * Gets sticker data for rendering
   */
  public getData(): StickerData {
    return {
      side: this.side,
      position: this.position,
      scale: this.scale
    };
  }
}