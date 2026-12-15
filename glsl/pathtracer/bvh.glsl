
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// BVH and vertex attribute texture access (layout of three-mesh-bvh's MeshBVHUniformStruct and
// VertexAttributeTexture; helper functions adapted from three-mesh-bvh, MIT license, Copyright (c) 2018 Garrett Johnson)
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

struct BVH
{
    usampler2D index;       // one texel per triangle: vertex indices
    sampler2D  position;    // one texel per vertex
    sampler2D  bvhBounds;   // two texels per node: min, max
    usampler2D bvhContents; // one texel per node: (leaf: 0xffff0000 | count, offset), (inner: split axis, right child)
};

uvec4 uTexelFetch1D(usampler2D tex, uint index)
{
    uint width = uint(textureSize(tex, 0).x);
    return texelFetch(tex, ivec2(index % width, index / width), 0);
}

vec4 texelFetch1D(sampler2D tex, uint index)
{
    uint width = uint(textureSize(tex, 0).x);
    return texelFetch(tex, ivec2(index % width, index / width), 0);
}

vec4 textureSampleBarycoord(sampler2D tex, vec3 barycoord, uvec3 faceIndices)
{
    return barycoord.x * texelFetch1D(tex, faceIndices.x) +
           barycoord.y * texelFetch1D(tex, faceIndices.y) +
           barycoord.z * texelFetch1D(tex, faceIndices.z);
}

void ndcToCameraRay(vec2 coord, mat4 cameraWorld, mat4 invProjectionMatrix, out vec3 rayOrigin, out vec3 rayDirection)
{
    vec4 lookDirection = cameraWorld * vec4(0.0, 0.0, -1.0, 0.0);
    vec4 nearVector = invProjectionMatrix * vec4(0.0, 0.0, -1.0, 1.0);
    float near = abs(nearVector.z / nearVector.w);
    vec4 origin = cameraWorld * vec4(0.0, 0.0, 0.0, 1.0);
    vec4 direction = invProjectionMatrix * vec4(coord, 0.5, 1.0);
    direction /= direction.w;
    direction = cameraWorld * direction - origin;
    origin.xyz += direction.xyz * near / dot(direction, lookDirection);
    rayOrigin = origin.xyz;
    rayDirection = direction.xyz;
}
