/**
 * @fileoverview Preset configurations for Gray-Scott reaction-diffusion patterns.
 * 
 * Each preset defines specific f (feed) and k (kill) rates that produce
 * distinct visual patterns. These were discovered through extensive parameter
 * exploration by researchers and enthusiasts.
 */

/**
 * Collection of Gray-Scott pattern presets.
 * Each preset maps a name to {f, k} parameters.
 * 
 * The f/k parameter space contains regions that produce distinct patterns:
 * - Low f, low k: Solitons (stable spots)
 * - Low f, medium k: Waves and stripes
 * * Medium f, medium k: Coral and labyrinth patterns
 * - High f, medium k: Worms and chaos
 * 
 * @constant {Object}
 */
export const PRESETS = {
  /**
   * Coral pattern: branching, coral-like structures
   * Feed: 0.0545, Kill: 0.062
   */
  coral: {
    name: 'Coral',
    description: 'Branching coral-like patterns that grow from seed points',
    f: 0.0545,
    k: 0.062
  },
  
  /**
   * Spots pattern: isolated stable spots (pearls)
   * Feed: 0.035, Kill: 0.065
   */
  spots: {
    name: 'Spots',
    description: 'Isolated stable spots or pearls that remain localized',
    f: 0.035,
    k: 0.065
  },
  
  /**
   * Stripes pattern: zebra-like parallel stripes
   * Feed: 0.022, Kill: 0.051
   */
  stripes: {
    name: 'Stripes',
    description: 'Zebra-like parallel stripes that propagate',
    f: 0.022,
    k: 0.051
  },
  
  /**
   * Mitosis pattern: cell division-like patterns
   * Feed: 0.028, Kill: 0.062
   */
  mitosis: {
    name: 'Mitosis',
    description: 'Cell division patterns that split and replicate',
    f: 0.028,
    k: 0.062
  },
  
  /**
   * Labyrinth pattern: maze-like structures
   * Feed: 0.029, Kill: 0.057
   */
  labyrinth: {
    name: 'Labyrinth',
    description: 'Maze-like labyrinth patterns with complex paths',
    f: 0.029,
    k: 0.057
  },
  
  /**
   * Worms pattern: moving worm-like structures
   * Feed: 0.078, Kill: 0.061
   */
  worms: {
    name: 'Worms',
    description: 'Moving worm-like patterns that crawl across the grid',
    f: 0.078,
    k: 0.061
  }
};

/**
 * Ordered list of preset keys for cycling through presets.
 * @constant {string[]}
 */
export const PRESET_KEYS = ['coral', 'spots', 'stripes', 'mitosis', 'labyrinth', 'worms'];

/**
 * Gets a preset by its key name.
 * 
 * @param {string} key - Preset key (e.g., 'coral', 'spots')
 * @returns {Object|null} - Preset object or null if not found
 */
export function getPreset(key) {
  return PRESETS[key] || null;
}

/**
 * Gets a preset by index (1-6 for keyboard shortcuts).
 * 
 * @param {number} index - 1-based index (1 = coral, 6 = worms)
 * @returns {Object|null} - Preset object or null if out of range
 */
export function getPresetByIndex(index) {
  const key = PRESET_KEYS[index - 1];
  return key ? PRESETS[key] : null;
}

/**
 * Gets the preset key by index.
 * 
 * @param {number} index - 1-based index
 * @returns {string|null} - Preset key or null if out of range
 */
export function getPresetKeyByIndex(index) {
  return PRESET_KEYS[index - 1] || null;
}

/**
 * Checks if a preset key is valid.
 * 
 * @param {string} key - Key to validate
 * @returns {boolean} - True if valid preset key
 */
export function isValidPreset(key) {
  return key in PRESETS;
}

/**
 * Gets all preset entries as [key, value] pairs.
 * @returns {Array} - Array of [key, preset] tuples
 */
export function getAllPresets() {
  return Object.entries(PRESETS);
}

/**
 * Validates that preset parameters are within reasonable ranges.
 * 
 * @param {number} f - Feed rate
 * @param {number} k - Kill rate
 * @returns {Object} - Validation result with isValid and optional error
 */
export function validatePresetParams(f, k) {
  const errors = [];
  
  if (f < 0.01 || f > 0.1) {
    errors.push(`Feed rate f=${f} is outside reasonable range [0.01, 0.1]`);
  }
  
  if (k < 0.04 || k > 0.07) {
    errors.push(`Kill rate k=${k} is outside reasonable range [0.04, 0.07]`);
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

export default PRESETS;
