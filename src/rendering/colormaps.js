/**
 * @fileoverview Colormap definitions for rendering reaction-diffusion patterns.
 * 
 * Colormaps map V concentration values (0-1) to RGB colors for visualization.
 * All colormaps are pre-computed as 256-entry lookup tables for performance.
 */

/**
 * Linearly interpolates between two values.
 * 
 * @param {number} a - Start value
 * @param {number} b - End value
 * @param {number} t - Interpolation factor (0-1)
 * @returns {number} - Interpolated value
 */
function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Interpolates between two RGB colors.
 * 
 * @param {number[]} a - First color [r, g, b] (0-255)
 * @param {number[]} b - Second color [r, g, b] (0-255)
 * @param {number} t - Interpolation factor (0-1)
 * @returns {number[]} - Interpolated color [r, g, b]
 */
function lerpColor(a, b, t) {
  return [
    Math.round(lerp(a[0], b[0], t)),
    Math.round(lerp(a[1], b[1], t)),
    Math.round(lerp(a[2], b[2], t))
  ];
}

/**
 * Generates a 256-entry lookup table from color stops.
 * 
 * @param {Array} stops - Array of {pos, color} where pos is 0-1
 * @returns {Uint8Array} - 256 * 3 byte array (RGB for each value)
 */
function generateColormap(stops) {
  const table = new Uint8Array(256 * 3);
  
  for (let i = 0; i < 256; i++) {
    const t = i / 255;
    
    // Find the two stops that t falls between
    let start = stops[0];
    let end = stops[stops.length - 1];
    
    for (let j = 0; j < stops.length - 1; j++) {
      if (t >= stops[j].pos && t <= stops[j + 1].pos) {
        start = stops[j];
        end = stops[j + 1];
        break;
      }
    }
    
    // Normalize t to the range between start and end
    const range = end.pos - start.pos;
    const localT = range > 0 ? (t - start.pos) / range : 0;
    
    // Interpolate color
    const color = lerpColor(start.color, end.color, localT);
    
    table[i * 3] = color[0];
    table[i * 3 + 1] = color[1];
    table[i * 3 + 2] = color[2];
  }
  
  return table;
}

/**
 * Viridis colormap: perceptually uniform, purple→blue→green→yellow
 * Good for showing continuous data with accessibility for colorblind users.
 * @constant {Uint8Array}
 */
export const viridis = generateColormap([
  { pos: 0.0, color: [68, 1, 84] },    // Deep purple
  { pos: 0.25, color: [59, 82, 139] }, // Blue-purple
  { pos: 0.5, color: [33, 145, 140] }, // Teal
  { pos: 0.75, color: [94, 201, 98] }, // Green
  { pos: 1.0, color: [253, 231, 37] }  // Yellow
]);

/**
 * Plasma colormap: perceptually uniform, purple→red→orange→yellow
 * High contrast and vibrant, good for showing detail.
 * @constant {Uint8Array}
 */
export const plasma = generateColormap([
  { pos: 0.0, color: [13, 8, 135] },    // Deep purple
  { pos: 0.25, color: [126, 3, 168] },  // Purple-magenta
  { pos: 0.5, color: [204, 71, 120] },  // Red-pink
  { pos: 0.75, color: [254, 159, 79] }, // Orange
  { pos: 1.0, color: [240, 249, 33] }   // Yellow
]);

/**
 * Inferno colormap: perceptually uniform, black→purple→red→yellow→white
 * High dynamic range, excellent for showing detail in dark regions.
 * @constant {Uint8Array}
 */
export const inferno = generateColormap([
  { pos: 0.0, color: [0, 0, 4] },       // Near black
  { pos: 0.2, color: [65, 14, 97] },    // Deep purple
  { pos: 0.4, color: [143, 33, 112] },  // Purple-red
  { pos: 0.6, color: [213, 66, 88] },   // Red-orange
  { pos: 0.8, color: [252, 160, 48] },  // Orange-yellow
  { pos: 1.0, color: [252, 254, 164] }  // Light yellow
]);

/**
 * Grayscale colormap: simple black→white gradient
 * Classic visualization, good for seeing raw intensity values.
 * @constant {Uint8Array}
 */
export const grayscale = generateColormap([
  { pos: 0.0, color: [0, 0, 0] },       // Black
  { pos: 1.0, color: [255, 255, 255] }  // White
]);

/**
 * Collection of all available colormaps.
 * @constant {Object}
 */
export const COLORMAPS = {
  viridis,
  plasma,
  inferno,
  grayscale
};

/**
 * Ordered list of colormap names for cycling.
 * @constant {string[]}
 */
export const COLORMAP_NAMES = ['viridis', 'plasma', 'inferno', 'grayscale'];

/**
 * Gets a colormap by name.
 * 
 * @param {string} name - Colormap name
 * @returns {Uint8Array|null} - Colormap lookup table or null
 */
export function getColormap(name) {
  return COLORMAPS[name] || null;
}

/**
 * Gets the next colormap in the cycle.
 * 
 * @param {string} current - Current colormap name
 * @returns {string} - Next colormap name
 */
export function getNextColormap(current) {
  const idx = COLORMAP_NAMES.indexOf(current);
  if (idx === -1) return COLORMAP_NAMES[0];
  return COLORMAP_NAMES[(idx + 1) % COLORMAP_NAMES.length];
}

/**
 * Gets the previous colormap in the cycle.
 * 
 * @param {string} current - Current colormap name
 * @returns {string} - Previous colormap name
 */
export function getPrevColormap(current) {
  const idx = COLORMAP_NAMES.indexOf(current);
  if (idx === -1) return COLORMAP_NAMES[COLORMAP_NAMES.length - 1];
  return COLORMAP_NAMES[(idx - 1 + COLORMAP_NAMES.length) % COLORMAP_NAMES.length];
}

/**
 * Checks if a colormap name is valid.
 * 
 * @param {string} name - Name to check
 * @returns {boolean} - True if valid
 */
export function isValidColormap(name) {
  return name in COLORMAPS;
}

export default COLORMAPS;
