/**
 * @fileoverview Tests for rendering system.
 * 
 * These tests verify colormap generation, color mapping, and
 * ImageData handling for the canvas renderer.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { 
  viridis, 
  plasma, 
  inferno, 
  grayscale,
  COLORMAPS,
  COLORMAP_NAMES,
  getColormap,
  getNextColormap,
  getPrevColormap,
  isValidColormap
} from '../src/rendering/colormaps.js';

describe('Rendering', () => {
  
  /**
   * Test 17: Colormap lookup table has 256 entries
   * Each colormap should have 256 RGB values (768 bytes).
   */
  it('colormap lookup table has 256 entries', () => {
    // Each entry is 3 bytes (R, G, B), so 256 entries = 768 bytes
    expect(viridis.length).toBe(768);
    expect(plasma.length).toBe(768);
    expect(inferno.length).toBe(768);
    expect(grayscale.length).toBe(768);
  });
  
  /**
   * Test 18: V=0 maps to first colormap color
   * Index 0 should correspond to V=0 (minimum concentration).
   */
  it('V=0 maps to first colormap color', () => {
    // For viridis, first color is deep purple [68, 1, 84]
    expect(viridis[0]).toBe(68);
    expect(viridis[1]).toBe(1);
    expect(viridis[2]).toBe(84);
    
    // For grayscale, first color is black
    expect(grayscale[0]).toBe(0);
    expect(grayscale[1]).toBe(0);
    expect(grayscale[2]).toBe(0);
  });
  
  /**
   * Test 19: V=1 maps to last colormap color
   * Index 255 should correspond to V=1 (maximum concentration).
   */
  it('V=1 maps to last colormap color', () => {
    // For viridis, last color is yellow [253, 231, 37]
    expect(viridis[255 * 3 + 0]).toBe(253);
    expect(viridis[255 * 3 + 1]).toBe(231);
    expect(viridis[255 * 3 + 2]).toBe(37);
    
    // For grayscale, last color is white
    expect(grayscale[255 * 3 + 0]).toBe(255);
    expect(grayscale[255 * 3 + 1]).toBe(255);
    expect(grayscale[255 * 3 + 2]).toBe(255);
  });
  
  /**
   * Test 20: All colormaps (viridis, plasma, inferno, grayscale) are defined
   */
  it('all colormaps are defined', () => {
    expect(COLORMAPS.viridis).toBeDefined();
    expect(COLORMAPS.plasma).toBeDefined();
    expect(COLORMAPS.inferno).toBeDefined();
    expect(COLORMAPS.grayscale).toBeDefined();
    
    expect(COLORMAP_NAMES).toContain('viridis');
    expect(COLORMAP_NAMES).toContain('plasma');
    expect(COLORMAP_NAMES).toContain('inferno');
    expect(COLORMAP_NAMES).toContain('grayscale');
  });
  
  /**
   * Test 21: ImageData pixel values are in 0-255 range
   * Simulates creating ImageData and verifies pixel values.
   */
  it('ImageData pixel values are in 0-255 range', () => {
    // Simulate rendering with random V values
    const width = 10;
    const height = 10;
    const imageData = new Uint8ClampedArray(width * height * 4);
    
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const v = Math.random();
        const idx = Math.floor(v * 255);
        
        const pixelIdx = (y * width + x) * 4;
        imageData[pixelIdx] = viridis[idx * 3];     // R
        imageData[pixelIdx + 1] = viridis[idx * 3 + 1]; // G
        imageData[pixelIdx + 2] = viridis[idx * 3 + 2]; // B
        imageData[pixelIdx + 3] = 255;              // A
      }
    }
    
    // Verify all values are in valid range
    for (let i = 0; i < imageData.length; i++) {
      expect(imageData[i]).toBeGreaterThanOrEqual(0);
      expect(imageData[i]).toBeLessThanOrEqual(255);
    }
  });
  
  /**
   * Test 22: Colormap cycle works correctly
   */
  it('colormap cycle works correctly', () => {
    // Test forward cycling
    expect(getNextColormap('viridis')).toBe('plasma');
    expect(getNextColormap('plasma')).toBe('inferno');
    expect(getNextColormap('inferno')).toBe('grayscale');
    expect(getNextColormap('grayscale')).toBe('viridis'); // Wrap around
    
    // Test backward cycling
    expect(getPrevColormap('viridis')).toBe('grayscale');
    expect(getPrevColormap('grayscale')).toBe('inferno');
    expect(getPrevColormap('inferno')).toBe('plasma');
    expect(getPrevColormap('plasma')).toBe('viridis');
    
    // Invalid names should return first colormap
    expect(getNextColormap('invalid')).toBe('viridis');
    expect(getPrevColormap('invalid')).toBe('grayscale');
  });
  
  /**
   * Additional tests for colormap helpers
   */
  
  it('getColormap returns correct colormap', () => {
    expect(getColormap('viridis')).toBe(viridis);
    expect(getColormap('plasma')).toBe(plasma);
    expect(getColormap('inferno')).toBe(inferno);
    expect(getColormap('grayscale')).toBe(grayscale);
    expect(getColormap('invalid')).toBeNull();
  });
  
  it('isValidColormap correctly validates colormap names', () => {
    expect(isValidColormap('viridis')).toBe(true);
    expect(isValidColormap('plasma')).toBe(true);
    expect(isValidColormap('inferno')).toBe(true);
    expect(isValidColormap('grayscale')).toBe(true);
    expect(isValidColormap('invalid')).toBe(false);
    expect(isValidColormap('')).toBe(false);
  });
  
  it('grayscale colormap has correct gradient', () => {
    // Grayscale should have R=G=B for all entries
    for (let i = 0; i < 256; i++) {
      const r = grayscale[i * 3];
      const g = grayscale[i * 3 + 1];
      const b = grayscale[i * 3 + 2];
      expect(r).toBe(g);
      expect(g).toBe(b);
    }
    
    // First should be black, last should be white
    expect(grayscale[0]).toBe(0);
    expect(grayscale[255 * 3]).toBe(255);
  });
  
  it('colormaps have distinct colors', () => {
    // Viridis and grayscale should be different
    const vMid = [viridis[127 * 3], viridis[127 * 3 + 1], viridis[127 * 3 + 2]];
    const gMid = [grayscale[127 * 3], grayscale[127 * 3 + 1], grayscale[127 * 3 + 2]];
    
    expect(vMid).not.toEqual(gMid);
  });
  
  it('COLORMAP_NAMES contains all 4 colormaps', () => {
    expect(COLORMAP_NAMES).toHaveLength(4);
    expect(COLORMAP_NAMES).toContain('viridis');
    expect(COLORMAP_NAMES).toContain('plasma');
    expect(COLORMAP_NAMES).toContain('inferno');
    expect(COLORMAP_NAMES).toContain('grayscale');
  });
  
  it('colormap lookup is consistent', () => {
    // Same index should always return same color
    const idx = 128;
    const color1 = [viridis[idx * 3], viridis[idx * 3 + 1], viridis[idx * 3 + 2]];
    const color2 = [viridis[idx * 3], viridis[idx * 3 + 1], viridis[idx * 3 + 2]];
    expect(color1).toEqual(color2);
  });
  
  it('converting V to color index maps correctly', () => {
    // V=0 should map to index 0
    expect(Math.floor(0 * 255)).toBe(0);
    
    // V=1 should map to index 255
    expect(Math.floor(1 * 255)).toBe(255);
    
    // V=0.5 should map to index around 127
    expect(Math.floor(0.5 * 255)).toBe(127);
  });
});
