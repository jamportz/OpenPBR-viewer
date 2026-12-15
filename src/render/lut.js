// GPU generation of the GGX directional-albedo lookup table (layout in glsl/openpbr/lut.glsl), rendered once at
// startup into the layers of a 3D render target.

import { WebGL3DRenderTarget, ShaderMaterial, HalfFloatType, RGBAFormat, LinearFilter, ClampToEdgeWrapping, NoBlending } from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { shaders } from './shaders.js';

const N_MU = 32, N_R = 32, N_S = 32;

export function generateLUT(renderer)
{
    const depth = 1 + 2*N_S;
    const target = new WebGL3DRenderTarget(N_MU, N_R, depth, { type: HalfFloatType, format: RGBAFormat, depthBuffer: false });
    const tex = target.texture;
    tex.minFilter = LinearFilter; tex.magFilter = LinearFilter;
    tex.wrapS = tex.wrapT = tex.wrapR = ClampToEdgeWrapping;
    tex.generateMipmaps = false;

    const mat = new ShaderMaterial({
        vertexShader: shaders.lutGen.vertex,
        fragmentShader: shaders.lutGen.fragment,
        uniforms: { u_layer: { value: 0 } },
        blending: NoBlending, depthTest: false, depthWrite: false,
    });
    const quad = new FullScreenQuad(mat);
    const prevTarget = renderer.getRenderTarget();
    const prevAutoClear = renderer.autoClear;
    renderer.autoClear = false;
    for (let layer = 0; layer < depth; ++layer)
    {
        mat.uniforms.u_layer.value = layer;
        renderer.setRenderTarget(target, layer);
        quad.render(renderer);
    }
    renderer.setRenderTarget(prevTarget);
    renderer.autoClear = prevAutoClear;
    quad.dispose();
    mat.dispose();
    return target;
}
