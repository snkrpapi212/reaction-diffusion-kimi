/**
 * @fileoverview Tests for utility functions.
 * 
 * These tests verify mathematical utility functions including
 * clamp, laplacian computation, and coordinate wrapping.
 */

import { describe, it, expect } from 'vitest';
import {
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
} from '../src/utils/math.js';

describe('Utils - Math', () => {
  
  /**
   * Test 23: clamp(1.5, 0, 1) = 1
   * Values above max should be clamped to max.
   */
  it('clamp(1.5, 0, 1) returns 1', () => {
    expect(clamp(1.5, 0, 1)).toBe(1);
  });
  
  /**
   * Test 24: clamp(-0.5, 0, 1) = 0
   * Values below min should be clamped to min.
   */
  it('clamp(-0.5, 0, 1) returns 0', () => {
    expect(clamp(-0.5, 0, 1)).toBe(0);
  });
  
  /**
   * Test 25: Discrete Laplacian matches expected value for a test case
   * For a center cell with value 1 and neighbors with value 0,
   * the Laplacian should be 0+0+0+0 - 4*1 = -4
   */
  it('discrete Laplacian matches expected value for test case', () => {
    const grid = new Float32Array(9); // 3x3 grid
    grid.fill(0);
    grid[4] = 1.0; // Center cell (index 4 = 1*3 + 1)
    
    const laplacian = computeLaplacian(grid, 1, 1, 3, 3);
    expect(laplacian).toBe(-4);
  });
  
  /**
   * Additional tests for clamp function
   */
  it('clamp returns value when within range', () => {
    expect(clamp(0.5, 0, 1)).toBe(0.5);
    expect(clamp(0, 0, 1)).toBe(0);
    expect(clamp(1, 0, 1)).toBe(1);
  });
  
  it('clamp works with negative ranges', () => {
    expect(clamp(-5, -10, -1)).toBe(-5);
    expect(clamp(-15, -10, -1)).toBe(-10);
    expect(clamp(0, -10, -1)).toBe(-1);
  });
  
  /**
   * Additional tests for Laplacian
   */
  it('Laplacian of uniform grid is zero', () => {
    const grid = new Float32Array(25); // 5x5 grid
    grid.fill(0.5); // Uniform value
    
    const laplacian = computeLaplacian(grid, 2, 2, 5, 5);
    expect(laplacian).toBe(0);
  });
  
  it('Laplacian at peak is negative', () => {
    const grid = new Float32Array(25); // 5x5 grid
    grid.fill(0);
    grid[12] = 1.0; // Center peak (2*5 + 2)
    
    const laplacian = computeLaplacian(grid, 2, 2, 5, 5);
    expect(laplacian).toBe(-4);
  });
  
  it('Laplacian at valley is positive', () => {
    const grid = new Float32Array(25); // 5x5 grid
    grid.fill(1);
    grid[12] = 0; // Center valley
    
    const laplacian = computeLaplacian(grid, 2, 2, 5, 5);
    expect(laplacian).toBe(4);
  });
  
  it('Laplacian wraps at boundaries', () => {
    const grid = new Float32Array(9); // 3x3 grid
    grid.fill(0);
    grid[2] = 1.0; // Right edge (x=2, y=0)
    
    // At left edge (x=0, y=0), the "left" neighbor should wrap to x=2
    const laplacian = computeLaplacian(grid, 0, 0, 3, 3);
    expect(laplacian).toBe(1); // Should pick up the value from the wrapped edge
  });
  
  /**
   * Tests for coordinate wrapping
   */
  it('wrapCoord wraps correctly', () => {
    expect(wrapCoord(5, 10)).toBe(5); // No wrap needed
    expect(wrapCoord(10, 10)).toBe(0); // Wrap to 0
    expect(wrapCoord(15, 10)).toBe(5); // Wrap forward
    expect(wrapCoord(-1, 10)).toBe(9); // Wrap backward
    expect(wrapCoord(-5, 10)).toBe(5); // Wrap backward multiple
  });
  
  /**
   * Tests for getIndex
   */
  it('getIndex calculates correct 1D index', () => {
    expect(getIndex(0, 0, 10)).toBe(0);
    expect(getIndex(5, 0, 10)).toBe(5);
    expect(getIndex(0, 1, 10)).toBe(10);
    expect(getIndex(5, 3, 10)).toBe(35); // 3*10 + 5
  });
  
  /**
   * Tests for lerp (linear interpolation)
   */
  it('lerp interpolates correctly', () => {
    expect(lerp(0, 10, 0)).toBe(0);
    expect(lerp(0, 10, 1)).toBe(10);
    expect(lerp(0, 10, 0.5)).toBe(5);
    expect(lerp(10, 20, 0.25)).toBe(12.5);
  });
  
  /**
   * Tests for smoothstep
   */
  it('smoothstep produces smooth interpolation', () => {
    expect(smoothstep(0, 1, 0)).toBe(0);
    expect(smoothstep(0, 1, 1)).toBe(1);
    expect(smoothstep(0, 1, 0.5)).toBe(0.5);
    // At t=0.5, smoothstep should be 0.5
    const mid = smoothstep(0, 1, 0.5);
    expect(mid).toBeCloseTo(0.5, 5);
  });
  
  /**
   * Tests for statistical functions
   */
  it('mean calculates average correctly', () => {
    expect(mean([1, 2, 3, 4, 5])).toBe(3);
    expect(mean([10, 10, 10])).toBe(10);
    expect(mean([0, 0])).toBe(0);
    expect(mean([1])).toBe(1);
  });
  
  it('mean works with Float32Array', () => {
    const arr = new Float32Array([1, 2, 3, 4, 5]);
    expect(mean(arr)).toBe(3);
  });
  
  it('variance calculates correctly', () => {
    // Variance of [1, 2, 3, 4, 5] = 2
    expect(variance([1, 2, 3, 4, 5])).toBe(2);
    
    // Variance of identical values is 0
    expect(variance([5, 5, 5, 5])).toBe(0);
    
    // Variance of [0, 10] = 25 (mean=5, diffs=[-5, 5], sq=[25, 25], avg=25)
    expect(variance([0, 10])).toBe(25);
  });
  
  it('variance accepts pre-computed mean', () => {
    const arr = [1, 2, 3, 4, 5];
    const m = mean(arr);
    expect(variance(arr, m)).toBe(2);
  });
  
  it('stdDev calculates correctly', () => {
    // stdDev of [1, 2, 3, 4, 5] = sqrt(2)
    expect(stdDev([1, 2, 3, 4, 5])).toBeCloseTo(Math.sqrt(2), 5);
    
    // stdDev of identical values is 0
    expect(stdDev([5, 5, 5])).toBe(0);
  });
  
  /**
   * Tests for range checking
   */
  it('inRange checks range correctly', () => {
    expect(inRange(5, 0, 10)).toBe(true);
    expect(inRange(0, 0, 10)).toBe(true);
    expect(inRange(10, 0, 10)).toBe(true);
    expect(inRange(-1, 0, 10)).toBe(false);
    expect(inRange(11, 0, 10)).toBe(false);
  });
  
  /**
   * Tests for mapRange
   */
  it('mapRange maps values correctly', () => {
    expect(mapRange(0.5, 0, 1, 0, 100)).toBe(50);
    expect(mapRange(0, 0, 1, 0, 255)).toBe(0);
    expect(mapRange(1, 0, 1, 0, 255)).toBe(255);
    expect(mapRange(0.5, 0, 1, 0, 255)).toBe(127.5);
  });
  
  it('mapRange handles reverse ranges', () => {
    expect(mapRange(0.5, 0, 1, 100, 0)).toBe(50);
    expect(mapRange(0, 0, 1, 255, 0)).toBe(255);
  });
});
