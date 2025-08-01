# Sphere Solar System

Name: Isaac Nee  
Course: COMP 3801 – Computer Graphics  
Project: Sphere Solar System  
Date: 6/10/2025

---

# Overview

This project creates a more realistic solar system using WebGL where planets are UV spheres and lighting is calculated using the Phong model. The simulation includes:

- A glowing Sun at the center (emissive)
- Eight orbiting planets (Mercury through Neptune)
- Moons for Earth (1) and Jupiter (3)
- Saturn’s ring using triangle strips
- Orbit rings for all planets with toggle visibility
- A spaceship camera with keyboard controls
- Three viewports:
  - Split: ship view (bottom) and map view (top)
  - Map-only: overhead solar system view
  - Ship-only: forward-facing spaceship view

---

# Controls

- z/x: Move forward/backward  
- a/d: Move left/right  
- w/s: Move up/down  
- q/e: Rotate ship  
- Button: Play/Pause simulation  
- Button: Toggle Orbits  
- Button: Switch Viewport Mode

---

# Notes

- Planets and moons are built with UV sphere geometry using triangle strips  
- Phong lighting is applied in the vertex shader using Gouraud shading  
- Sun, ship, and rings are emissive (ambient-only) objects  
- Texture coordinates and shader support are implemented for planet textures  
- **Note:** While the system is built to support texture mapping, the textures do not display correctly The image pipeline is fully implemented, but visual output remains untextured.  
**As a result, planets may appear less colorful or vibrant due to the minimal lighting alone being used without texture enhancement.**
- **Important:** For the ship, the planets do not appear immediately — you must move the ship left or right (using `a`/`d`) to see them in the distance. The ship starts off-center from the solar system.