/**
 * @fileoverview Gray-Scott Reaction-Diffusion Simulation
 * 
 * The Gray-Scott model simulates two virtual chemicals U and V that react
 * and diffuse across a 2D grid according to specific partial differential equations.
 * 
 * Equations:
 *   dU/dt = Du * ∇²U - U*V² + f*(1 - U)
 *   dV/dt = Dv * ∇²V + U*V² - (f + k)*V
 */

/**
 * GrayScott simulation class implementing the reaction-diffusion model.
 * Uses double buffering for efficient parallel computation and maintains
 * two Float32Array grids for U and V concentrations.
 * 
 * @class
 */
export class GrayScott {
  /**
   * Creates a new GrayScott simulation instance.
   * 
   * @param {number} width - Grid width in cells (default: 512)
   * @param {number} height - Grid height in cells (default: 512)
   * @param {Object} params - Simulation parameters
   * @param {number} params.Du - Diffusion rate of U (default: 0.2097)
   * @param {number} params.Dv - Diffusion rate of V (default: 0.105)
   * @param {number} params.f - Feed rate (default: 0.0545)
   * @param {number} params.k - Kill rate (default: 0.062)
   * @param {number} params.dt - Time step (default: 1.0)
   */
  constructor(width = 512, height = 512, params = {}) {
    this.width = width;
    this.height = height;
    
    // Default Gray-Scott parameters for coral pattern
    this.Du = params.Du ?? 0.2097;
    this.Dv = params.Dv ?? 0.105;
    this.f = params.f ?? 0.0545;
    this.k = params.k ?? 0.062;
    this.dt = params.dt ?? 1.0;
    
    // Create double buffer: current state and next state
    // We use Float32Array for performance - they're much faster than regular arrays
    // for numerical computation and use less memory
    this.gridSize = width * height;
    
    // Current state (read from these)
    this.U = new Float32Array(this.gridSize);
    this.V = new Float32Array(this.gridSize);
    
    // Next state (write to these, then swap)
    this.U_next = new Float32Array(this.gridSize);
    this.V_next = new Float32Array(this.gridSize);
    
    // Initialize the grid
    this.reset();
  }
  
  /**
   * Gets the 1D index from 2D coordinates with wrapping (toroidal) boundaries.
   * This is a key optimization - wrapping is done with bitwise operations when
   * grid dimensions are powers of 2, but we use modulo for flexibility.
   * 
   * @param {number} x - X coordinate
   * @param {number} y - Y coordinate
   * @returns {number} - 1D array index
   * @private
   */
  _idx(x, y) {
    // Wrap around using modulo for toroidal boundary conditions
    // This creates a seamless, repeating world where edges connect
    const wrapX = ((x % this.width) + this.width) % this.width;
    const wrapY = ((y % this.height) + this.height) % this.height;
    return wrapY * this.width + wrapX;
  }
  
  /**
   * Computes the discrete Laplacian at position (x, y) using a 5-point stencil.
   * The Laplacian (∇²) measures how much a value differs from its neighbors,
   * which represents the diffusion component of the reaction-diffusion.
   * 
   * Formula: ∇²X = X[i-1,j] + X[i+1,j] + X[i,j-1] + X[i,j+1] - 4*X[i,j]
   * 
   * @param {Float32Array} grid - The concentration grid to sample
   * @param {number} x - X coordinate
   * @param {number} y - Y coordinate
   * @returns {number} - Laplacian value at (x, y)
   * @private
   */
  _laplacian(grid, x, y) {
    const center = this._idx(x, y);
    const left = this._idx(x - 1, y);
    const right = this._idx(x + 1, y);
    const up = this._idx(x, y - 1);
    const down = this._idx(x, y + 1);
    
    // The 5-point stencil: average of neighbors minus center (weighted by 4)
    // This approximates the second derivative in 2D
    return grid[left] + grid[right] + grid[up] + grid[down] - 4 * grid[center];
  }
  
  /**
   * Resets the simulation to initial conditions.
   * U = 1.0 everywhere (chemical A is abundant)
   * V = 0.0 everywhere (chemical B is absent)
   * 
   * This represents a fresh petri dish with only chemical A present.
   */
  reset() {
    // Fill U with 1.0 and V with 0.0
    // Using .fill() is faster than iteration for TypedArrays
    this.U.fill(1.0);
    this.V.fill(0.0);
    this.U_next.fill(1.0);
    this.V_next.fill(0.0);
  }
  
