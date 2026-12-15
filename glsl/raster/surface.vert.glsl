// Vertex shader shared by the rasterized OpenPBR surface and the Lambertian props/ground.
#include <common>
#include <shadowmap_pars_vertex>

varying vec3 vWorldPosition;
varying vec3 vWorldNormal;
varying vec4 vWorldTangent;
varying vec2 vUv;

#ifdef HAS_TANGENT
attribute vec4 tangent;
#endif
#ifdef HAS_BASE_NORMAL
// (the OpenPBR object's: the normal of its undisplaced surface, the frame of its shading, see displace.js; its normal
// where it isn't displaced)
attribute vec3 baseNormal;
#endif

void main()
{
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
#ifdef HAS_BASE_NORMAL
    vWorldNormal = normalize(mat3(modelMatrix) * baseNormal);
#else
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
#endif
#ifdef HAS_TANGENT
    vWorldTangent = vec4(normalize(mat3(modelMatrix) * tangent.xyz), tangent.w);
#else
    vWorldTangent = vec4(0.0);
#endif
#ifdef HAS_UV
    vUv = uv;
#else
    vUv = vec2(0.0);
#endif
    vec3 transformedNormal = normalMatrix * normal;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
    #include <shadowmap_vertex>
}
