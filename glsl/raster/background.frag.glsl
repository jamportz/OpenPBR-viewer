
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Rasterizer background: the (rotated) environment map seen from the camera, or a constant color.
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

uniform sampler2D u_envMap;          // equirectangular radiance
uniform float     u_envIntensity;
uniform float     u_envRotation;
uniform bool      u_envVisible;
uniform vec3      u_backgroundColor;
uniform mat4      u_cameraWorldMatrix;
uniform mat4      u_invProjectionMatrix;
uniform vec3      u_sunDir;
uniform vec3      u_sunRadiance;
uniform float     u_sunCosMax;

varying vec2 vUv;

void main()
{
    vec4 ndc = vec4(vUv*2.0 - 1.0, 1.0, 1.0);
    vec4 view = u_invProjectionMatrix * ndc;
    vec3 d = normalize((u_cameraWorldMatrix * vec4(view.xyz/view.w, 0.0)).xyz);
    vec3 L = u_backgroundColor;
    if (u_envVisible)
    {
        float c = cos(u_envRotation), s = sin(u_envRotation);
        vec3 dr = vec3(c*d.x - s*d.z, d.y, s*d.x + c*d.z);
        vec2 uv = vec2(atan(dr.z, dr.x)*(0.5*RECIPROCAL_PI) + 0.5, asin(clamp(dr.y, -1.0, 1.0))*RECIPROCAL_PI + 0.5);
        L = u_envIntensity * textureLod(u_envMap, uv, 0.0).rgb;
        if (u_sunCosMax < 1.0 && dot(d, u_sunDir) >= u_sunCosMax) L += u_sunRadiance;
    }
    gl_FragColor = vec4(L, 1.0);
}
