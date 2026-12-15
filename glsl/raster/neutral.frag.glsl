
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Rasterized neutral surfaces: the Lambertian props (u_neutralColor) and the textured ground plane.
// (Preceded by the three.js chunks and raster_common.glsl.)
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

uniform vec3      u_neutralColor;
uniform bool      u_isGround;
uniform float     u_groundTexScale;
uniform sampler2D u_groundTexture;
uniform vec3      u_groundTint;

void main()
{
    vec3 V = normalize(cameraPosition - vWorldPosition);
    vec3 N = normalize(vWorldNormal);
    if (!gl_FrontFacing) N = -N;
    if (dot(N, V) < 0.0) N = normalize(N - 1.01*dot(N, V)*V);

    vec3 albedo = u_neutralColor;
    if (u_isGround)
    {
        vec2 uv = vec2(vWorldPosition.x, -vWorldPosition.z) * u_groundTexScale + 0.5;
        albedo = u_groundTint * (u_guide ? textureLod(u_groundTexture, uv, 0.0) : texture(u_groundTexture, uv)).rgb;
    }

    float cosL = max(dot(N, u_sunDir), 0.0);
    vec3 color = albedo * (prefiltered(N, 1.0) + u_sunIrradiance * cosL * RECIPROCAL_PI * (cosL > 0.0 ? sun_shadow() : 0.0));
    if (u_areaEnabled) color += albedo * u_areaRadiance * area_ff(N, vWorldPosition) * area_shadow();
    gl_FragColor = vec4(color, 1.0);
}
