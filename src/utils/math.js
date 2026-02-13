/**
 * @fileoverview Mathematical utility functions for the simulation.
 * 
 * These are pure functions used by the simulation and rendering systems.
 * Keeping them separate allows for easier testing and reuse.
 */

/**
 * Clamps a value to a specified range [min, max].
 * Essential for keeping concentrations within valid bounds [0, 1].
 * 
 * @param {number} value - Value to clamp
 * @param {number} min - Minimum allowed value
 * @param {number} max - Maximum allowed value
 * @returns {number} - Clamped value
 * @example
 * clamp(1.5, 0, 1) // returns 1
 * clamp(-0.5, 0, 1) // returns 0
 * clamp(0.5, 0, 1) // returns 0.5
 */
export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/**
 * Computes the discrete Laplacian at a point in a grid using a 5-point stencil.
 * The Laplacian represents the rate at which the average value in a cell's
 * neighborhood differs from the cell's value - essentially measuring "smoothness".
 * 
 * Formula: ∇²X = X[i-1,j] + X[i+1,j] + X[i,j-1] + X[i,j+1] - 4*X[i,j]
 * 
 * This is a simplified version that assumes a 1D array representing a 2D grid
 * with wrapping boundary conditions.
 * 
 * @param {Float32Array} grid - 1D array representing 2D grid
 * @param {number} x - X coordinate
 * @param {number} y - Y coordinate
 * @param {number} width - Grid width
 * @param {number} height - Grid height
 * @returns {number} - Laplacian value at (x, y)
 * @example
 * // On a uniform grid, Laplacian is always 0
 * const grid = new Float32Array([1, 1, 1, 1, 1, 1, 1, 1, 1]); // 3x3
 * computeLaplacian(grid, 1, 1, 3, 3); // returns 0
 * 
 * // At a peak, Laplacian is negative
 * const peak = new Float32Array([0, 0, 0, 0, 1, 0, 0, 0, 0]); // 3x3
 * computeLaplacian(peak, 1, 1, 3, 3); // returns -4
 */
export function computeLaplacian(grid, x, y, width, height) {
  // Wrap coordinates for toroidal boundary
  const wrap = (val, max) => ((val % max) + max) % max;
  
  const xm = wrap(x - 1, width);
  const xp = wrap(x + 1, width);
  const ym = wrap(y - 1, height);
  const yp = wrap(y + 1, height);
  
  const center = y * width + x;
  const left = y * width + xm;
  const right = y * width + xp;
  const up = ym * width + x;
  const down = yp * width + x;
  
  return grid[left] + grid[right] + grid[up] + grid[down] - 4 * grid[center];
}

/**
 * Wraps a coordinate to stay within grid bounds (toroidal/wrapping).
 * 
 * @param {number} coord - Coordinate value
 * @param {number} size - Grid size in that dimension
 * @returns {number} - Wrapped coordinate in [0, size-1]
 * @example
 * wrapCoord(-1, 100) // returns 99
 * wrapCoord(100, 100) // returns 0
 * wrapCoord(50, 100) // returns 50
 */
export function wrapCoord(coord, size) {
  return ((coord % size) + size) % size;
}

/**
 * Computes the index in a 1D array from 2D coordinates.
 * 
 * @param {number} x - X coordinate
 * @param {number} y - Y coordinate
 * @param {number} width - Grid width
 * @returns {number} - 1D array index
 */
export function getIndex(x, y, width) {
  return y * width + x;
}

/**
 * Linearly interpolates between two values.
 * 
 * @param {number} a - Start value
 * @param {number} b - End value
 * @param {number} t - Interpolation factor (0-1)
 * @returns {number} - Interpolated value
 */
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Smoothstep interpolation for smoother transitions.
 * Uses a cubic polynomial with zero derivatives at endpoints.
 * 
 * @param {number} a - Start value
 * @param {number} b - End value
 * @param {number} t - Interpolation factor (0-1)
 * @returns {number} - Smoothly interpolated value
 */
export function smoothstep(a, b, t) {
  // Smoothstep polynomial: 3t² - 2t³
  const st = t * t * (3 - 2 * t);
  return a + (b - a) * st;
}

/**
 * Calculates the mean (average) of an array of numbers.
 * 
 * @param {Float32Array|number[]} arr - Array of numbers
 * @returns {number} - Mean value
 */
export function mean(arr) {
  let sum = 0;
  for (let i = 0; i < arr.length; i++) {
    sum += arr[i];
  }
  return sum / arr.length;
}

/**
 * Calculates the variance of an array of numbers.
 * Variance measures how spread out values are from the mean.
 * 
 * @param {Float32Array|number[]} arr - Array of numbers
 * @param {number} [avg] - Pre-computed mean (optional)
 * @returns {number} - Variance
 */
export function variance(arr, avg = null) {
  const m = avg !== null ? avg : mean(arr);
  let sumSq = 0;
  for (let i = 0; i < arr.length; i++) {
    const diff = arr[i] - m;
    sumSq += diff * diff;
  }
  return sumSq / arr.length;
}

/**
 * Standard deviation (square root of variance).
 * 
 * @param {Float32Array|number[]} arr - Array of numbers
 * @param {number} [avg] - Pre-computed mean (optional)
 * @returns {number} - Standard deviation
 */
export function stdDev(arr, avg = null) {
  return Math.sqrt(variance(arr, avg));
}

/**
 * Checks if a value is within a range [min, max] (inclusive).
 * 
 * @param {number} value - Value to check
 * @param {number} min - Minimum of range
 * @param {number} max - Maximum of range
 * @returns {boolean} - True if in range
 */
export function inRange(value, min, max) {
  return value >= min && value <= max;
}

/**
 * Maps a value from one range to another.
 * 
 * @param {number} value - Value to map
 * @param {number} inMin - Input range minimum
 * @param {number} inMax - Input range maximum
 * @param {number} outMin - Output range minimum
 * @param {number} outMax - Output range maximum
 * @returns {number} - Mapped value
 * @example
 * mapRange(0.5, 0, 1, 0, 255) // returns 127.5
 */
export function mapRange(value, inMin, inMax, outMin, outMax) {
  const t = (value - inMin) / (inMax - inMin);
  return outMin + t * (outMax - outMin);
}

export default {
  clamp,
  computeLaplacian,
  wrapCoord,
  getIndex,
  lerp,
  smoothstep,
  mean,
  variance,
  stdDev,
  inRange,
  mapRange
};
