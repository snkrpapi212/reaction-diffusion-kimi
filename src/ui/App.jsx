/**
 * @fileoverview Main application component for Gray-Scott Reaction-Diffusion simulator.
 * 
 * This is the root component that orchestrates the simulation, rendering,
 * and user interaction. It manages the main simulation loop and state.
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GrayScott } from '../simulation/GrayScott.js';
import { Renderer } from '../rendering/Renderer.js';
import { PRESETS, getPreset } from '../simulation/presets.js';
import { Controls } from './Controls.jsx';

// Simulation constants
const GRID_WIDTH = 512;
const GRID_HEIGHT = 512;

/**
 * Main application component.
 * Manages the simulation state, rendering loop, and user interactions.
 * 
 * @returns {JSX.Element} - Root application element
 */
export function App() {
  // Canvas reference
  const canvasRef = useRef(null);
  
  // Simulation instance references (persist across renders)
  const simulationRef = useRef(null);
  const rendererRef = useRef(null);
  const animationRef = useRef(null);
  const fpsTimeRef = useRef(0);
  const fpsFramesRef = useRef(0);
  const stepCountRef = useRef(0);
  
  // Mouse interaction state
  const mouseRef = useRef({ 
    isDown: false, 
    x: 0, 
    y: 0,
    lastX: 0,
    lastY: 0
  });
  
  // UI State
  const [isRunning, setIsRunning] = useState(true);
  const [f, setF] = useState(0.0545);
  const [k, setK] = useState(0.062);
  const [speed, setSpeed] = useState(4);
  const [brushSize, setBrushSize] = useState(10);
  const [colormap, setColormap] = useState('viridis');
  const [preset, setPreset] = useState('coral');
  const [fps, setFps] = useState(60);
  const [stepCount, setStepCount] = useState(0);
  
  /**
   * Initializes the simulation and renderer.
   * Called once on component mount.
   */
  useEffect(() => {
    if (!canvasRef.current) return;
    
    // Create simulation with initial coral preset parameters
    simulationRef.current = new GrayScott(GRID_WIDTH, GRID_HEIGHT, {
      f: PRESETS.coral.f,
      k: PRESETS.coral.k,
      Du: 0.2097,
      Dv: 0.105
    });
    
    // Create renderer
    rendererRef.current = new Renderer(
      canvasRef.current, 
      GRID_WIDTH, 
      GRID_HEIGHT, 
      'viridis'
    );
    
    // Initial seed at center
    simulationRef.current.seed(GRID_WIDTH / 2, GRID_HEIGHT / 2, 10);
    
    // Handle window resize
    const handleResize = () => {
      if (rendererRef.current) {
        rendererRef.current.resize();
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    
    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);
  
  /**
   * Main simulation and rendering loop.
   * Uses requestAnimationFrame for smooth 60fps rendering.
   */
  useEffect(() => {
    const loop = (timestamp) => {
      const sim = simulationRef.current;
      const renderer = rendererRef.current;
      
      if (sim && renderer) {
        if (isRunning) {
          // Run multiple simulation steps per frame for speed
          // This allows the simulation to evolve faster than real-time
          sim.step(speed);
          stepCountRef.current += speed;
          setStepCount(stepCountRef.current);
          
          // Render the current state
          renderer.render(sim.V);
        }
        
        // Calculate FPS
        fpsFramesRef.current++;
        if (timestamp - fpsTimeRef.current >= 1000) {
          setFps(fpsFramesRef.current);
          fpsFramesRef.current = 0;
          fpsTimeRef.current = timestamp;
        }
      }
      
      animationRef.current = requestAnimationFrame(loop);
    };
    
    animationRef.current = requestAnimationFrame(loop);
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isRunning, speed]);
  
  /**
   * Updates simulation parameters when f or k changes.
   */
  useEffect(() => {
    if (simulationRef.current) {
      simulationRef.current.setParams({ f, k });
    }
  }, [f, k]);
  
  /**
   * Updates colormap when it changes.
   */
  useEffect(() => {
    if (rendererRef.current) {
      rendererRef.current.setColormap(colormap);
    }
  }, [colormap]);
  
  /**
   * Keyboard event handlers.
   * Implements shortcuts: Space (pause), R (reset), 1-6 (presets), C (colormap)
   */
  useEffect(() => {
    const handleKeyDown = (e) => {
      switch (e.key) {
        case ' ': // Space: pause/resume
          e.preventDefault();
          handleTogglePause();
          break;
        case 'r':
        case 'R': // R: reset
          handleReset();
          break;
        case 'c':
        case 'C': // C: cycle colormap
          handleCycleColormap();
          break;
        case '1':
        case '2':
        case '3':
        case '4':
        case '5':
        case '6': // 1-6: load presets
          const idx = parseInt(e.key);
          const keys = ['coral', 'spots', 'stripes', 'mitosis', 'labyrinth', 'worms'];
          if (keys[idx - 1]) {
            handlePresetChange(keys[idx - 1]);
          }
          break;
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
  
  /**
   * Mouse event handlers for painting.
   */
  const handleMouseDown = useCallback((e) => {
    const canvas = canvasRef.current;
    if (!canvas || !simulationRef.current) return;
    
    const rect = canvas.getBoundingClientRect();
    const scaleX = GRID_WIDTH / rect.width;
    const scaleY = GRID_HEIGHT / rect.height;
    
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    
    mouseRef.current = { 
      isDown: true, 
      x, 
      y, 
      lastX: x, 
      lastY: y 
    };
    
    // Paint immediately on click
    simulationRef.current.paint(x, y, brushSize, 1.0, 0.0);
    
    // Force a render if paused
    if (!isRunning && rendererRef.current) {
      rendererRef.current.render(simulationRef.current.V);
    }
  }, [brushSize, isRunning]);
  
  const handleMouseMove = useCallback((e) => {
    const canvas = canvasRef.current;
    if (!canvas || !simulationRef.current) return;
    
    const rect = canvas.getBoundingClientRect();
    const scaleX = GRID_WIDTH / rect.width;
    const scaleY = GRID_HEIGHT / rect.height;
    
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    
    mouseRef.current.x = x;
    mouseRef.current.y = y;
    
    // Paint while dragging
    if (mouseRef.current.isDown) {
      // Interpolate between last position and current for smooth lines
      const { lastX, lastY } = mouseRef.current;
      const dx = x - lastX;
      const dy = y - lastY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const steps = Math.ceil(dist);
      
      for (let i = 0; i <= steps; i++) {
        const t = steps > 0 ? i / steps : 0;
        const px = lastX + dx * t;
        const py = lastY + dy * t;
        simulationRef.current.paint(px, py, brushSize, 1.0, 0.0);
      }
      
      mouseRef.current.lastX = x;
      mouseRef.current.lastY = y;
      
      // Force a render if paused
      if (!isRunning && rendererRef.current) {
        rendererRef.current.render(simulationRef.current.V);
      }
    }
  }, [brushSize, isRunning]);
  
  const handleMouseUp = useCallback(() => {
    mouseRef.current.isDown = false;
  }, []);
  
  // Touch event handlers for mobile support
  const handleTouchStart = useCallback((e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const mouseEvent = new MouseEvent('mousedown', {
      clientX: touch.clientX,
      clientY: touch.clientY
    });
    handleMouseDown(mouseEvent);
  }, [handleMouseDown]);
  
  const handleTouchMove = useCallback((e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const mouseEvent = new MouseEvent('mousemove', {
      clientX: touch.clientX,
      clientY: touch.clientY
    });
    handleMouseMove(mouseEvent);
  }, [handleMouseMove]);
  
  const handleTouchEnd = useCallback((e) => {
    e.preventDefault();
    handleMouseUp();
  }, [handleMouseUp]);
  
  /**
   * Control handlers.
   */
  const handleTogglePause = useCallback(() => {
    setIsRunning(prev => !prev);
  }, []);
  
  const handleReset = useCallback(() => {
    if (simulationRef.current) {
      simulationRef.current.reset();
      simulationRef.current.seed(GRID_WIDTH / 2, GRID_HEIGHT / 2, 10);
      stepCountRef.current = 0;
      setStepCount(0);
    }
  }, []);
  
  const handleFChange = useCallback((value) => {
    setF(value);
    setPreset('custom');
  }, []);
  
  const handleKChange = useCallback((value) => {
    setK(value);
    setPreset('custom');
  }, []);
  
  const handleSpeedChange = useCallback((value) => {
    setSpeed(value);
  }, []);
  
  const handleBrushSizeChange = useCallback((value) => {
    setBrushSize(value);
  }, []);
  
  const handleColormapChange = useCallback((name) => {
    setColormap(name);
  }, []);
  
  const handleCycleColormap = useCallback(() => {
    const maps = ['viridis', 'plasma', 'inferno', 'grayscale'];
    const idx = maps.indexOf(colormap);
    setColormap(maps[(idx + 1) % maps.length]);
  }, [colormap]);
  
  const handlePresetChange = useCallback((key) => {
    const presetData = getPreset(key);
    if (presetData) {
      setF(presetData.f);
      setK(presetData.k);
      setPreset(key);
      if (simulationRef.current) {
        simulationRef.current.setParams({ f: presetData.f, k: presetData.k });
      }
    }
  }, []);
  
  return (
    <div className="app">
      <div className="canvas-container">
        <canvas
          ref={canvasRef}
          className="simulation-canvas"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        />
      </div>
      
      <Controls
        isRunning={isRunning}
        f={f}
        k={k}
        speed={speed}
        brushSize={brushSize}
        colormap={colormap}
        preset={preset}
        fps={fps}
        stepCount={stepCount}
        onTogglePause={handleTogglePause}
        onReset={handleReset}
        onFChange={handleFChange}
        onKChange={handleKChange}
        onSpeedChange={handleSpeedChange}
        onBrushSizeChange={handleBrushSizeChange}
        onColormapChange={handleColormapChange}
        onPresetChange={handlePresetChange}
      />
    </div>
  );
}

export default App;
