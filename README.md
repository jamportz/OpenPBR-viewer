# OpenPBR-viewer
An example implementation of the [OpenPBR Surface](https://github.com/AcademySoftwareFoundation/OpenPBR) shading model in a WebGL pathtracer and rasterizer. Includes support for the full OpenPBR v1.2 spec: coat darkening, thin-film iridescence, spectral dispersion, subsurface scattering, fuzz, and more.

Run the live app [here](https://jamportz.github.io/OpenPBR-viewer).

| Specular haze (v1.2) | Specular retroreflectivity (v1.2) |
|:---:|:---:|
| <img src="https://github.com/jamportz/OpenPBR-viewer/blob/main/images/haze.png" width="100%" alt="Shader ball in copper with a hazy glow around its highlights"> | <img src="https://github.com/jamportz/OpenPBR-viewer/blob/main/images/retroreflection.png" width="100%" alt="Orange retroreflective shader ball, bright when lit from near the camera"> |
| **Thin-film iridescence** | **Fuzz** |
| <img src="https://github.com/jamportz/OpenPBR-viewer/blob/main/images/thin_film.png" width="100%" alt="Metal shader ball with gold, pink and green thin-film colors"> | <img src="https://github.com/jamportz/OpenPBR-viewer/blob/main/images/fuzz.png" width="100%" alt="Dark red velvet shader ball with a soft pink sheen at the edges"> |

<sub>Rendered in the viewer's pathtracer, then denoised with Intel Open Image Denoise.</sub>

## Running locally

Install [npm](https://www.npmjs.com/), then:

    npm install

**Development** (with hot-reload):

    npx vite

Then open http://localhost:5173/OpenPBR-viewer in your browser.

**Production build**:

    npm run build
    npm run preview

Then open http://localhost:8080/OpenPBR-viewer in your browser.

<img src="https://github.com/jamportz/OpenPBR-viewer/blob/main/images/metal2.png" width="49%"> <img src="https://github.com/jamportz/OpenPBR-viewer/blob/main/images/absorption.png" width="49%">

<img src="https://github.com/jamportz/OpenPBR-viewer/blob/main/images/dispersion2.png" width="49%"> <img src="https://github.com/jamportz/OpenPBR-viewer/blob/main/images/bubbles.png" width="49%">

<img src="https://github.com/jamportz/OpenPBR-viewer/blob/main/images/honey.png" width="49%"> <img src="https://github.com/jamportz/OpenPBR-viewer/blob/main/images/subsurface.png" width="49%">

This project uses the [Standard Shader Ball](https://github.com/usd-wg/assets/tree/main/full_assets/StandardShaderBall) asset.

## UI controls:

 - left-click mouse to rotate, right-click mouse to pan camera
 - F key to reset camera to [Standard Shader Ball](https://github.com/usd-wg/assets/tree/main/full_assets/StandardShaderBall) default
 - AWSD keys to fly
 - H key to hide/show the UI
 - P key to save a screenshot of the current render
 - F11 key to enter/exit fullscreen mode