  /**
   * Seeds the simulation with V chemical at a specific location.
   * This creates the initial perturbation that starts pattern formation.
   * The seed is typically a small circle or square of high V concentration.
   * 
   * @param {number} centerX - Center X coordinate
   * @param {number} centerY - Center Y coordinate
   * @param {number} radius - Radius of the seed area
   * @param {number} value - V concentration to inject (default: 1.0)
   */
  seed(centerX, centerY, radius = 10, value = 1.0) {
    const r2 = radius * radius;
    
    // Iterate over a bounding box around the seed point
    for (let y = Math.floor(centerY - radius); y <= Math.ceil(centerY + radius); y++) {
      for (let x = Math.floor(centerX - radius); x <= Math.ceil(centerX + radius); x++) {
        // Check if point is within the circular radius
        const dx = x - centerX;
        const dy = y - centerY;
        if (dx * dx + dy * dy <= r2) {
          const idx = this._idx(x, y);
          // Inject V and remove some U (the reaction consumes U to make V)
          this.V[idx] = value;
          this.U[idx] = 0.0;
        }
      }
    }
  }
  
  /**
   * Performs one simulation step using Euler integration.
   * Updates all grid cells according to the Gray-Scott equations.
   * 
   * The algorithm:
   * 1. For each cell, compute the Laplacian (diffusion) for both U and V
   * 2. Apply the reaction terms (U*V² represents the reaction that converts U to V)
   * 3. Apply feed/kill terms (f adds U, f+k removes V)
   * 4. Update concentrations using forward Euler method
   * 5. Clamp values to [0, 1] for stability
   * 
   * @param {number} steps - Number of substeps to perform (default: 1)
   */
  step(steps = 1) {
    for (let s = 0; s < steps; s++) {
      this._singleStep();
    }
  }
  
