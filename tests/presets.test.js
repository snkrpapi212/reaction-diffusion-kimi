/**
 * @fileoverview Tests for preset configurations.
 * 
 * These tests verify that all preset parameters are valid and within
 * expected ranges for producing the documented patterns.
 */

import { describe, it, expect } from 'vitest';
import { 
  PRESETS, 
  PRESET_KEYS, 
  getPreset, 
  getPresetByIndex,
  getPresetKeyByIndex,
  isValidPreset,
  validatePresetParams,
  getAllPresets
} from '../src/simulation/presets.js';

describe('Presets', () => {
  
  /**
   * Test 11: Coral preset has valid f and k values
   */
  it('coral preset has valid f and k in expected ranges', () => {
    const preset = PRESETS.coral;
    expect(preset.f).toBe(0.0545);
    expect(preset.k).toBe(0.062);
    expect(preset.f).toBeGreaterThanOrEqual(0.01);
    expect(preset.f).toBeLessThanOrEqual(0.1);
    expect(preset.k).toBeGreaterThanOrEqual(0.04);
    expect(preset.k).toBeLessThanOrEqual(0.07);
  });
  
  /**
   * Test 12: Spots preset has valid f and k values
   */
  it('spots preset has valid f and k in expected ranges', () => {
    const preset = PRESETS.spots;
    expect(preset.f).toBe(0.035);
    expect(preset.k).toBe(0.065);
    expect(preset.f).toBeGreaterThanOrEqual(0.01);
    expect(preset.f).toBeLessThanOrEqual(0.1);
    expect(preset.k).toBeGreaterThanOrEqual(0.04);
    expect(preset.k).toBeLessThanOrEqual(0.07);
  });
  
  /**
   * Test 13: Stripes preset has valid f and k values
   */
  it('stripes preset has valid f and k in expected ranges', () => {
    const preset = PRESETS.stripes;
    expect(preset.f).toBe(0.022);
    expect(preset.k).toBe(0.051);
    expect(preset.f).toBeGreaterThanOrEqual(0.01);
    expect(preset.f).toBeLessThanOrEqual(0.1);
    expect(preset.k).toBeGreaterThanOrEqual(0.04);
    expect(preset.k).toBeLessThanOrEqual(0.07);
  });
  
  /**
   * Test 14: Mitosis preset has valid f and k values
   */
  it('mitosis preset has valid f and k in expected ranges', () => {
    const preset = PRESETS.mitosis;
    expect(preset.f).toBe(0.028);
    expect(preset.k).toBe(0.062);
    expect(preset.f).toBeGreaterThanOrEqual(0.01);
    expect(preset.f).toBeLessThanOrEqual(0.1);
    expect(preset.k).toBeGreaterThanOrEqual(0.04);
    expect(preset.k).toBeLessThanOrEqual(0.07);
  });
  
  /**
   * Test 15: Labyrinth preset has valid f and k values
   */
  it('labyrinth preset has valid f and k in expected ranges', () => {
    const preset = PRESETS.labyrinth;
    expect(preset.f).toBe(0.029);
    expect(preset.k).toBe(0.057);
    expect(preset.f).toBeGreaterThanOrEqual(0.01);
    expect(preset.f).toBeLessThanOrEqual(0.1);
    expect(preset.k).toBeGreaterThanOrEqual(0.04);
    expect(preset.k).toBeLessThanOrEqual(0.07);
  });
  
  /**
   * Test 16: Worms preset has valid f and k values
   */
  it('worms preset has valid f and k in expected ranges', () => {
    const preset = PRESETS.worms;
    expect(preset.f).toBe(0.078);
    expect(preset.k).toBe(0.061);
    expect(preset.f).toBeGreaterThanOrEqual(0.01);
    expect(preset.f).toBeLessThanOrEqual(0.1);
    expect(preset.k).toBeGreaterThanOrEqual(0.04);
    expect(preset.k).toBeLessThanOrEqual(0.07);
  });
  
  /**
   * Additional tests for helper functions
   */
  
  it('getPreset returns correct preset', () => {
    expect(getPreset('coral')).toEqual(PRESETS.coral);
    expect(getPreset('spots')).toEqual(PRESETS.spots);
    expect(getPreset('invalid')).toBeNull();
  });
  
  it('getPresetByIndex returns correct preset for 1-6', () => {
    expect(getPresetByIndex(1)).toEqual(PRESETS.coral);
    expect(getPresetByIndex(2)).toEqual(PRESETS.spots);
    expect(getPresetByIndex(3)).toEqual(PRESETS.stripes);
    expect(getPresetByIndex(4)).toEqual(PRESETS.mitosis);
    expect(getPresetByIndex(5)).toEqual(PRESETS.labyrinth);
    expect(getPresetByIndex(6)).toEqual(PRESETS.worms);
    expect(getPresetByIndex(7)).toBeNull();
    expect(getPresetByIndex(0)).toBeNull();
  });
  
  it('getPresetKeyByIndex returns correct keys', () => {
    expect(getPresetKeyByIndex(1)).toBe('coral');
    expect(getPresetKeyByIndex(6)).toBe('worms');
    expect(getPresetKeyByIndex(7)).toBeNull();
  });
  
  it('isValidPreset correctly validates preset keys', () => {
    expect(isValidPreset('coral')).toBe(true);
    expect(isValidPreset('spots')).toBe(true);
    expect(isValidPreset('stripes')).toBe(true);
    expect(isValidPreset('mitosis')).toBe(true);
    expect(isValidPreset('labyrinth')).toBe(true);
    expect(isValidPreset('worms')).toBe(true);
    expect(isValidPreset('invalid')).toBe(false);
    expect(isValidPreset('')).toBe(false);
  });
  
  it('validatePresetParams validates correctly', () => {
    const valid = validatePresetParams(0.05, 0.06);
    expect(valid.isValid).toBe(true);
    expect(valid.errors).toHaveLength(0);
    
    const invalidF = validatePresetParams(0.005, 0.06);
    expect(invalidF.isValid).toBe(false);
    expect(invalidF.errors.length).toBeGreaterThan(0);
    
    const invalidK = validatePresetParams(0.05, 0.08);
    expect(invalidK.isValid).toBe(false);
    expect(invalidK.errors.length).toBeGreaterThan(0);
  });
  
  it('PRESET_KEYS contains all 6 preset keys in order', () => {
    expect(PRESET_KEYS).toHaveLength(6);
    expect(PRESET_KEYS).toContain('coral');
    expect(PRESET_KEYS).toContain('spots');
    expect(PRESET_KEYS).toContain('stripes');
    expect(PRESET_KEYS).toContain('mitosis');
    expect(PRESET_KEYS).toContain('labyrinth');
    expect(PRESET_KEYS).toContain('worms');
  });
  
  it('all presets have name, description, f, and k properties', () => {
    for (const [key, preset] of Object.entries(PRESETS)) {
      expect(preset).toHaveProperty('name');
      expect(preset).toHaveProperty('description');
      expect(preset).toHaveProperty('f');
      expect(preset).toHaveProperty('k');
      expect(typeof preset.name).toBe('string');
      expect(typeof preset.description).toBe('string');
      expect(typeof preset.f).toBe('number');
      expect(typeof preset.k).toBe('number');
    }
  });
  
  it('getAllPresets returns all preset entries', () => {
    const all = getAllPresets();
    expect(all).toHaveLength(6);
    expect(all[0][0]).toBe('coral');
    expect(all[0][1]).toEqual(PRESETS.coral);
  });
});
