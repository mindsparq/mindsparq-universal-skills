# Module 04: Cinematic 2D/3D Game Development Studio

Unified pipeline integrating **Unity**, **Godot 4**, **Blender**, and **2D/3D Animation** tools for cinematic, playable games on modest hardware.

## Engine Selection Matrix (10GB RAM / i3-1005G1 Friendly)
- **Godot 4 (Primary Lightweight Choice):** Ultra-fast startup, tiny footprint, great 2D (`AnimatedSprite2D`, `Skeleton2D`, `AnimationTree`) and clean 3D (`Forward+` / `Compatibility` OpenGL renderer for integrated GPUs).
- **Unity (Industry Standard):** Use URP (Universal Render Pipeline), 2D Animation Package, **Cinemachine** for dynamic cameras, and **Timeline** for cutscenes.
- **Blender (Asset & Animation Pipeline):** Low-poly stylized or optimized mid-poly modeling, armature rigging, Mixamo/mocap retargeting, texture baking, and `.glb`/`.gltf` export.

## Cinematic Production Pipeline
1. **Pre-Production:** Concept doc, core gameplay loop, art style bible, 1-page storyboard.
2. **2D & 3D Animation:**
   - Idle, Run, Jump, Attack, Hit, Death state machines via `AnimationTree` / `Animator`.
   - Squash-and-stretch, anticipation, hit-stop, camera shake, and particle VFX.
3. **Cinematics & Lighting:**
   - Key/Fill/Rim lighting, baked lightmaps (never heavy real-time raytracing on iGPU), Cinemachine/Camera3D dolly tracks, subtitle tracks, and spatial audio.
4. **Performance & Optimization:**
   - Target 60 FPS on integrated graphics; texture atlasing, object pooling, LODs, occlusion culling, and profile before shipping.
5. **QA & Build:** Export pipelines for Android (APK/AAB), Windows, and Linux.
