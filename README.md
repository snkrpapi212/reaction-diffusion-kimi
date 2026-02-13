# Gray-Scott Reaction-Diffusion Simulator

An interactive browser-based simulation of the Gray-Scott reaction-diffusion system. Create mesmerizing organic patterns in real-time by adjusting chemical reaction parameters.

![Gray-Scott Simulation](https://user-images.githubusercontent.com/placeholder/screenshot.png)

## 🔬 The Science

### What is Reaction-Diffusion?

Reaction-diffusion systems describe how the concentration of substances changes under the influence of two processes:
1. **Reaction** - chemicals transform into each other
2. **Diffusion** - chemicals spread out due to concentration gradients

### The Gray-Scott Model

The Gray-Scott model simulates two virtual chemicals **U** and **V** reacting and diffusing across a 2D grid:

```
dU/dt = Du × ∇²U - U×V² + f×(1 - U)
dV/dt = Dv × ∇²V + U×V² - (f + k)×V
```

**Where:**
- **U** = concentration of chemical A (starts at 1.0 everywhere)
- **V** = concentration of chemical B (injected by user)
- **Du** = diffusion rate of U (default: 0.2097)
- **Dv** = diffusion rate of V (default: 0.105)
- **f** = feed rate - how fast U is added (controls pattern type)
- **k** = kill rate - how fast V is removed (controls pattern type)
- **∇²** = discrete Laplacian operator (measures local diffusion)

The discrete Laplacian using a 5-point stencil:
```
∇²X[i,j] = X[i-1,j] + X[i+1,j] + X[i,j-1] + X[i,j+1] - 4×X[i,j]
```

Time integration uses the Euler method with dt=1.0, running 4-16 steps per animation frame for speed.

## 🚀 Tech Stack

- **React 19** - UI framework
- **Vite** - Build tool and dev server
- **HTML5 Canvas 2D** - Rendering via ImageData
- **Float32Array** - High-performance numerical computation
- **Vitest** - Unit testing framework

## 📦 Installation

```bash
# Clone the repository
git clone https://github.com/snkrpapi212/reaction-diffusion-kimi.git
cd reaction-diffusion-kimi

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run tests
npm test
```

## 🎮 Controls & Features

### Mouse Interaction
- **Click/Drag** on canvas - Paint V chemical (seeds pattern formation)

### Keyboard Shortcuts
| Key | Action |
|-----|--------|
| `Space` | Pause/Resume simulation |
| `R` | Reset to initial state |
| `1-6` | Load presets: Coral, Spots, Stripes, Mitosis, Labyrinth, Worms |
| `C` | Cycle through colormaps |

### Adjustable Parameters
- **Feed Rate (f)** - 0.01 to 0.1 - Controls how fast U is added
- **Kill Rate (k)** - 0.04 to 0.07 - Controls how fast V is removed
- **Speed** - 1 to 16 steps/frame - Simulation speed
- **Brush Size** - 5 to 30 pixels - Painting brush radius

### Presets

| # | Preset | Feed (f) | Kill (k) | Description |
|---|--------|----------|----------|-------------|
| 1 | Coral | 0.0545 | 0.062 | Branching coral-like patterns |
| 2 | Spots | 0.035 | 0.065 | Isolated stable spots/pearls |
| 3 | Stripes | 0.022 | 0.051 | Zebra-like parallel stripes |
| 4 | Mitosis | 0.028 | 0.062 | Cell division patterns |
| 5 | Labyrinth | 0.029 | 0.057 | Maze-like labyrinth patterns |
| 6 | Worms | 0.078 | 0.061 | Moving worm-like structures |

### Colormaps
- **Viridis** - Purple→Blue→Green→Yellow (perceptually uniform)
- **Plasma** - Purple→Red→Orange→Yellow (high contrast)
- **Inferno** - Black→Purple→Red→Yellow→White (dynamic range)
- **Grayscale** - Black→White (classic)

## 🖼️ Screenshots

### Coral Pattern
*Branching structures that grow from seed points, resembling coral formations*

### Spots Pattern
*Isolated stable spots that remain localized, creating pearl-like structures*

### Labyrinth Pattern
*Complex maze-like patterns with interconnected paths*

### Worms Pattern
*Self-propelling worm-like structures that move across the grid*

## 🧪 Testing

The project includes comprehensive unit tests (25+ tests):

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch
```

**Test Coverage:**
- Simulation math (10 tests) - Initialization, Laplacian, step evolution
- Presets (6 tests) - Parameter validation
- Rendering (6 tests) - Colormaps, ImageData
- Utils (3+ tests) - Math utilities

## 🏗️ Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed information about:
- Simulation algorithm implementation
- Data structures and double-buffering
- Rendering pipeline optimizations
- Component design

## 📝 License

MIT License - feel free to use and modify!

## 🙏 Credits

- Gray-Scott model by P. Gray and S.K. Scott (1983)
- Inspired by [Karl Sims' reaction-diffusion tutorial](http://www.karlsims.com/rd.html)
- Colormaps from Matplotlib (viridis, plasma, inferno)

## 🔗 Links

- [Live Demo](https://github.com/snkrpapi212/reaction-diffusion-kimi)
- [Repository](https://github.com/snkrpapi212/reaction-diffusion-kimi)
- [Report Issues](https://github.com/snkrpapi212/reaction-diffusion-kimi/issues)
