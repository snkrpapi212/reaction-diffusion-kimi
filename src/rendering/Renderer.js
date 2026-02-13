/**
 * @fileoverview Canvas renderer for Gray-Scott reaction-diffusion simulation.
 * 
 * Handles rendering the V concentration grid to an HTML5 canvas using
 * optimized ImageData manipulation. Uses pre-computed colormaps for
 * efficient color mapping.
 */

import { getColormap, COLORMAP_NAMES } from './colormaps.js';

/**
 * Renderer class for displaying reaction-diffusion patterns.
 * Uses HTML5 Canvas 2D API with ImageData for high-performance rendering.
 * 
 * @class
 */
export class Renderer {
  /**
   * Creates a new Renderer instance.
   * 
   * @param {HTMLCanvasElement} canvas - Canvas element to render to
   * @param {number} width - Simulation grid width
   * @param {number} height - Simulation grid height
   * @param {string} colormapName - Initial colormap name (default: 'viridis')
   */
  constructor(canvas, width, height, colormapName = 'viridis') {
    this.canvas = canvas;
    this.width = width;
    this.height = height;
    this.colormapName = colormapName;
    
    // Get 2D rendering context
    this.ctx = canvas.getContext('2d', {
      alpha: false,  // No alpha channel for performance
      desynchronized: true  // Reduced latency rendering where supported
    });
    
    // Create ImageData buffer for pixel manipulation
    // This is much faster than drawing individual pixels
    this.imageData = this.ctx.createImageData(width, height);
    this.pixels = this.imageData.data;
    
    // Get initial colormap
    this.colormap = getColormap(colormapName);
    
    // Handle high-DPI displays
    this._setupPixelRatio();
    
    // Initial resize
    this.resize();
  }
  
  /**
   * Sets up canvas for high-DPI displays.
   * Scales the canvas backing store to match device pixel ratio.
   * @private
   */
  _setupPixelRatio() {
    // Get device pixel ratio (1 for standard, 2 for Retina, etc.)
    this.pixelRatio = window.devicePixelRatio || 1;
  }
  
  /**
   * Renders the V concentration grid to the canvas.
   * 
   * @param {Float32Array} vGrid - V concentration values (length = width * height)
   * @param {Float32Array} uGrid - Optional U concentration for multi-channel rendering
   */
  render(vGrid, uGrid = null) {
    const { pixels, colormap, width, height } = this;
    
    // Map each cell's V value to a color
    // We use the pre-computed colormap lookup table for speed
    for (let i = 0; i < width * height; i++) {
      // Clamp V to [0, 1] and convert to 0-255 index
      const v = Math.max(0, Math.min(1, vGrid[i]));
      const idx = Math.floor(v * 255);
      
      // Lookup RGB values from colormap
      // colormap is Uint8Array with R,G,B for each of 256 values
      const r = colormap[idx * 3];
      const g = colormap[idx * 3 + 1];
      const b = colormap[idx * 3 + 2];
      
      // Set pixel in ImageData (RGBA format)
      const pixelIdx = i * 4;
      pixels[pixelIdx] = r;      // Red
      pixels[pixelIdx + 1] = g;  // Green
      pixels[pixelIdx + 2] = b;  // Blue
      pixels[pixelIdx + 3] = 255; // Alpha (fully opaque)
    }
    
    // Draw the ImageData to the canvas
    this.ctx.putImageData(this.imageData, 0, 0);
  }
  
  /**
   * Renders with a simple scaling for non-matching canvas sizes.
   * Automatically scales the image to fit the canvas.
   * 
   * @param {Float32Array} vGrid - V concentration grid
   */
  renderScaled(vGrid) {
    // First render to the internal resolution
    this.render(vGrid);
    
    // If canvas display size differs from simulation size, scale it
    if (this.canvas.width !== this.canvas.clientWidth ||
        this.canvas.height !== this.canvas.clientHeight) {
      // Create temporary canvas at simulation resolution
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = this.width;
      tempCanvas.height = this.height;
      const tempCtx = tempCanvas.getContext('2d');
      tempCtx.putImageData(this.imageData, 0, 0);
      
      // Clear and draw scaled
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.ctx.drawImage(
        tempCanvas,
        0, 0, this.width, this.height,
        0, 0, this.canvas.width, this.canvas.height
      );
    }
  }
  
