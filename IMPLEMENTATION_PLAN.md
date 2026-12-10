# AgroLink 3D Landing Page - Implementation Plan

## Project Overview
Transform the existing AgroLink landing page into a modern, responsive 3D website using React Three Fiber with mouse-tracking parallax interactions.

## Architecture
- **Framework**: React 18 + Vite + TypeScript
- **3D Engine**: React Three Fiber + Drei
- **Styling**: Tailwind CSS + CSS Variables
- **Animations**: Framer Motion + R3F useFrame
- **State**: React Context (Theme, Language, Auth)

## Phase 1: Core 3D Infrastructure

### 1.1 Create Reusable 3D Components
- `src/components/3d/Canvas3D.tsx` - Wrapper for R3F Canvas with consistent settings
- `src/components/3d/Scene3D.tsx` - Base scene with lighting, environment, controls
- `src/components/3d/MouseParallax.tsx` - Mouse tracking hook for parallax effects
- `src/components/3d/ScrollParallax.tsx` - Scroll-based animation controller

### 1.2 Create 3D Model Library
- `src/components/3d/models/AgriField.tsx` - Procedural agricultural field
- `src/components/3d/models/ParticleField.tsx` - Floating particles/dust
- `src/components/3d/models/EquipmentShowcase.tsx` - Interactive equipment models
- `src/components/3d/models/FeatureModels.tsx` - Models for each feature card

## Phase 2: Hero Section Transformation

### 2.1 Immersive 3D Background
- Full-screen Canvas behind hero content
- Procedural field with crops, terrain variation
- Particle system (dust, pollen, light rays)
- Mouse parallax on camera position
- Responsive: simplified on mobile, full on desktop

### 2.2 Interactive Equipment Showcase
- Replace static stat cards with floating 3D equipment
- 4 equipment pieces orbiting/rotating
- Mouse parallax on each model
- Click/tap to focus on equipment
- Responsive grid on mobile

## Phase 3: Features Section Enhancement

### 3.1 3D Feature Cards
- Each card has a mini 3D model preview
- Model rotates slowly, responds to hover
- Click to expand into full 3D view (modal)
- Lazy-loaded Canvas per card (IntersectionObserver)

## Phase 4: How It Works - 3D Steps

### 4.1 Animated 3D Step Illustrations
- Each step has a unique 3D scene
- Scroll-triggered animations
- Models build themselves on scroll
- Connecting lines/paths between steps

## Phase 5: Performance & Polish

### 5.1 Optimization
- Suspense boundaries for all 3D content
- Lazy loading with dynamic imports
- Reduced quality on mobile/low-end devices
- prefers-reduced-motion support

### 5.2 Accessibility
- ARIA labels for 3D content
- Keyboard navigation
- Fallback images for no-JS/low-end
- Screen reader descriptions

## File Structure
```
src/components/3d/
├── Canvas3D.tsx              # R3F Canvas wrapper
├── Scene3D.tsx               # Base scene setup
├── MouseParallax.tsx         # Mouse tracking hook
├── ScrollParallax.tsx        # Scroll controller
├── models/
│   ├── AgriField.tsx         # Procedural field
│   ├── ParticleField.tsx     # Particle system
│   ├── EquipmentShowcase.tsx # Hero equipment
│   ├── FeatureModels.tsx     # Feature card models
│   └── StepModels.tsx        # How-it-works models
├── Hero3DBackground.tsx      # Hero background composition
├── HeroEquipmentCarousel.tsx # Hero equipment display
├── Feature3DCard.tsx         # Feature card with 3D
├── Step3DIllustration.tsx    # Step illustration
└── index.ts                  # Exports
```

## Responsive Breakpoints
- Mobile (< 640px): Static images, no Canvas
- Tablet (640-1024px): Simplified 3D, reduced particles
- Desktop (> 1024px): Full 3D experience

## Color Scheme (from existing design)
- Primary: hsl(142, 64%, 34%) - Emerald green
- Accent: hsl(80, 60%, 50%) - Lime green
- Background: hsl(120, 20%, 98%) - Light green tint
- Card: white
- Text: hsl(150, 30%, 10%) - Dark green-gray