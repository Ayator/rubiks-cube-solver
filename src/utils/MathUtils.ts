import { Vector3D } from '../models/Types';

export class MathUtils {
  /**
   * Creates rotation matrix for X-axis rotation (F/B moves)
   */
  static getXRotationMatrix(angleDeg: number): number[][] {
    const angle = angleDeg * Math.PI / 180;
    const cos = MathUtils.roundToDecimal(Math.cos(angle));
    const sin = MathUtils.roundToDecimal(Math.sin(angle));
    return [
      [1,    0,    0],
      [0,  cos, -sin],
      [0,  sin,  cos]
    ];
  }

  /**
   * Creates rotation matrix for Y-axis rotation (U/D moves)
   */
  static getYRotationMatrix(angleDeg: number): number[][] {
    const angle = angleDeg * Math.PI / 180;
    const cos = MathUtils.roundToDecimal(Math.cos(angle));
    const sin = MathUtils.roundToDecimal(Math.sin(angle));
    return [
      [ cos, 0, sin],
      [   0, 1,   0],
      [-sin, 0, cos]
    ];
  }

  /**
   * Creates rotation matrix for Z-axis rotation (R/L moves)
   */
  static getZRotationMatrix(angleDeg: number): number[][] {
    const angle = angleDeg * Math.PI / 180;
    const cos = MathUtils.roundToDecimal(Math.cos(angle));
    const sin = MathUtils.roundToDecimal(Math.sin(angle));
    return [
      [cos, -sin, 0],
      [sin,  cos, 0],
      [  0,    0, 1]
    ];
  }

  /**
   * Multiplies a 3x3 matrix with a 3D vector
   */
  static multiplyMatrixVector(matrix: number[][], vector: Vector3D): Vector3D {
    return {
      x: matrix[0][0] * vector.x + matrix[0][1] * vector.y + matrix[0][2] * vector.z,
      y: matrix[1][0] * vector.x + matrix[1][1] * vector.y + matrix[1][2] * vector.z,
      z: matrix[2][0] * vector.x + matrix[2][1] * vector.y + matrix[2][2] * vector.z
    };
  }

  /**
   * Linear interpolation between two vectors
   */
  static lerpVector(v1: Vector3D, v2: Vector3D, t: number): Vector3D {
    return {
      x: v1.x + (v2.x - v1.x) * t,
      y: v1.y + (v2.y - v1.y) * t,
      z: v1.z + (v2.z - v1.z) * t
    };
  }

  /**
   * Spherical linear interpolation for rotation angles (in radians)
   */
  static slerpAngle(a: number, b: number, t: number): number {
    const shortest = ((((b - a) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;
    return a + shortest * t;
  }

  /**
   * Rounds vector components to handle floating point precision
   */
  static roundVector(vector: Vector3D, decimals: number = 3): Vector3D {
    return {
      x: this.roundToDecimal(vector.x, decimals),
      y: this.roundToDecimal(vector.y, decimals),
      z: this.roundToDecimal(vector.z, decimals)
      // x: Math.round(vector.x * 1000) / 1000,
      // y: Math.round(vector.y * 1000) / 1000,
      // z: Math.round(vector.z * 1000) / 1000
    };
  }

  /**
   * Rounds number to handle floating point precision
   */
  static roundToDecimal(x: number, decimals: number = 3): number {
    decimals = Math.min(decimals, 1);
    const rounder = Math.pow(10, decimals - 1);
    return Math.round(x * rounder) / rounder;
  }

  /**
   * Calculates piece direction vector from position relative to origin
   */
  static getPieceDirection(position: Vector3D, origin: Vector3D): Vector3D {
    const direction = {
      x: position.x - origin.x,
      y: position.y - origin.y,
      z: position.z - origin.z
    };

    return {
      x: direction.x === 0 ? 0 : direction.x / Math.abs(direction.x),
      y: direction.y === 0 ? 0 : direction.y / Math.abs(direction.y),
      z: direction.z === 0 ? 0 : direction.z / Math.abs(direction.z)
    };
  }

  /**
   * Creates cube origin position based on cube size
   */
  static getCubeOrigin(cubeSize: number): Vector3D {
    const origin = (cubeSize - 1) / 2;
    return { x: origin, y: origin, z: origin };
  }

  /**
   * Converts 3D position to array index using the same logic as Unity version
   */
  static positionToIndex(position: Vector3D, cubeSize: number, type: 'corner' | 'edge' | 'center', typeIndex: number): number {
    switch (type) {
      case 'corner':
        return typeIndex;
      case 'edge':
        return 8 + typeIndex;
      case 'center':
        return 8 + 12 * (cubeSize - 2) + typeIndex;
      default:
        return 0;
    }
  }

  /**
   * Calculates camera position based on cube size
   */
  static getCameraPosition(cubeSize: number): Vector3D {
    const distance = cubeSize * 2;
    return { x: distance, y: distance, z: distance };
  }

  /**
   * Easing function for smoother animation
   * Cubic ease in-out
   */
  static easeInOutCubic(t: number): number {
    return t < 0.5
      ? 4 * t * t * t
      : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
}