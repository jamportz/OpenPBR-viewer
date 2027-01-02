# OpenPBR-viewer
An example implementation of the [OpenPBR Surface](https://github.com/AcademySoftwareFoundation/OpenPBR) shading model (v1.2) in WebGL, with a progressive pathtracer (the reference) and a real-time rasterizer that share the same BSDF code.

Run the live app [here](https://portsmouth.github.io/OpenPBR-viewer).

<img src="https://github.com/portsmouth/OpenPBR-viewer/blob/main/images/metal2.png" width="49%"> <img src="https://github.com/portsmouth/OpenPBR-viewer/blob/main/images/absorption.png" width="49%">

<img src="https://github.com/portsmouth/OpenPBR-viewer/blob/main/images/dispersion2.png" width="49%"> <img src="https://github.com/portsmouth/OpenPBR-viewer/blob/main/images/bubbles.png" width="49%">

<img src="https://github.com/portsmouth/OpenPBR-viewer/blob/main/images/honey.png" width="49%"> <img src="https://github.com/portsmouth/OpenPBR-viewer/blob/main/images/subsurface.png" width="49%">

## Features

- **OpenPBR v1.2**: every parameter of the specification, including specular haze, retroreflectivity, the energy-conserving EON diffuse model, F82-tint metals, decoupled `specular_weight`, coat darkening, thin-film iridescence (hero-wavelength Airy summation), dispersion, volumetric transmission and subsurface scattering (a random walk, guided towards the surface by Dwivedi sampling, unbiased; by default with the diffuse boundary the specification allows, which converges several times faster than the exact dielectric one, also available), fuzz, thin-walled mode, and the spec's input clamping. Rough metals and rough dielectrics have multiple-scattering energy compensation (Kulla-Conty for metals, Turquin's scaling for the dielectric reflection and transmission), so they don't darken.
- **Pathtracer**: an unbiased reference by default: next-event estimation with multiple importance sampling of the environment, the sun and the light box (cutouts let the light samples through, as they do the paths), spectral rendering when dispersion or thin film is active, and depth of field. An optional firefly clamp is available (off by default, since it adds bias). The first image appears within a few seconds: the kernel is first compiled specialized to the features the material uses, then a general kernel compiles in the background, so changing a parameter, texture, light or render setting never waits for a recompile. While you orbit or drag a slider it stays interactive and clean (while you drag a slider, the frames reuse the same random numbers, so the noise holds still and you see the parameter's effect rather than shimmer) (35-50 fps at 2200×1240 on an RTX 2080 Ti): each frame traces paths at one pixel in 2×2 to 12×12 (as many as fit in about 30 ms of GPU time), accumulates them at that resolution over the past frames (reprojected as the camera moves), and reconstructs the full-resolution image from them, guided by a full-resolution pass of the first visible surfaces, so textures and edges stay sharp. The rasterizer's image of the reflected light (and of its approximation of subsurface scattering) serves as a control variate: only the paths' difference from it is reconstructed at the lower resolution, so highlights, reflections, normal-map detail and the forms of translucent objects stay sharp too while the view moves. Once you stop, it accumulates full-resolution samples, fading in from the last interactive frame (when a sample takes long, as for a dense subsurface medium in a multi-million-triangle scan, the interactive frames go on for a moment first, so the image shown meanwhile is clean); the scene is latched for each sample, and only complete samples are shown, so there's no tearing. A render region (B, then drag a rectangle in the view) restricts the pathtracer to a part of the view, so a detail refines many times faster, the rest of the view kept, dimmed. Work is queued to the GPU under a time budget measured with fences and timer queries, so heavy settings don't hit the GPU watchdog.
- **Denoiser** (on by default, display only): after a change, the previous image is reprojected into the new view and reused for the first few samples (remodulated by the new albedo, and clipped where the new samples disagree with it, so edits show at once without ghosting), and an edge-avoiding filter guided by the albedo, normal and depth of the first visible surface (or of the surface seen through smooth glass) removes the noise (fireflies first have their excess spread over their neighbors, so no energy is lost). Where the light comes out from beneath the surface (subsurface scattering, scattering media), it came in through the neighbors' albedo, so there the filter doesn't cross the albedo's edges, and thin veins and seams keep their color. The filter waits, region by region, until the noise has fallen below a limit (Denoise below, in the Render panel): until then the samples show as they are, since filtering very noisy parts (light through glass, caustics) makes blotches and hides detail. The filtering fades out as the image converges, and the accumulated image itself stays unbiased.
- **Rasterizer**: the same closure code, evaluated exactly for the sun (with soft shadows; the glossy lobes see the sun's disk, by linearly transformed cosines, as they see the light box) and with split-sum prefiltered environment lighting per lobe (coat, metal, dielectric reflection, haze, fuzz, and an approximation of subsurface scattering). Transmissive materials refract the scene behind them (screen-space refraction, blurred by roughness); a medium inside absorbs and scatters over the object's actual thickness along the view (from a pass that sums the distances to its back faces less those to its front faces), its scattered light that of a slab of that thickness (Kubelka-Munk, with the pathtracer's half-space albedo).
- **MaterialX**: open and save `open_pbr_surface` materials as `.mtlx`, or as a `.zip` that includes the textures. Import supports node graphs made of `image`, `tiledimage`, `gltf_image`, `place2d`, `triplanarprojection`, `normalmap`, `heighttonormal`, `bump`, `colorcorrect`, `multiply`, `extract`/`separate`, `swizzle`, `convert`, `luminance`, `dot` and `invert` nodes, a `displacement` shader of an image or a pattern, plus color-space conversion and `standard_surface` materials (converted to OpenPBR). Procedural patterns are saved as the MaterialX nodes that compute them, and read back.
- **Textured materials**: drop an image onto any parameter's texture slot. Each texture has a channel, a UV transform or triplanar projection, inversion, color correction (exposure, saturation, contrast, hue, gamma, lift, gain: the MaterialX `colorcorrect` node), and a normal-map strength; a height map can be used as a bump map. A texture's preview shows it as stored and as the material uses it, with its statistics and histogram, and a textured parameter's slider stays live, as a multiplier of the texture. A texture can be reused for other parameters (from the + menu, or by dragging its thumbnail onto another parameter's +): a color map as a roughness or a bump, for instance. Textures keep their real size on the real-size scenes. Models without UVs use triplanar projection automatically.
- **Displacement**: the relief of a normal or height map, or of a procedural bump, can be made real geometry: the object is subdivided (to a budget of up to 8 million triangles, and no finer than the texture's texels) and displaced along its normals, so the relief has its own silhouette and shadows, while the map still shades the displaced surface, so its detail finer than the mesh (pores, grain) stays in the shading. A normal map is integrated into the height field whose slopes it gives. It's computed in the background, with its progress shown, and a change of its height only moves the vertices (a fraction of a second for a million triangles). It's saved to MaterialX as a `displacement` shader.
- **Procedural patterns**: any parameter can instead take a pattern (noise, marble, cells, tiles, cracks or checker) that mixes between two values, or bumps the surface when it's on a normal. Patterns are 3D functions of the position on the object (no UVs needed, and no seams), or 2D functions of the UVs, with their own parameters (octaves, jitter, crack width, a variation seed). They use MaterialX's own noise functions (`fractal3d`, `worleynoise3d`), so an exported material looks the same in other MaterialX renderers.
- **Material library**: 109 textured, realistic materials (metals, wood, stone, nature, ceramics, glass and liquids, fabric and leather, paint and plastic, skin, food), made from 2K CC0 photoscanned texture sets or procedural maps, with physically based OpenPBR parameters: measured metal reflectances with the F82 tint, diffuse roughness, fuzz on fabrics, coats (lacquer, shellac, anodizing, glaze, a film of water on wet gravel), subsurface scattering (marble, onyx, jade, wax, porcelain, snow; skin of three tones with pores and freckles, milk, ketchup, an apple under its waxy peel, salmon, a leaf and a rose petal (thin-walled, glowing when backlit), a succulent with its bloom, translucent plastics and alabaster, the media measured where there are measurements), transmission through absorbing and scattering media (colored glass, gems, water, honey, opal glass, an index-matched smoke), thin film, haze, dispersion, anisotropy, cutouts and emission. Each material's tooltip says what of the model it shows. Plus the 83 example materials from the OpenPBR repository, searchable by name, category and notes. The viewer opens on the library, in the pathtracer, while it gets ready behind it. The textured library is built by `tools/texlib/build.py`.
- **Scenes and lighting**: seventeen scenes (the standard shader ball; six real-size CC0 models from Poly Haven: a lion head, a rearing horse, a tea set, throw pillows, a spider conch shell and a hurricane lantern; seven high-resolution scans, also at real size: a brain coral (1 million triangles) and a marble bust from the Smithsonian's Open Access, Keenan Crane's Inigo the Dragon, Thorvaldsen's Recumbent Lion and Ganymede with Jupiter's Eagle (4 million triangles each) from the Thorvaldsens Museum, and the Head of David and the Augustus of Prima Porta (casts in SMK, the National Gallery of Denmark); and Glavenus, a terrain and a bearded man), or any `.glb` model. Lighting comes from preset HDR environments or your own `.hdr`, `.exr` or equirectangular image, with an analytic sun, a light box (a rectangular area light, like a studio softbox) and a ground plane. By default the light box alone lights the object; the Lighting tab's presets (a studio, three-point lighting, an overhead softbox, a backlight, raking light, the environment alone, outdoors) are placed relative to the view and fitted to the object's size and proportions. In the Lighting tab, the light box has handles in the view to move and resize it, and a double-click (or Shift+drag) on the object puts a highlight (of the light box, or of the sun) under the pointer.
- **The shader code, explained**: the code is meant to be read. The </> button of each section of the material panel (or C) opens the GLSL that the page runs, with a short explanation of that part of the model (the layering, the metal's F82 tint, the energy compensation, the coat's darkening, the random walk, ...) whose links jump to the functions and lines that implement it, and to the sections of the specification. Right-clicking a parameter lists the lines of code that use it.
- **Presets**: the Share button saves the whole view (scene, camera, material and its textures, lighting, render and display settings) as a file, or as a link when everything in it comes with the viewer, to show someone an effect or ask whether something is right. Opening a preset file or link restores the view. Display options include exposure, several tonemappers (AgX, Khronos PBR Neutral, ACES, Reinhard) and screenshots.

## Controls

| Input | Action |
| --- | --- |
| Left / right drag, wheel | Orbit / pan, zoom |
| W A S D Q E | Fly the camera |
| R | Toggle rasterizer / pathtracer |
| Space | Pause / resume the pathtracer |
| L | Material library |
| Ctrl+O | Open a MaterialX file (`.mtlx`, or `.zip` with textures), an environment (`.hdr`, `.exr`, image) or a model (`.glb`) |
| Ctrl+S | Save the material as MaterialX |
| F | Reset the camera |
| B | Render region: drag a rectangle in the view, and only that part is pathtraced (B again clears it) |
| Shift+drag on the object (Lighting tab) | Put the highlight of the light box (or of the sun) under the pointer |
| P | Screenshot |
| H | Hide / show the UI |
| C | The shader code, explained |
| Right-click a parameter | The lines of the shader code that use it |
| ? | Help |

You can also drag and drop files anywhere in the window.

## Running locally

Install [npm](https://www.npmjs.com/), then:

    npm install

**Development** (with hot-reload):

    npx vite

Then open http://localhost:5173/OpenPBR-viewer/ in your browser.

**Your own texture sets** (Megascans downloads, ambientCG sets and others):

    python tools/texlib/local.py <folder>

converts the texture sets it finds in the folder into OpenPBR materials (subsurface scattering for skin, marble, wax and
snow, fuzz for fabrics, diffuse roughness for stone and ground, metalness, the scan's real size up to 50 cm per tile)
in `local/materials/`, which the development server's library shows under "Local". Run it again after adding sets: it
converts only the new ones. It isn't part of the build, so their textures, which may not be redistributable, are never
deployed.

**Production build**:

    npm run build
    npm run preview

Then open http://localhost:8080/OpenPBR-viewer/ in your browser.

## Credits

This project uses the [Standard Shader Ball](https://github.com/usd-wg/assets/tree/main/full_assets/StandardShaderBall) asset. The library materials in `public/materials/openpbr/` are the example materials of the OpenPBR specification (Copyright Contributors to the OpenPBR Project, Apache License 2.0). The textures in `public/materials/textured/` are CC0 scans from [ambientCG](https://ambientcg.com) and [Poly Haven](https://polyhaven.com) (sources listed in its `NOTICE.md`). The models of the lion head, rearing horse, tea set, throw pillows, spider conch shell and hurricane lantern scenes are CC0 models from [Poly Haven](https://polyhaven.com) (see each scene's `NOTICE.md`; built by `tools/models/build.py`), as are the brain coral and marble bust scenes, CC0 scans from the Smithsonian's [Open Access](https://www.si.edu/openaccess) 3D collection; the dragon, Keenan Crane's [Inigo the Dragon](https://www.cs.cmu.edu/~kmcrane/Projects/ModelRepository/) (CC0); the recumbent lion and Ganymede, scans of Bertel Thorvaldsen's marbles released CC0 by the [Thorvaldsens Museum](https://www.thorvaldsensmuseum.dk/) (via Scan the World); and the head of David and the Augustus of Prima Porta, scans of plaster casts in [SMK](https://open.smk.dk/), the National Gallery of Denmark (public domain). The models that `tools/models` builds are compressed with [gltfpack](https://github.com/zeux/meshoptimizer) (meshopt), which the viewer decodes with three.js's meshopt decoder. BVH construction and traversal use [three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh); the rasterizer's area lighting uses three.js's LTC tables (Heitz et al. 2016). The procedural noise (`glsl/openpbr/procedural.glsl`) is ported from MaterialX's `mx_noise.glsl` (from Open Shading Language, Copyright Contributors to the Open Shading Language project, BSD-3-Clause).