  /**
   * Changes the active colormap.
   * 
   * @param {string} name - Colormap name ('viridis', 'plasma', 'inferno', 'grayscale')
   * @returns {boolean} - True if colormap was changed, false if invalid
   */
  setColormap(name) {
    const newColormap = getColormap(name);
    if (newColormap) {
      this.colormapName = name;
      this.colormap = newColormap;
      return true;
    }
    return false;
  }
  
  /**
   * Gets the current colormap name.
   * @returns {string} - Current colormap name
   */
  getColormap() {
    return this.colormapName;
  }
  
  /**
   * Cycles to the next colormap in sequence.
   * @returns {string} - New colormap name
   */
  cycleColormap() {
    const currentIdx = COLORMAP_NAMES.indexOf(this.colormapName);
    const nextIdx = (currentIdx + 1) % COLORMAP_NAMES.length;
    const nextName = COLORMAP_NAMES[nextIdx];
    this.setColormap(nextName);
    return nextName;
  }
  
  /**
   * Resizes the canvas to fill its container.
   * Maintains aspect ratio of the simulation grid.
   */
  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    
    const rect = parent.getBoundingClientRect();
    
    // Set canvas size to match container
    this.canvas.style.width = `${rect.width}px`;
    this.canvas.style.height = `${rect.height}px`;
    
    // Set internal resolution to match simulation grid
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    
    // Recreate ImageData at new size
    this.imageData = this.ctx.createImageData(this.width, this.height);
    this.pixels = this.imageData.data;
  }
  
  /**
   * Clears the canvas to black.
   */
  clear() {
    this.ctx.fillStyle = '#000000';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }
  
  /**
   * Gets canvas coordinates from mouse/touch event.
   * Maps screen coordinates to simulation grid coordinates.
   * 
   * @param {MouseEvent|Touch} event - Mouse or touch event
   * @returns {Object} - {x, y} in simulation grid coordinates
   */
  getGridCoordinates(event) {
    const rect = this.canvas.getBoundingClientRect();
    
    // Calculate position within canvas (0-1)
    const xNorm = (event.clientX - rect.left) / rect.width;
    const yNorm = (event.clientY - rect.top) / rect.height;
    
    // Map to grid coordinates
    return {
      x: Math.floor(xNorm * this.width),
      y: Math.floor(yNorm * this.height)
    };
  }
  
  /**
   * Draws a brush preview at the specified location.
   * 
   * @param {number} x - Grid X coordinate
   * @param {number} y - Grid Y coordinate
   * @param {number} radius - Brush radius in grid cells
   */
  drawBrushPreview(x, y, radius) {
    // Save current state
    this.ctx.save();
    
    // Calculate screen coordinates
    const scaleX = this.canvas.width / this.width;
    const scaleY = this.canvas.height / this.height;
    
    const screenX = x * scaleX;
    const screenY = y * scaleY;
    const screenRadius = radius * Math.max(scaleX, scaleY);
    
    // Draw circle outline
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.arc(screenX, screenY, screenRadius, 0, Math.PI * 2);
    this.ctx.stroke();
    
    // Draw center point
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    this.ctx.beginPath();
    this.ctx.arc(screenX, screenY, 2, 0, Math.PI * 2);
    this.ctx.fill();
    
    // Restore state
    this.ctx.restore();
  }
  
  /**
   * Creates a data URL of the current frame.
   * Useful for saving screenshots.
   * 
   * @param {string} type - MIME type (default: 'image/png')
   * @returns {string} - Data URL
   */
  toDataURL(type = 'image/png') {
    return this.canvas.toDataURL(type);
  }
}

export default Renderer;
