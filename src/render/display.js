// Display transform pass: exposure, tone mapping and sRGB encoding of a linear HDR image, drawn to the canvas.

import { ShaderMaterial, OrthographicCamera, Vector4 } from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { shaders } from './shaders.js';

export const TONEMAPS = { 'None (clip)': 0, 'ACES (Hill)': 1, 'AgX': 2, 'Khronos PBR Neutral': 3, 'Reinhard': 4 };

export class Display
{
    constructor(renderer)
    {
        this.renderer = renderer;
        this.material = new ShaderMaterial({
            vertexShader: shaders.display.vertex,
            fragmentShader: shaders.display.fragment,
            uniforms: {
                u_hdr: { value: null },
                u_exposure: { value: 1 },
                u_tonemap: { value: 3 },
                u_contrast: { value: 1 },
                u_saturation: { value: 1 },
                u_dither: { value: true },
                u_frozen: { value: null },
                u_live: { value: new Vector4() },
                u_region: { value: new Vector4() },
            },
            depthTest: false, depthWrite: false,
        });
        this.quad = new FullScreenQuad(this.material);
    }

    async compile()
    {
        await this.renderer.compileAsync(this.quad._mesh, new OrthographicCamera(-1, 1, 1, -1, 0, 1));
    }

    // region: the render region (see Pathtracer.displayRegion), or null: { rect: the region (x0, y0, x1, y1, fractions
    // of the view from its bottom left; null: none), dimmed around it; live: the part of the image that was rendered
    // (null: all); texture: the image shown elsewhere }
    render(texture, settings, region = null)
    {
        const U = this.material.uniforms;
        U.u_hdr.value = texture;
        U.u_frozen.value = region ? region.texture : null;
        const set = (u, r) => { if (r) u.value.fromArray(r); else u.value.set(0, 0, 0, 0); };
        set(U.u_region, region?.rect);
        set(U.u_live, region?.live);
        U.u_exposure.value = Math.pow(2, settings.exposure);
        U.u_tonemap.value = settings.tonemap;
        U.u_contrast.value = settings.contrast;
        U.u_saturation.value = settings.saturation;
        this.renderer.setRenderTarget(null);
        this.quad.render(this.renderer);
    }
}
