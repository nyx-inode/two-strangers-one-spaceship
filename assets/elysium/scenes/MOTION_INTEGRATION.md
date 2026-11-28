# ELYSIUM isolated motion layers — prototype

The 5 exterior plates and original preview are preserved. `layers/` contains 5 alpha-channel waterfall sprites, 5 animated-water highlight textures, an independent gas-giant sphere, rings, and a horizontally scrolling atmospheric cloud texture. `motion_preview.html` demonstrates actual moving highlight textures and planet cloud drift (not just opacity pulsing).

**Limitations:** The isolated art is generated separately and does not match the baked waterfall/planet shapes pixel-for-pixel. The scene plates still contain the original waterfalls and planet. Overlaying these sprites directly on those regions will double imagery. Before production integration, create cleaned background plates (remove the original baked objects), position/scale each asset, split ring front/back occlusion and mask water highlights to the visible falling-water portions. The preview deliberately shows isolated layers against a neutral background rather than claiming to solve the cleanup. The scrolling atmospheric bands are a 2.5D approximation of axial rotation, not a physically accurate 3D sphere.

Run `python3 -m http.server 8000` in this folder and open `motion_preview.html`. Reduced-motion preferences disable movement; Pause is also available. No changes to Supabase or game code.
