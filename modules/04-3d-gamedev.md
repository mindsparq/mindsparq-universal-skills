# Module 04: 3D, Game Development & Animation Studio

Synthesized from: `o3de-development`, `MonoGame-develop`, `box3d-main`, `Claw3D-main`, `SAMAY_MASTER_SKILL_OS`, `mindsparq-unity-3d-animation`, `agentic-awesome-skills`.

## Unified 2D/3D Game Production Pipeline
1. **Engine Selection:**
   - **Unity 6 LTS (URP):** Primary cross-platform 3D engine for Android/iOS/Windows/Linux/WebGL.
   - **Godot 4.x:** Lightweight, open-source 2D/3D rapid development (ideal for 10 GB RAM laptops).
   - **MonoGame / C#:** High-performance custom 2D/3D code-first game framework.
   - **O3DE & Box3D:** AAA C++ 3D rendering and high-precision 3D rigid-body physics reference.
   - **Blender + Claw3D:** Sculpting, retopology, UV/PBR baking, rigging, and 3D agent workspaces.
2. **Realism & Animation Rules:**
   - Separate rigs & Animator Controllers for Humanoid, Quadruped/Animal, and Vehicles.
   - Enforce grounded contact shadows, IK foot placement, zero foot sliding, and physically plausible PBR roughness/normal maps.
3. **Budget-Hardware Optimization (i3-1005G1 / 10 GB RAM):**
   - Use LODs, frustum/occlusion culling, object pooling, ASTC/Crunch textures, and avoid running heavy Unity + Blender renders concurrently.
   - Target explicit quality tiers: Low (30 FPS), Medium (45–60 FPS), High (60 FPS).
