/**
 * @fileoverview Controls component for the Gray-Scott simulator.
 * 
 * Provides sliders for adjusting simulation parameters, preset buttons,
 * colormap selection, and displays current stats like FPS.
 */

import React from 'react';
import { PRESETS, PRESET_KEYS } from '../simulation/presets.js';
import { COLORMAP_NAMES } from '../rendering/colormaps.js';

/**
 * Control panel for the Gray-Scott simulator.
 * 
 * @param {Object} props - Component props
 * @param {boolean} props.isRunning - Whether simulation is running
 * @param {number} props.f - Current feed rate
 * @param {number} props.k - Current kill rate
 * @param {number} props.speed - Steps per frame
 * @param {number} props.brushSize - Brush radius
 * @param {string} props.colormap - Current colormap name
 * @param {string} props.preset - Current preset name
 * @param {number} props.fps - Current FPS
 * @param {number} props.stepCount - Total simulation steps
 * @param {Function} props.onTogglePause - Callback for pause/resume
 * @param {Function} props.onReset - Callback for reset
 * @param {Function} props.onFChange - Callback when f changes
 * @param {Function} props.onKChange - Callback when k changes
 * @param {Function} props.onSpeedChange - Callback when speed changes
 * @param {Function} props.onBrushSizeChange - Callback when brush size changes
 * @param {Function} props.onColormapChange - Callback when colormap changes
 * @param {Function} props.onPresetChange - Callback when preset changes
 */
export function Controls({
  isRunning,
  f,
  k,
  speed,
  brushSize,
  colormap,
  preset,
  fps,
  stepCount,
  onTogglePause,
  onReset,
  onFChange,
  onKChange,
  onSpeedChange,
  onBrushSizeChange,
  onColormapChange,
  onPresetChange
}) {
  /**
   * Handles preset button click.
   * @param {string} key - Preset key
   */
  const handlePresetClick = (key) => {
    onPresetChange(key);
  };
  
  /**
   * Handles colormap change.
   * @param {Event} e - Change event
   */
  const handleColormapChange = (e) => {
    onColormapChange(e.target.value);
  };

  return (
    <div className="controls-panel">
      <div className="controls-section">
        <h3>Simulation</h3>
        
        {/* Play/Pause and Reset buttons */}
        <div className="button-row">
          <button 
            className="control-btn primary"
            onClick={onTogglePause}
          >
            {isRunning ? '⏸ Pause' : '▶ Play'}
          </button>
          <button 
            className="control-btn"
            onClick={onReset}
          >
            🔄 Reset
          </button>
        </div>
        
        {/* Stats */}
        <div className="stats-grid">
          <div className="stat">
            <span className="stat-label">FPS</span>
            <span className="stat-value">{fps.toFixed(0)}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Steps</span>
            <span className="stat-value">{stepCount.toLocaleString()}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Preset</span>
            <span className="stat-value">{PRESETS[preset]?.name || 'Custom'}</span>
          </div>
        </div>
      </div>
      
      <div className="controls-section">
        <h3>Parameters</h3>
        
        {/* Feed rate slider */}
        <div className="slider-group">
          <label htmlFor="f-slider">
            Feed Rate (f): <span className="value">{f.toFixed(4)}</span>
          </label>
          <input
            id="f-slider"
            type="range"
            min="0.01"
            max="0.1"
            step="0.001"
            value={f}
            onChange={(e) => onFChange(parseFloat(e.target.value))}
          />
        </div>
        
        {/* Kill rate slider */}
        <div className="slider-group">
          <label htmlFor="k-slider">
            Kill Rate (k): <span className="value">{k.toFixed(4)}</span>
          </label>
          <input
            id="k-slider"
            type="range"
            min="0.04"
            max="0.07"
            step="0.001"
            value={k}
            onChange={(e) => onKChange(parseFloat(e.target.value))}
          />
        </div>
        
        {/* Speed slider */}
        <div className="slider-group">
          <label htmlFor="speed-slider">
            Speed: <span className="value">{speed} steps/frame</span>
          </label>
          <input
            id="speed-slider"
            type="range"
            min="1"
            max="16"
            step="1"
            value={speed}
            onChange={(e) => onSpeedChange(parseInt(e.target.value))}
          />
        </div>
        
        {/* Brush size slider */}
        <div className="slider-group">
          <label htmlFor="brush-slider">
            Brush Size: <span className="value">{brushSize}px</span>
          </label>
          <input
            id="brush-slider"
            type="range"
            min="5"
            max="30"
            step="1"
            value={brushSize}
            onChange={(e) => onBrushSizeChange(parseInt(e.target.value))}
          />
        </div>
      </div>
      
      <div className="controls-section">
        <h3>Presets</h3>
        <div className="preset-grid">
          {PRESET_KEYS.map((key, idx) => (
            <button
              key={key}
              className={`preset-btn ${preset === key ? 'active' : ''}`}
              onClick={() => handlePresetClick(key)}
              title={`${PRESETS[key].description} (Press ${idx + 1})`}
            >
              <span className="preset-key">{idx + 1}</span>
              <span className="preset-name">{PRESETS[key].name}</span>
            </button>
          ))}
        </div>
      </div>
      
      <div className="controls-section">
        <h3>Colormap</h3>
        
        <select 
          className="colormap-select"
          value={colormap}
          onChange={handleColormapChange}
        >
          {COLORMAP_NAMES.map(name => (
            <option key={name} value={name}>
              {name.charAt(0).toUpperCase() + name.slice(1)}
            </option>
          ))}
        </select>
        
        <div className="colormap-preview">
          <ColormapPreview name={colormap} />
        </div>
      </div>
      
      <div className="controls-section">
        <h3>Keyboard Shortcuts</h3>
        
        <ul className="shortcuts-list">
          <li><kbd>Space</kbd> Pause/Resume</li>
          <li><kbd>R</kbd> Reset simulation</li>
          <li><kbd>1-6</kbd> Load presets</li>
          <li><kbd>C</kbd> Cycle colormap</li>
          <li><kbd>Mouse</kbd> Paint V chemical</li>
        </ul>
      </div>
    </div>
  );
}

/**
 * Renders a preview gradient of the selected colormap.
 * 
 * @param {Object} props - Component props
 * @param {string} props.name - Colormap name
 */
function ColormapPreview({ name }) {
  // Map colormap name to CSS gradient
  const gradients = {
    viridis: 'linear-gradient(90deg, #440154, #31688e, #35b779, #fde725)',
    plasma: 'linear-gradient(90deg, #0d0887, #7e03a8, #cc4778, #f0f921)',
    inferno: 'linear-gradient(90deg, #000004, #420a68, #932667, #dd513a, #fca50a, #fcffa4)',
    grayscale: 'linear-gradient(90deg, #000000, #ffffff)'
  };
  
  return (
    <div 
      className="colormap-gradient"
      style={{ background: gradients[name] || gradients.viridis }}
    />
  );
}

export default Controls;
