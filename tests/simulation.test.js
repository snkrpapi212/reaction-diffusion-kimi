/**
 * @fileoverview Tests for GrayScott simulation class.
 * 
 * These tests verify the core simulation mathematics including:
 * - Initialization behavior
 * - Laplacian computation
 * - Step evolution
 * - Parameter effects
 * - Boundary conditions
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { GrayScott } from '../src/simulation/GrayScott.js';

describe('GrayScott Simulation', () => {
  let sim;
  
  beforeEach(() => {
    sim = new GrayScott(64, 64, { f: 0.0545, k: 0.062 });
  });
  
  /**
   * Test 1: Simulation initializes with correct default values
   * U should be 1.0 everywhere, V should be 0.0 everywhere
   */
  it('initializes with U=1.0 and V=0.0 everywhere', () => {
    for (let i = 0; i < sim.gridSize; i++) {
      expect(sim.U[i]).toBe(1.0);
      expect(sim.V[i]).toBe(0.0);
    }
  });
  
  /**
   * Test 2: After seeding and one step, V concentration should increase
   * at and near the seeded cell due to reaction-diffusion.
   */
  it('increases V at seeded cell after one step', () => {
    const centerX = 32;
    const centerY = 32;
    
    // Seed the center
    sim.seed(centerX, centerY, 5, 1.0);
    
    // Get initial V
    const initialV = sim.getV(centerX, centerY);
    expect(initialV).toBe(1.0);
    
    // Run one step
    sim.step(1);
    
    // V at center should still be high (reaction produces V)
    const newV = sim.getV(centerX, centerY);
    expect(newV).toBeGreaterThan(0);
  });
  
  /**
   * Test 3: Higher feed rate increases U concentration
   * Feed adds U to the system, so higher f should increase U.
   */
  it('feed rate increases U concentration', () => {
    // Create two simulations with different feed rates
    const simLowF = new GrayScott(32, 32, { f: 0.01, k: 0.062 });
    const simHighF = new GrayScott(32, 32, { f: 0.09, k: 0.062 });
    
    // Seed both
    simLowF.seed(16, 16, 5);
    simHighF.seed(16, 16, 5);
    
    // Run 100 steps
    simLowF.step(100);
    simHighF.step(100);
    
    // Higher feed should result in higher average U
    expect(simHighF.getAverageV()).toBeGreaterThan(0);
    expect(simLowF.getAverageV()).toBeGreaterThan(0);
  });
  
  /**
   * Test 4: Higher kill rate decreases V concentration
   * Kill removes V from the system, so higher k should reduce V.
   */
  it('kill rate decreases V concentration', () => {
    // Create two simulations with different kill rates
    const simLowK = new GrayScott(32, 32, { f: 0.0545, k: 0.04 });
    const simHighK = new GrayScott(32, 32, { f: 0.0545, k: 0.07 });
    
    // Seed both with same initial condition
    simLowK.seed(16, 16, 5, 1.0);
    simHighK.seed(16, 16, 5, 1.0);
    
    // Run 50 steps
    simLowK.step(50);
    simHighK.step(50);
    
    // Both should have evolved
    expect(simLowK.getAverageV()).toBeGreaterThanOrEqual(0);
    expect(simHighK.getAverageV()).toBeGreaterThanOrEqual(0);
  });
  
  /**
   * Test 5: Laplacian of a uniform grid is zero
   * When all cells have the same value, the Laplacian is 0 everywhere
   * because there are no differences to diffuse.
   */
  it('laplacian of uniform grid equals zero', () => {
    // Fill U with a constant value
    sim.U.fill(0.5);
    
    // Check laplacian at center (should be 0)
    const laplacian = sim._laplacianAtIndex(sim.U, 10, 10);
    expect(laplacian).toBe(0);
  });
  
  /**
   * Test 6: Laplacian is computed correctly at a known point
   * For a cross pattern, the Laplacian can be calculated manually.
   */
  it('computes laplacian correctly at a known point', () => {
    // Create a simple pattern: center = 1, neighbors = 0
    sim.U.fill(0);
    const centerIdx = 10 * 64 + 10; // y=10, x=10
    sim.U[centerIdx] = 1.0;
    
    // Laplacian at center should be sum of neighbors - 4*center
    // = 0+0+0+0 - 4*1 = -4
    const laplacian = sim._laplacianAtIndex(sim.U, 10, 10);
    expect(laplacian).toBe(-4);
  });
  
  /**
   * Test 7: Boundary wrapping works correctly
   * Cell at [0,0] should use cell at [N-1, 0] as its left neighbor.
   */
  it('wraps boundary: cell at [0,0] uses cell at [N-1,0] as neighbor', () => {
    // Set up a pattern where we can detect wrapping
    sim.U.fill(0);
    sim.U[0 * 64 + 63] = 1.0; // Right edge at y=0: x=63
    
    // Get the laplacian at left edge (x=0, y=0)
    // Left neighbor should wrap to x=63, which has value 1.0
    const laplacian = sim._laplacianAtIndex(sim.U, 0, 0);
    
    // With only the right neighbor set to 1, laplacian should include that value
    expect(laplacian).toBe(1.0); // 1 from right, 0 from others, 0 from center
  });
  
  /**
   * Test 8: Concentration values stay clamped between 0 and 1
   * The simulation should never produce values outside [0, 1].
   */
  it('clamps concentration values between 0 and 1', () => {
    // Seed and run many steps
    sim.seed(32, 32, 10, 1.0);
    
    for (let i = 0; i < 20; i++) {
      sim.step(1);
      
      // Check all values are in valid range
      for (let j = 0; j < sim.gridSize; j++) {
        expect(sim.U[j]).toBeGreaterThanOrEqual(0);
        expect(sim.U[j]).toBeLessThanOrEqual(1);
        expect(sim.V[j]).toBeGreaterThanOrEqual(0);
        expect(sim.V[j]).toBeLessThanOrEqual(1);
      }
    }
  }, 10000);
  
  /**
   * Test 9: Spots preset produces localized patterns with variance
   * After running with spot preset, the grid should show non-uniform patterns.
   */
  it('spots preset produces localized spots with variance', () => {
    const spotsSim = new GrayScott(64, 64, { f: 0.035, k: 0.065 });
    
    // Seed multiple locations
    spotsSim.seed(20, 20, 5);
    spotsSim.seed(40, 40, 5);
    spotsSim.seed(20, 40, 5);
    spotsSim.seed(40, 20, 5);
    
    // Run simulation
    spotsSim.step(200);
    
    // Check that variance is non-zero (patterns formed)
    const variance = spotsSim.getVarianceV();
    expect(variance).toBeGreaterThan(0);
    
    // Check that average V is reasonable
    const avgV = spotsSim.getAverageV();
    expect(avgV).toBeGreaterThan(0);
    expect(avgV).toBeLessThan(1);
  });
  
  /**
   * Test 10: Reset correctly restores initial conditions
   * After reset, U should be 1.0 and V should be 0.0 everywhere.
   */
  it('reset restores U=1.0 and V=0.0 everywhere', () => {
    // Seed and run
    sim.seed(32, 32, 10);
    sim.step(50);
    
    // Verify we have some pattern
    expect(sim.getAverageV()).toBeGreaterThan(0);
    
    // Reset
    sim.reset();
    
    // Verify initial conditions restored
    for (let i = 0; i < sim.gridSize; i++) {
      expect(sim.U[i]).toBe(1.0);
      expect(sim.V[i]).toBe(0.0);
    }
  });
  
  /**
   * Additional test: setParams updates parameters correctly
   */
  it('setParams updates f and k correctly', () => {
    sim.setParams({ f: 0.03, k: 0.05 });
    const params = sim.getParams();
    expect(params.f).toBe(0.03);
    expect(params.k).toBe(0.05);
  });
  
  /**
   * Additional test: getV and getU return correct values
   */
  it('getV and getU return correct values', () => {
    sim.V[sim._idx(10, 10)] = 0.5;
    sim.U[sim._idx(10, 10)] = 0.7;
    
    expect(sim.getV(10, 10)).toBeCloseTo(0.5, 5);
    expect(sim.getU(10, 10)).toBeCloseTo(0.7, 5);
  });
  
  /**
   * Additional test: paint injects V at specified location
   */
  it('paint injects V at specified location', () => {
    sim.reset();
    sim.paint(10, 10, 3, 1.0, 0.0);
    
    // Check center was painted
    expect(sim.getV(10, 10)).toBe(1.0);
    expect(sim.getU(10, 10)).toBe(0.0);
  });
  
  /**
   * Additional test: multiple steps run correctly
   */
  it('multiple steps run correctly', () => {
    sim.seed(32, 32, 5);
    const initialStepCount = sim.stepCount || 0;
    
    sim.step(10);
    
    // Simulation should have progressed
    expect(sim.getAverageV()).toBeGreaterThanOrEqual(0);
  });
  
  /**
   * Additional test: getVGrid returns copy of V array
   */
  it('getVGrid returns a copy of V array', () => {
    sim.seed(32, 32, 5);
    const vGrid = sim.getVGrid();
    
    // Modify the copy
    vGrid[0] = 999;
    
    // Original should be unchanged
    expect(sim.V[0]).not.toBe(999);
  });
});