  /**
   * Internal method that performs a single simulation step.
   * @private
   */
  _singleStep() {
    const { width, height, Du, Dv, f, k, dt } = this;
    
    // Iterate over all grid cells
    // We skip the outer edges and let the wrapping handle them
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = y * width + x;
        
        // Get current concentrations
        const u = this.U[idx];
        const v = this.V[idx];
        
        // Compute Laplacian (diffusion) for both chemicals
        // This measures how different this cell is from its neighbors
        const lu = this._laplacianAtIndex(this.U, x, y);
        const lv = this._laplacianAtIndex(this.V, x, y);
        
        // Reaction term: U * V²
        // This represents the autocatalytic reaction where U and V combine
        // to produce more V (consuming U in the process)
        const uvv = u * v * v;
        
        // Gray-Scott equations:
        // dU/dt = Du * ∇²U - U*V² + f*(1 - U)
        // dV/dt = Dv * ∇²V + U*V² - (f + k)*V
        
        // Apply diffusion (Du * ∇²U), reaction (-U*V²), and feed (f*(1-U))
        const du = Du * lu - uvv + f * (1.0 - u);
        
        // Apply diffusion (Dv * ∇²V), reaction (+U*V²), and kill (-(f+k)*V)
        const dv = Dv * lv + uvv - (f + k) * v;
        
        // Forward Euler integration: next = current + dt * derivative
        let uNew = u + dt * du;
        let vNew = v + dt * dv;
        
        // Clamp values to [0, 1] to prevent numerical instability
        // Concentrations cannot be negative or exceed 1.0
        uNew = Math.max(0.0, Math.min(1.0, uNew));
        vNew = Math.max(0.0, Math.min(1.0, vNew));
        
        this.U_next[idx] = uNew;
        this.V_next[idx] = vNew;
      }
    }
    
    // Swap the buffers: next becomes current
    // This is much faster than copying arrays - we just swap references
    const tempU = this.U;
    const tempV = this.V;
    this.U = this.U_next;
    this.V = this.V_next;
    this.U_next = tempU;
    this.V_next = tempV;
  }
  
  /**
   * Optimized Laplacian computation using direct index math.
   * This version is faster because it avoids repeated function calls.
   * 
   * @param {Float32Array} grid - The concentration grid
   * @param {number} x - X coordinate
   * @param {number} y - Y coordinate
   * @returns {number} - Laplacian value
   * @private
   */
  _laplacianAtIndex(grid, x, y) {
    // Pre-calculate wrapped coordinates for performance
    const xm1 = x === 0 ? this.width - 1 : x - 1;  // x minus 1 (with wrap)
    const xp1 = x === this.width - 1 ? 0 : x + 1;  // x plus 1 (with wrap)
    const ym1 = y === 0 ? this.height - 1 : y - 1; // y minus 1 (with wrap)
    const yp1 = y === this.height - 1 ? 0 : y + 1; // y plus 1 (with wrap)
    
    const center = y * this.width + x;
    const left = y * this.width + xm1;
    const right = y * this.width + xp1;
    const up = ym1 * this.width + x;
    const down = yp1 * this.width + x;
    
    return grid[left] + grid[right] + grid[up] + grid[down] - 4 * grid[center];
  }
  
  /**
   * Updates simulation parameters (feed and kill rates).
   * These parameters control the pattern type that emerges.
   * 
   * @param {Object} params - New parameters
   * @param {number} params.f - Feed rate
   * @param {number} params.k - Kill rate
   */
  setParams(params) {
    if (params.f !== undefined) this.f = params.f;
    if (params.k !== undefined) this.k = params.k;
    if (params.Du !== undefined) this.Du = params.Du;
    if (params.Dv !== undefined) this.Dv = params.Dv;
    if (params.dt !== undefined) this.dt = params.dt;
  }
  
  /**
   * Gets the current simulation parameters.
   * @returns {Object} - Current parameters {f, k, Du, Dv, dt}
   */
  getParams() {
    return {
      f: this.f,
      k: this.k,
      Du: this.Du,
      Dv: this.Dv,
      dt: this.dt
    };
  }
  
  /**
   * Gets the V concentration at a specific coordinate.
   * Used for rendering and debugging.
   * 
   * @param {number} x - X coordinate
   * @param {number} y - Y coordinate
   * @returns {number} - V concentration (0-1)
   */
  getV(x, y) {
    return this.V[this._idx(x, y)];
  }
  
  /**
   * Gets the U concentration at a specific coordinate.
   * 
   * @param {number} x - X coordinate
   * @param {number} y - Y coordinate
   * @returns {number} - U concentration (0-1)
   */
  getU(x, y) {
    return this.U[this._idx(x, y)];
  }
  
  /**
   * Gets a copy of the entire V grid for rendering.
   * @returns {Float32Array} - Copy of V concentrations
   */
  getVGrid() {
    return new Float32Array(this.V);
  }
  
  /**
   * Injects V chemical and removes U at a specific location.
   * This simulates "painting" with the chemical using a brush.
   * 
   * @param {number} x - Center X coordinate
   * @param {number} y - Center Y coordinate
   * @param {number} radius - Brush radius
   * @param {number} vValue - Amount of V to inject (default: 1.0)
   * @param {number} uValue - Amount of U to leave (default: 0.0)
   */
  paint(x, y, radius, vValue = 1.0, uValue = 0.0) {
    const r2 = radius * radius;
    
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (dx * dx + dy * dy <= r2) {
          const idx = this._idx(Math.round(x + dx), Math.round(y + dy));
          this.V[idx] = Math.max(this.V[idx], vValue);
          this.U[idx] = Math.min(this.U[idx], uValue);
        }
      }
    }
  }
  
  /**
   * Gets the average V concentration across the grid.
   * Useful for detecting when patterns have stabilized.
   * 
   * @returns {number} - Average V concentration (0-1)
   */
  getAverageV() {
    let sum = 0;
    for (let i = 0; i < this.gridSize; i++) {
      sum += this.V[i];
    }
    return sum / this.gridSize;
  }
  
  /**
   * Gets the variance of V concentration across the grid.
   * High variance indicates complex pattern formation.
   * 
   * @returns {number} - Variance of V concentration
   */
  getVarianceV() {
    const avg = this.getAverageV();
    let sumSq = 0;
    for (let i = 0; i < this.gridSize; i++) {
      const diff = this.V[i] - avg;
      sumSq += diff * diff;
    }
    return sumSq / this.gridSize;
  }
}

export default GrayScott;
