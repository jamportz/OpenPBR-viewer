//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Reconstruction of the displayed pathtraced image (see src/render/denoiser.js). Passes, selected by PASS:
//
// While the view is still (full-resolution samples accumulate):
//   1 TEMPORAL: at the first sample after a change, the previous resolved image is reprojected into the new view
//     (from the distance of the first visible surface, in the AOVs: see aov.glsl) and validated against the new
//     surface (plane distance and normal), giving the history: color, sample count (capped), luminance moments.
//   2 RESOLVE: the history and the accumulation of the current samples, weighted by their sample counts, with the
//     history faded out over the first samples (so the image converges to the unbiased accumulation). It's resolved as
//     illumination (the color divided by the albedo of the first surface), so the history is remodulated by the
//     current albedo (a change of a color or a texture shows at once), and it's clipped to the range of the current
//     samples (as in temporal antialiasing), so a change of the lighting shows at once where it exceeds the noise.
//   9 OUTLIERS: the fireflies of the resolved image (pixels brighter than all but one of their neighbors on the same
//     surface, beyond the noise of those neighbors' estimates: a few rare bright samples), lowered by no more than the
//     noise of their own estimate, whose excess ATROUS's preparation moves to those neighbors (in shares that sum to
//     it, so no energy is lost). As the samples accumulate, the standard error of a pixel's estimate shrinks, and the
//     clamp with it: a highlight that is really there stays.
//   3 ATROUS: an edge-avoiding a-trous wavelet filter (as in SVGF, Schied et al. 2017) of the illumination, stopped at
//     normal and depth edges, and at luminance differences beyond a few standard deviations of the estimate (and
//     where the light comes from beneath the surface, at albedo edges: see SIGMA_A). The standard deviation shrinks
//     as samples accumulate, so the filter fades away as the image converges.
//  11 NOISE: the noise of the resolved image, per block of pixels. ATROUS shows its filtering only where the noise is
//     below a limit: elsewhere the image is the resolved one, its grain as it is.
//
// While it changes (preview frames: paths at one pixel in k x k, see Pathtracer.interactiveFrame):
//   7 OUTLIERS: the paths' illumination, with the outliers (fireflies: brighter than twice all but one of their
//     neighbors on the same surface) clamped, and the excess of each shared among those neighbors, so that no energy
//     is lost. (An outlier would otherwise stay in the history for many frames, spread into a blob by the filter.)
//     With the guide (u_guided), less the guide: the passes below then reconstruct the paths' difference from it (see
//     GUIDE).
//   5 PREVIEW: the paths' illumination is accumulated at their resolution, over the previous preview frames (or the
//     last full-resolution image) reprojected into the new view, as in TEMPORAL and RESOLVE but with a longer history
//     (the reuse of the past frames is what makes a preview clean); it's then filtered by ATROUS, at that resolution.
//     While the camera is still (an edit), it's instead the mean of the last RING_SIZE frames (the ring), each with
//     its own fixed seeds (so the noise holds still while the image changes), with the accumulation from before the
//     ring began faded out as the ring fills.
//   6 RING: a preview frame's illumination, into its layer of the ring.
//   8 FIT: with the guide, how much of the guide's detail the paths confirm (see GUIDE); before ATROUS.
//   4 UPSAMPLE: the full-resolution image: the filtered illumination interpolated at each pixel from the nearby
//     preview pixels on the same surface (a joint bilateral upsampling), times the albedo of the pixel's own first
//     surface, plus its emission (from the full-resolution AOVs), and the guide. So textures, silhouettes and the
//     background stay sharp, and only the lighting is at the lower resolution.
//
// With a render region (see Pathtracer.setRegion), only its pixels (and a margin, for the filters) are rendered, and
//   10 COMPOSITE keeps the image around it: the displayed image inside the region, a frozen one outside.
//
// GUIDE: the rasterizer's image of the light that the visible surfaces reflect, and of its approximation of their
// subsurface scattering (see Rasterizer.renderGuide), at full resolution, as a control variate: the preview
// reconstructs, at its resolution, only the difference of the paths from the guide, and adds it to the guide. Where the
// rasterizer is accurate (the reflections of the environment, the light box and the sun, their highlights, the shading
// of normal maps and of a translucent object's forms), the difference is smooth, and the preview keeps the guide's
// full-resolution detail; what it misses (interreflections, refraction, the light that diffuses beneath the surface
// into shadows and through thin parts) comes from the paths, as without it. (Without its subsurface term, the previews
// of a skin on a high-resolution scan were flat: at k = 12, the shading of the forms was lost.) But where the guide
// shows detail that isn't there (the environment reflected where the object
// hides it from itself, in the inside of a cup or under a rim), a smooth difference would leave that detail in the
// image, darkened, down to black stains where the guide's detail exceeds the paths' mean. So only the part a of the
// guide's detail that the paths follow is kept: a is the slope of the local linear model paths ~ a guide + b of a
// guided filter (He et al. 2010), fitted over the 5x5 neighborhood (FIT): 1 where the guide is right, 0 where the
// paths don't follow it. The guide's detail is its difference from its own reconstruction, the guide at the preview's
// pixels filtered and upsampled with the same weights as the paths, so that where it has no detail, any a gives the
// same image (the noise of a doesn't show). Last, the difference is added where it's positive (light that the guide
// misses: interreflections), but where it's negative (light that the guide has and the paths don't: the shadowing of
// the environment's light, of its reflections), the guide is scaled down by the paths' ratio to it instead: adding a
// negative mean to the guide's darker pixels would make them black. (With a = 1 and a positive difference, the image
// is the guide plus the difference; with a = 0, the paths' own reconstruction.) Display only: the accumulation of
// full-resolution samples doesn't use it.
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

uniform vec2 u_size;               // image size in pixels (the full resolution, except for ATROUS on a preview)
uniform mat4 u_cameraWorld;        // camera of the current image
uniform mat4 u_invProjection;

// world-space direction of the camera ray through the pixel position p (in pixels)
vec3 pixel_dir(vec2 p, mat4 camWorld, mat4 invProj)
{
    vec4 d = invProj * vec4(2.0*p/u_size - 1.0, 0.5, 1.0);
    return normalize(mat3(camWorld) * (d.xyz/d.w));
}

// world-space position of the surface at the given distance along the ray through the center of pixel q
vec3 pixel_position(ivec2 q, float dist, mat4 camWorld, mat4 invProj)
{
    return camWorld[3].xyz + dist*pixel_dir(vec2(q) + 0.5, camWorld, invProj);
}

// size of a pixel at unit distance
float pixel_footprint(mat4 invProj) { return 2.0*invProj[1][1]/u_size.y; }

vec3 safe_normalize(vec3 v) { float l = dot(v, v); return l > 1.0e-12 ? v*inversesqrt(l) : vec3(0.0); }

float lum(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

// The brightness that the outlier tests (OUTLIERS) and the edge-stopping of the filter (ATROUS) compare: the mean of
// the channels, not the luminance. The paths of subsurface random walks and of spectral rendering carry strongly
// colored weights, each mostly in the color of its hero channel or wavelength (see walk_q in kernel.glsl): by
// luminance, a green path is 3.4 times as bright as a red one of the same strength, and 10 times a blue one. So the
// green paths were taken for fireflies, and the filter kept the paths of each color apart (as it keeps an edge), as
// blotches of their colors: green, red and blue mottling, worst in the previews (a few paths per block of pixels),
// which then lingered in the history of the first samples. By brightness, the paths of the three colors are alike.
float brightness(vec3 c) { return (c.r + c.g + c.b)*(1.0/3.0); }

// The albedo edge-stopping of the pixels whose light comes mostly from beneath their surface (aov_bulk: subsurface
// scattering, a scattering medium). Elsewhere the illumination (the radiance divided by the albedo) is smooth across
// the albedo's edges, and the filter smooths it across them: that's what the demodulation is for. But light that
// diffuses beneath the surface comes out at a pixel in part from its neighbors, through their albedo, and the
// illumination isn't smooth across those edges: at a thin white seam in an orange medium (the fat between the muscle
// of a salmon), it's the orange's light divided by white, and next to the seam, the orange's light and the seam's
// divided by the orange (raised in green and blue, where the orange is low). Filtered together, the seams came out
// lime. So at those pixels, ATROUS (luminance and chroma) and UPSAMPLE weigh a neighbor by the similarity of its
// albedo, exp(-(d/SIGMA_A)^2), d the largest absolute log-ratio of the channels: a ratio of 1.3 weighs 0.75, of 2,
// 0.15, and so do TEMPORAL and PREVIEW the pixels of the history they reproject (whose albedo the history keeps, packed
// as in the AOVs, in the w of its normals); and the outliers (OUTLIERS, both) share their excess only with neighbors
// of a similar albedo (same_albedo: the excess of a path through the orange, divided by the orange's low green and
// blue, made the seams lime too). (Each side is then filtered on its own: as it converges, the image is the same.)
const float SIGMA_A = 0.5;
float albedo_weight(vec3 log_albedo, vec4 aov_q)
{
    vec3 d = abs(log(max(aov_albedo(aov_q), vec3(0.01))) - log_albedo);
    float m = max(d.r, max(d.g, d.b))/SIGMA_A;
    return exp(-m*m);
}
// whether pixels of AOVs a and b are alike in albedo, as far as the filters go: unless either is lit from beneath its
// surface, always; else if their albedos are within a ratio of about 1.5 (symmetric: see OUTLIERS)
bool same_albedo(vec4 a, vec4 b)
{
    return !(aov_bulk(a) || aov_bulk(b)) || albedo_weight(log(max(aov_albedo(a), vec3(0.01))), b) >= 0.5;
}
// At those pixels the normal edge-stopping is looser too: the exponents of the cosine of the angle between the
// normals in ATROUS (BULK_N_ATROUS, rather than u_sigmaN, 64) and UPSAMPLE (rather than 8), and the cosine over which
// PREVIEW's neighborhoods take a pixel (same_surface: within 60 degrees rather than 37). The light that comes out from
// beneath the surface went in over a mean free path or more around, so it follows the surface's orientation less
// closely than reflected light, while a high-resolution scan's normals change from pixel to pixel: with the weights of
// reflected light, the previews' few paths were filtered in small groups, whose noise flickered as the view moved.
// With these, the previews of a skin on the Head of David (1.1M triangles, k = 12) changed 33% less from one frame to
// the next, and on the shader ball (k = 6) 21% (with the guide's subsurface term, see GUIDE). They blur the shading of
// forms smaller than a preview pixel (without that term, the David's previews were 7% further from the converged
// image), which that term keeps: with both, the previews are 16% closer to it than with neither (the ball's, 15%).
// (Frosted glass counts as lit from beneath its surface: its previews changed 8% less, and were 1% further from it.)
const float BULK_N_ATROUS = 8.0, BULK_N_UPSAMPLE = 2.0, BULK_N_PREVIEW = 0.5;

// (center_pixel, the full-resolution pixel of a preview's pixel: see aov.glsl)

// the color of unit luminance with the chromaticity of c (white for black)
vec3 chroma(vec3 c) { float l = lum(c); return l > 1.0e-6 ? c/l : vec3(1.0); }

// the clipping of a history value h to the range mu +- clip*sd of the current samples: the clipped value, and the
// factor of its sample count (a history clipped by d standard deviations is stale there: it counts as fewer samples)
float clip_history(inout vec3 h, vec3 mu, vec3 sd, float clip)
{
    vec3 hc = clamp(h, mu - clip*sd, mu + clip*sd);
    vec3 dc = abs(h - hc)/max(sd, 1.0e-3*max(mu, vec3(1.0e-3)));
    float d = max(dc.r, max(dc.g, dc.b));
    h = hc;
    return 1.0/(1.0 + d*d);
}

// The weight of a neighbor at offset (dx, dy) in the sharing of an outlier's excess (see OUTLIERS): a Gaussian over the
// neighborhood of radius SHARE_R, so the excess makes a round bump. (Equal shares made squares, which the filter kept,
// and which a preview's upsampling made k times larger.) At full resolution, 5x5 and 1.5 pixels; in a preview, whose
// paths are fewer and heavier-tailed (one per pixel per frame), and whose pixels are larger, a wider and lower bump,
// 7x7 and 2.5 pixels (narrower bumps showed as glitter in smoke).
#if PASS == 3 || PASS == 9
const int SHARE_R = 2;
float share_weight(int dx, int dy) { return exp(-float(dx*dx + dy*dy)/4.5); }
#else
const int SHARE_R = 3;
float share_weight(int dx, int dy) { return exp(-float(dx*dx + dy*dy)/12.5); }
#endif

#if PASS == 1
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Temporal reprojection of the previous resolved image
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

uniform sampler2D u_prevColor;     // rgb, a: sample count
uniform sampler2D u_prevMoments;   // x, y: luminance moments, z: distance
uniform sampler2D u_prevNormal;
uniform sampler2D u_curAov;        // the AOVs of the current samples
uniform mat4  u_prevCameraWorld;
uniform mat4  u_prevInvProjection;
uniform mat4  u_prevViewProjection;
uniform bool  u_historyValid;
uniform float u_maxHistory;        // cap on the history's sample count (the reuse of past samples while moving)

layout(location = 1) out highp vec4 o_moments;

void main()
{
    ivec2 p = ivec2(gl_FragCoord.xy);
    gl_FragColor = vec4(0.0);
    o_moments = vec4(0.0);
    vec4 aov = texelFetch(u_curAov, p, 0);
    float dist = aov_distance(aov);
    if (!u_historyValid || dist <= 0.0) return;
    vec3 X = pixel_position(p, dist, u_cameraWorld, u_invProjection);
    vec3 n = aov_normal(aov);
    bool bulk = aov_bulk(aov); // (lit from beneath its surface: see SIGMA_A)
    vec3 log_alb = log(max(aov_albedo(aov), vec3(0.01)));
    vec4 clip = u_prevViewProjection * vec4(X, 1.0);
    if (clip.w <= 0.0) return;
    vec2 pp = (clip.xy/clip.w*0.5 + 0.5)*u_size - 0.5; // (in texel-center coordinates)
    if (any(lessThan(pp, vec2(-1.0))) || any(greaterThan(pp, u_size))) return;
    ivec2 i0 = ivec2(floor(pp));
    vec2 f = pp - floor(pp);
    float tol = 4.0*pixel_footprint(u_invProjection)*dist + 2.0e-3*dist;
    vec4 c = vec4(0.0);
    vec2 m = vec2(0.0);
    float wsum = 0.0;
    for (int k = 0; k < 4; ++k)
    {
        ivec2 o = ivec2(k & 1, k >> 1);
        ivec2 q = i0 + o;
        if (any(lessThan(q, ivec2(0))) || any(greaterThanEqual(q, ivec2(u_size)))) continue;
        vec4 pm = texelFetch(u_prevMoments, q, 0);
        if (pm.z <= 0.0) continue;
        // the same surface: the previous point lies on the current point's tangent plane, with a similar normal
        vec3 Xq = pixel_position(q, pm.z, u_prevCameraWorld, u_prevInvProjection);
        vec4 nq4 = texelFetch(u_prevNormal, q, 0);
        vec3 nq = safe_normalize(nq4.xyz);
        if (abs(dot(n, Xq - X)) > tol || dot(n, nq) < 0.9) continue;
        float w = (o.x == 1 ? f.x : 1.0 - f.x) * (o.y == 1 ? f.y : 1.0 - f.y);
        if (bulk) w *= albedo_weight(log_alb, vec4(nq4.w, 0.0, 0.0, 0.0));
        c += w*texelFetch(u_prevColor, q, 0);
        m += w*pm.xy;
        wsum += w;
    }
    if (wsum < 1.0e-3) return;
    c /= wsum;
    gl_FragColor = vec4(c.rgb, min(c.a, u_maxHistory));
    o_moments = vec4(m/wsum, 0.0, 0.0);
}

#elif PASS == 2
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Resolve: the history and the current accumulation, weighted by their sample counts
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

uniform sampler2D u_accColor;      // the accumulation: radiance (rgb), squared luminance (a)
uniform sampler2D u_accAov;        // ... its AOVs
uniform sampler2D u_histColor;     // rgb, a: sample count
uniform sampler2D u_histMoments;
uniform float u_samples;           // samples in the accumulation
uniform float u_fadeSamples;       // the history's weight is faded out over this many samples
uniform float u_clip;              // the history is clipped to the current estimate +- u_clip standard deviations
uniform bool  u_histDemodulated;   // whether the history is illumination, else color (a preview's image)

layout(location = 1) out highp vec4 o_moments;
layout(location = 2) out highp vec4 o_normal;

// the accumulation at q, as illumination (less the emission of the AOVs, over their albedo)
vec3 acc_illum(ivec2 q)
{
    vec4 aov = texelFetch(u_accAov, q, 0);
    return (texelFetch(u_accColor, q, 0).rgb - aov_surface_emission(aov))/max(aov_albedo(aov), vec3(0.01));
}

void main()
{
    ivec2 p = ivec2(gl_FragCoord.xy);
    vec4 a = texelFetch(u_accColor, p, 0);
    vec4 aov = texelFetch(u_accAov, p, 0);
    vec3 alb = max(aov_albedo(aov), vec3(0.01));
    vec3 E = aov_surface_emission(aov);
    vec3 av = (a.rgb - E)/alb;
    vec4 h = texelFetch(u_histColor, p, 0);
    vec2 hm = texelFetch(u_histMoments, p, 0).xy;
    // (a change of the domain: the history is converted with the current AOVs)
    if (!u_histDemodulated) h.rgb = (h.rgb - E)/alb;
    float n = u_samples;
    float wh = h.a * max(0.0, 1.0 - n/u_fadeSamples);
    if (wh > 0.0 && u_clip > 0.0)
    {
        // the range of the current samples: the mean and the spread of the 3x3 neighborhood (of 1-sample pixels at
        // first: the spread is that of a sample)
        vec3 s1 = vec3(0.0), s2 = vec3(0.0);
        for (int dy = -1; dy <= 1; ++dy)
            for (int dx = -1; dx <= 1; ++dx)
            {
                ivec2 q = clamp(p + ivec2(dx, dy), ivec2(0), ivec2(u_size) - 1);
                vec3 v = acc_illum(q);
                s1 += v; s2 += v*v;
            }
        vec3 mu = s1/9.0;
        vec3 sd = sqrt(max(s2/9.0 - mu*mu, 0.0));
        // (where the noise is heavy-tailed, as through glass, a window seldom holds the rare bright samples, and its
        // spread is too small: the history would be clipped too dark. The history's moments, of many samples, know
        // the spread of a sample: the range is at least that, for the mean of n.)
        float sh = sqrt(max(hm.y - hm.x*hm.x, 0.0))/max(lum(alb), 0.01);
        wh *= clip_history(h.rgb, mu, max(sd, sh*chroma(h.rgb)/sqrt(n)), u_clip);
    }
    float N = wh + n;
    gl_FragColor = vec4((wh*h.rgb + n*av)/N, N);
    o_moments = vec4((wh*hm + n*vec2(lum(a.rgb), a.a))/N, aov_distance(aov), 0.0);
    o_normal = vec4(aov_normal(aov), aov_background(aov) ? 0.0 : aov.r); // (w: the albedo, packed, see SIGMA_A)
}

#elif PASS == 3 || PASS == 9 || PASS == 11

uniform sampler2D u_input;         // preparation (and OUTLIERS, NOISE): the resolved image (a: sample count), else:
                                   // illumination (a: variance)
uniform sampler2D u_moments;       // x, y: luminance moments (of the color), z: distance
uniform sampler2D u_normal;
uniform sampler2D u_aov;           // the AOVs (for the albedo)

// Whether pixel r is a neighbor on the same surface of a pixel of normal n, distance z and AOVs aov_p: in the image,
// not the background, of a similar normal and distance (and albedo, see same_albedo). (Symmetric, so the pixels among
// which an outlier shares its excess are those that gather it: see OUTLIERS.)
bool same_surface(ivec2 r, vec3 n, float z, vec4 aov_p)
{
    if (any(lessThan(r, ivec2(0))) || any(greaterThanEqual(r, ivec2(u_size)))) return false;
    float zr = texelFetch(u_moments, r, 0).z;
    return zr > 0.0 && abs(zr - z) <= 0.05*(zr + z) && dot(safe_normalize(texelFetch(u_normal, r, 0).xyz), n) >= 0.8 &&
           same_albedo(aov_p, texelFetch(u_aov, r, 0));
}

const int NOISE_BLOCK = 16;        // pixels across a block of NOISE

#if PASS == 11
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// The noise of the resolved image, per block of NOISE_BLOCK x NOISE_BLOCK pixels: the sum of the standard errors of
// its pixels' luminance (r), and the sum of their luminance (g). Their ratio, over the blocks around a pixel, is the
// noise there (see noise_at), and the last iteration of ATROUS filters only where it's below a limit: the denoising is
// delayed, region by region, until the samples give it something to work with.
// Above it, the filter does harm. Where a pixel's light comes from a few rare bright samples (through glass, in a
// caustic), it can't tell their clusters from detail, nor detail from them: it draws blotches that aren't there, and
// smears the edges that the eye already makes out in the grain. (The light box seen on the inner sphere through a
// shell of water is plain in the samples at 64 spp, and was a smudge in their filtered image.) Grain looks like what
// it is; blotches look like a wrong image.
// (Standard errors, not variances: a single firefly, whose standard error is about its own share of the light, then
// counts by that share. In a mean of variances it outweighs all the pixels around it, and cut a round hole in the
// filtering of a clean surface. And where most pixels haven't drawn any of the rare samples, the ratio tends to 1.)
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

void main()
{
    ivec2 b = ivec2(gl_FragCoord.xy)*NOISE_BLOCK;
    float se = 0.0, l = 0.0;
    for (int j = 0; j < NOISE_BLOCK; ++j)
        for (int i = 0; i < NOISE_BLOCK; ++i)
        {
            ivec2 q = b + ivec2(i, j);
            if (any(greaterThanEqual(q, ivec2(u_size)))) continue;
            vec4 m = texelFetch(u_moments, q, 0);
            if (m.z <= 0.0) continue; // (the background)
            vec4 c = texelFetch(u_input, q, 0);
            l += m.x;
            if (c.a >= 2.0) se += sqrt(max(m.y - m.x*m.x, 0.0)/(c.a - 1.0));
            else
            {
                // (a single sample says nothing of its spread: the differences of the illumination to the next pixels)
                vec4 cx = texelFetch(u_input, min(q + ivec2(1, 0), ivec2(u_size) - 1), 0);
                vec4 cy = texelFetch(u_input, min(q + ivec2(0, 1), ivec2(u_size) - 1), 0);
                float d = 0.5*(abs(lum(cx.rgb - c.rgb)) + abs(lum(cy.rgb - c.rgb)));
                se += 0.7071*d*lum(aov_albedo(texelFetch(u_aov, q, 0)));
            }
        }
    gl_FragColor = vec4(se, l, 0.0, 1.0);
}

#elif PASS == 9
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Outliers of the resolved image (fireflies). Each pixel's excess, the illumination to be moved from it to its
// neighbors on the same surface (5x5), in shares in proportion to share_weight (a: the sum of their weights; 0: none),
// which ATROUS's preparation does.
// Heavy-tailed noise (subsurface random walks, media, caustics through glass) puts most of a pixel's mean, at first,
// in a few rare bright samples. The filter can't spread such a pixel: its weights stop at luminance differences of a
// few standard deviations of the estimate, as at an edge, so the pixel keeps much of its excess (a dot), and its
// neighbors don't get their share of it (the filtered image is too dark until it converges).
// A pixel is an outlier where it's brighter than all but one of its neighbors (fireflies come in pairs too) by more
// than OUTLIER_SD standard deviations of their estimates (from the spread of their own samples, pooled; not of the
// pixel's, so that an outlier can't raise its own bar). (The second brightest, not the mean of the neighbors: a glint
// that is really there, as of the flakes of a metallic paint, has bright neighbors of its own, and the mean would
// flatten it.) It's lowered to that bar by at most twice the standard error of its own estimate: a firefly's excess is
// about one standard error (a sample x of n raises the mean by x/n, and the standard error is about x/n too), so it's
// moved; a highlight that is really there has a standard error that shrinks as samples accumulate, so the clamp fades
// away as the image converges.
// (A smoke behind a refracting boundary, at 32 samples: 0.06% of its pixels stand out as dots after the filter
// (brighter than their 8 neighbors by 20%), and the filtered image reads 3% darker than converged; with a bar of twice
// the brightest neighbor, 0.8% and 6%.)
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

const float OUTLIER_SD = 0.5;

void main()
{
    ivec2 p = ivec2(gl_FragCoord.xy);
    gl_FragColor = vec4(0.0);
    vec4 m = texelFetch(u_moments, p, 0);
    if (m.z <= 0.0) return;
    vec4 c = texelFetch(u_input, p, 0);
    vec3 n = safe_normalize(texelFetch(u_normal, p, 0).xyz);
    vec4 aov_p = texelFetch(u_aov, p, 0);
    float ns = 0.0, ws = 0.0, l1 = 0.0, l2 = 0.0, v = 0.0;
    for (int dy = -2; dy <= 2; ++dy)
        for (int dx = -2; dx <= 2; ++dx)
        {
            ivec2 r = p + ivec2(dx, dy);
            if ((dx == 0 && dy == 0) || !same_surface(r, n, m.z, aov_p)) continue;
            float lr = brightness(texelFetch(u_input, r, 0).rgb);
            l2 = max(l2, min(l1, lr)); l1 = max(l1, lr);
            // (the variance of a sample of the neighbor's illumination: the moments are of the color's luminance)
            vec2 mr = texelFetch(u_moments, r, 0).xy;
            float ar = max(lum(aov_albedo(texelFetch(u_aov, r, 0))), 0.01);
            v += max(mr.y - mr.x*mr.x, 0.0)/(ar*ar);
            ns += 1.0;
            ws += share_weight(dx, dy);
        }
    if (ns < 3.0) return;
    float N = max(c.a, 1.0);
    float l = brightness(c.rgb), lim = l2 + OUTLIER_SD*sqrt(v/(ns*N));
    if (l <= lim) return;
    float la = max(lum(aov_albedo(texelFetch(u_aov, p, 0))), 0.01);
    float se = sqrt(max(m.y - m.x*m.x, 0.0)/N)/la;
    gl_FragColor = vec4(c.rgb*(min(l - lim, 2.0*se)/l), ws);
}

#else
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Edge-avoiding a-trous wavelet filter, one iteration (5x5 B3-spline kernel, with holes of u_step pixels)
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

uniform int   u_step;
uniform int   u_iteration;         // 0: preparation (demodulate, estimate the variance), 1..u_last: filter (the last remodulates)
uniform int   u_last;
uniform float u_lastWeight;        // ... whose filtering is blended with its input by this weight (see stillIterations)
uniform float u_sigmaL;            // luminance edge-stopping, in standard deviations
uniform float u_sigmaN;            // normal edge-stopping exponent
uniform float u_sigmaZ;            // depth edge-stopping, relative to the local depth gradient
uniform bool  u_demodulate;        // the input is illumination, to be remodulated by the albedo (else color, or a
                                   // preview's illumination: no albedo)
uniform float u_chroma;            // chroma filtering: the chroma weights ignore the luminance edges where the relative
                                   // noise of the luminance exceeds 1/u_chroma (see below)
uniform float u_chromaN;           // chroma filtering: their normal edge-stopping exponent there (looser than u_sigmaN)
uniform vec2  u_aovSize;           // the AOVs' size, the full resolution (a preview's pixels are at the centers of
                                   // full-resolution pixels, whose AOVs they use: see center_pixel)
uniform bool  u_outliers;          // preparation: move the outliers' excess to their neighbors (see OUTLIERS)
uniform sampler2D u_excess;        // ... each pixel's excess (a: the sum of the weights of the neighbors it's shared
                                   // among; 0: none)
uniform float u_noiseLimit;        // the last iteration: the noise below which the image is filtered (see NOISE; 0: it's
                                   // filtered everywhere)
uniform sampler2D u_noise;         // ... the noise, per block
uniform sampler2D u_unfiltered;    // ... the resolved image
#ifdef SECOND
uniform sampler2D u_second;        // with the guide (the input is then the paths' difference from it, which may be
                                   // negative; u_moments.w: the guide's luminance), the guide's illumination and the
                                   // fit a (see GUIDE), filtered with the same weights
layout(location = 1) out highp vec4 o_second;
#endif

// the color with the luminance of x and the chromaticity of c (their negative parts dropped; x's color if c is black)
vec3 rechroma(vec3 x, vec3 c)
{
    c = max(c, vec3(0.0));
    float lc = lum(c), lx = max(lum(x), 0.0);
    return lc > 1.0e-6 ? c*(lx/lc) : max(x, vec3(0.0));
}

// the screen-space gradient of the distance at p (one-sided differences, the smaller, so as not to straddle edges)
float distance_at(ivec2 q, float z)
{
    if (any(lessThan(q, ivec2(0))) || any(greaterThanEqual(q, ivec2(u_size)))) return z;
    float d = texelFetch(u_moments, q, 0).z;
    return d > 0.0 ? d : z;
}
vec2 distance_gradient(ivec2 p, float z)
{
    float ax = distance_at(p + ivec2(1, 0), z) - z, bx = z - distance_at(p - ivec2(1, 0), z);
    float ay = distance_at(p + ivec2(0, 1), z) - z, by = z - distance_at(p - ivec2(0, 1), z);
    return vec2(abs(ax) < abs(bx) ? ax : bx, abs(ay) < abs(by) ? ay : by);
}

vec3 demod_albedo(ivec2 q) { return u_demodulate ? max(aov_albedo(texelFetch(u_aov, q, 0)), vec3(0.01)) : vec3(1.0); }
// the AOVs of pixel q of the image (at full resolution, or a preview's)
vec4 filter_aov(ivec2 q) { return texelFetch(u_aov, center_pixel(q, u_size, u_aovSize), 0); }
vec3 demod_emission(ivec2 q) { return u_demodulate ? aov_surface_emission(texelFetch(u_aov, q, 0)) : vec3(0.0); }

// variance of the estimate of the illumination's luminance at q (first iteration). It's pooled over the 7x7
// neighborhood on the same surface: the variance of a sample is about the same there, and a pixel's own estimate of
// it, from its few samples, is poor where the noise is heavy-tailed (subsurface scattering, media, caustics through
// glass): most pixels haven't drawn the rare bright paths yet and underestimate it, a few have and overestimate it.
// With a pixel's own variance, the luminance edge-stopping was too strict in most pixels, and kept their noise apart
// as if it were detail: the filtered image was mottled, with blotches that lasted for hundreds of samples. The pooled
// variance still falls as 1/N, so the filter still fades away as the image converges.
float initial_variance(ivec2 q, vec4 c)
{
    float N = max(c.a, 1.0);
    vec3 n = safe_normalize(texelFetch(u_normal, q, 0).xyz);
    // (the mean of the neighbors' variances of a sample, of the illumination; with few samples, a pixel's moments
    // are those of one or two samples, so their spread over the neighborhood is pooled instead)
    vec2 s = vec2(0.0);
    float sv = 0.0, ws = 0.0;
    for (int dy = -3; dy <= 3; ++dy)
        for (int dx = -3; dx <= 3; ++dx)
        {
            ivec2 r = q + ivec2(dx, dy);
            if (any(lessThan(r, ivec2(0))) || any(greaterThanEqual(r, ivec2(u_size)))) continue;
            vec4 mr = texelFetch(u_moments, r, 0);
            if (mr.z <= 0.0) continue;
            vec3 nr = safe_normalize(texelFetch(u_normal, r, 0).xyz);
            float w = pow(max(dot(n, nr), 0.0), 16.0);
            float lr = max(lum(demod_albedo(r)), 0.01);
            vec2 m = mr.xy/vec2(lr, lr*lr);
            s += w*m;
            sv += w*max(m.y - m.x*m.x, 0.0);
            ws += w;
        }
    if (ws <= 0.0) return 0.0;
    s /= ws;
    float var = (N >= 4.0) ? sv/ws : max(s.y - s.x*s.x, 0.0);
    return var/N;
}

// the noise of the resolved image around pixel p (see NOISE): the standard error of its pixels' luminance relative to
// their luminance, over the 4x4 nearest blocks with cubic B-spline weights (so it varies smoothly from pixel to pixel)
float noise_at(ivec2 p)
{
    vec2 x = (vec2(p) + 0.5)/float(NOISE_BLOCK) - 0.5, f = fract(x);
    ivec2 b = ivec2(floor(x)) - 1, size = textureSize(u_noise, 0);
    vec2 g = 1.0 - f, w[4];
    w[0] = g*g*g/6.0;
    w[1] = (4.0 + f*f*(3.0*f - 6.0))/6.0;
    w[2] = (4.0 + g*g*(3.0*g - 6.0))/6.0;
    w[3] = f*f*f/6.0;
    vec2 s = vec2(0.0);
    for (int j = 0; j < 4; ++j)
        for (int i = 0; i < 4; ++i)
            s += w[i].x*w[j].y*texelFetch(u_noise, clamp(b + ivec2(i, j), ivec2(0), size - 1), 0).xy;
    return s.x/max(s.y, 1.0e-6);
}

// The illumination c at p (of distance z), less its own excess, plus its share of the excess of each outlier among its
// neighbors (see OUTLIERS)
vec3 redistribute(ivec2 p, vec3 c, float z)
{
    vec3 n = safe_normalize(texelFetch(u_normal, p, 0).xyz);
    vec4 aov_p = texelFetch(u_aov, p, 0);
    c -= texelFetch(u_excess, p, 0).rgb;
    for (int dy = -2; dy <= 2; ++dy)
        for (int dx = -2; dx <= 2; ++dx)
        {
            ivec2 r = p + ivec2(dx, dy);
            if (dx == 0 && dy == 0) continue;
            vec4 e = texelFetch(u_excess, clamp(r, ivec2(0), ivec2(u_size) - 1), 0);
            if (e.a > 0.0 && same_surface(r, n, z, aov_p)) c += e.rgb*(share_weight(dx, dy)/e.a);
        }
    return c;
}

void main()
{
    ivec2 p = ivec2(gl_FragCoord.xy);
    vec4 mp = texelFetch(u_moments, p, 0);
    vec4 cp = texelFetch(u_input, p, 0);
#ifdef SECOND
    vec4 sp = texelFetch(u_second, p, 0);
    o_second = sp;
#endif
    if (u_iteration == 0)
    {
        // preparation: the outliers' excess moved to their neighbors, and the variance of the estimate of the
        // illumination (the resolved image: see RESOLVE; the background: not filtered)
        if (u_outliers && mp.z > 0.0) cp.rgb = redistribute(p, cp.rgb, mp.z);
        gl_FragColor = vec4(cp.rgb, mp.z <= 0.0 ? 0.0 : initial_variance(p, cp));
        return;
    }
    bool last = u_iteration == u_last;
    vec3 albp = demod_albedo(p);
    if (mp.z <= 0.0)
    {
        gl_FragColor = last ? vec4(cp.rgb*albp, 1.0) : cp;
        return;
    }
    // how much of the filtering to show: none where the noise is over the limit, fading in below it (see NOISE)
    float shown = 1.0;
    vec3 unfiltered = vec3(0.0);
    if (last && u_noiseLimit > 0.0)
    {
        shown = 1.0 - smoothstep(0.67*u_noiseLimit, 1.33*u_noiseLimit, noise_at(p));
        unfiltered = texelFetch(u_unfiltered, p, 0).rgb;
        if (shown <= 0.0)
        {
            gl_FragColor = vec4(unfiltered*albp + demod_emission(p), 1.0);
            return;
        }
    }
    // (a pixel lit from beneath its surface: the albedo edge-stopping, and a looser normal one, see SIGMA_A)
    vec4 ap = filter_aov(p);
    bool bulk = aov_bulk(ap);
    vec3 lap = log(max(aov_albedo(ap), vec3(0.01)));
    float sigmaN = bulk ? BULK_N_ATROUS : u_sigmaN;

    // the variance for the luminance edge-stopping, and the mean luminance and brightness: 3x3 Gaussian prefilter
    float vpf = 0.0, lpf = 0.0, bpf = 0.0, wv = 0.0;
    for (int dy = -1; dy <= 1; ++dy)
        for (int dx = -1; dx <= 1; ++dx)
        {
            ivec2 r = clamp(p + ivec2(dx, dy), ivec2(0), ivec2(u_size) - 1);
            float w = (dx == 0 ? 0.5 : 0.25)*(dy == 0 ? 0.5 : 0.25);
            vec4 c = texelFetch(u_input, r, 0);
            vpf += w*c.a;
            lpf += w*lum(c.rgb);
            bpf += w*brightness(c.rgb);
            wv += w;
        }
    vpf /= wv; lpf /= wv; bpf /= wv;

    vec3 np = safe_normalize(texelFetch(u_normal, p, 0).xyz);
    vec2 gz = distance_gradient(p, mp.z);
    // The luminance edge-stopping compares the brightness (see brightness), in units of the standard deviation of the
    // luminance converted to brightness by the ratio of their means (of the paths: with the guide, the difference plus
    // the guide), which is 1 for gray illumination, and keeps the scale for colored light.
    float bg = 0.0;
#ifdef SECOND
    bg = brightness(sp.rgb);
#endif
    float lp = brightness(cp.rgb);
    float sl = u_sigmaL*sqrt(vpf)*clamp((bpf + bg)/max(lpf + mp.w, 1.0e-6), 0.25, 4.0) + 1.0e-10;
    const float h[3] = float[3](0.375, 0.25, 0.0625);

    // The luminance is filtered with the luminance edge-stopping above. The chromaticity (the illumination has little
    // chroma detail: the albedo is divided out) is filtered with weights that drop the luminance edge-stopping, and
    // loosen the normal one, in proportion to the relative noise a: the paths of subsurface random walks and of
    // spectral rendering carry strongly colored weights (a red path, a blue path), which differ in luminance as much
    // as in color, so the luminance edge-stopping would keep them apart, as colored blotches (and the normal one, as
    // rainbow speckles along curved rims). As the image converges, a -> 0 and the chroma weights become the luminance
    // ones, which vanish with the standard deviation.
    float a = clamp(u_chroma*sqrt(vpf)/max(lpf + mp.w, 1.0e-6), 0.0, 1.0); // (relative to the paths' luminance)
    vec3 sumI = vec3(0.0), sumC = vec3(0.0);
    float sumV = 0.0, sumW = 0.0, sumWC = 0.0;
#ifdef SECOND
    vec4 sumS = vec4(0.0);
    vec3 sumSC = vec3(0.0);
#endif
    for (int dy = -2; dy <= 2; ++dy)
        for (int dx = -2; dx <= 2; ++dx)
        {
            ivec2 q = p + ivec2(dx, dy)*u_step;
            if (any(lessThan(q, ivec2(0))) || any(greaterThanEqual(q, ivec2(u_size)))) continue;
            float k = h[abs(dx)]*h[abs(dy)], kc = k;
            vec4 cq = cp;
#ifdef SECOND
            vec4 sq = sp;
#endif
            if (dx != 0 || dy != 0)
            {
                vec4 mq = texelFetch(u_moments, q, 0);
                if (mq.z <= 0.0) continue;
                cq = texelFetch(u_input, q, 0);
#ifdef SECOND
                sq = texelFetch(u_second, q, 0);
#endif
                vec3 nq = safe_normalize(texelFetch(u_normal, q, 0).xyz);
                float cn = max(dot(np, nq), 0.0);
                float wz = exp(-abs(mq.z - mp.z) / (u_sigmaZ*abs(dot(gz, vec2(dx, dy)))*float(u_step) + 2.0e-3*mp.z));
                float wl = exp(-abs(lp - brightness(cq.rgb))/sl);
                float wa = bulk ? albedo_weight(lap, filter_aov(q)) : 1.0;
                k *= pow(cn, sigmaN)*wz*wl*wa;
                kc *= pow(cn, mix(sigmaN, u_chromaN, a))*wz*mix(wl, 1.0, a)*wa;
            }
            sumI += k*cq.rgb;
            sumV += k*k*cq.a;
            sumW += k;
            sumC += kc*cq.rgb;
            sumWC += kc;
#ifdef SECOND
            sumS += k*sq;
            sumSC += kc*sq.rgb;
#endif
        }
    vec3 I = sumI/sumW, C = sumC/sumWC;
#ifdef SECOND
    // With the guide, the chromaticity is that of the paths themselves (the difference plus the guide), as without
    // it, and the guide's is filtered in the same way, so that where the paths are the guide, the difference stays 0.
    // (The difference's own chroma, an offset from its luminance since the difference may be negative, can exceed the
    // luminance of a pixel where the paths are much darker than the guide: negative channels, clipped to saturated
    // colors.)
    vec4 S = sumS/sumW;
    vec3 Sf = rechroma(S.rgb, sumSC/sumWC);
    o_second = vec4(Sf, S.a);
    I = rechroma(I + S.rgb, C + sumSC/sumWC) - Sf;
#else
    I = rechroma(I, C);
#endif
    if (last) I = mix(unfiltered, mix(cp.rgb, I, u_lastWeight), shown);
    gl_FragColor = last ? vec4(I*albp + demod_emission(p), 1.0) : vec4(I, sumV/(sumW*sumW));
}
#endif // PASS 3

#elif PASS == 4
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Upsampling of a preview (a joint bilateral upsampling): at each full-resolution pixel, the filtered illumination of
// the nearby preview pixels on the same surface (similar distance and normal), times the albedo of the pixel's own
// first surface, plus its emission. Output: the resolved image (its color, as for TEMPORAL's next history).
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

uniform sampler2D u_aov;           // the AOVs, at full resolution
uniform sampler2D u_lowIllum;      // the preview: filtered illumination
uniform sampler2D u_lowHist;       // ... its accumulation (a: sample count)
uniform sampler2D u_lowMoments;    // ... x, y: luminance moments, z: distance
uniform sampler2D u_lowNormal;
uniform vec2 u_lowSize;            // the preview's size (the lower-left part of its textures)
uniform bool u_guided;             // the preview is of the difference from the guide (see GUIDE)
uniform sampler2D u_guide;
uniform bool u_fitted;             // ... with the fit (else a = 1)
uniform sampler2D u_fit;           // ... the guide's illumination at the preview's pixels and the fit a, filtered
uniform float u_countScale;        // the sample count of the image, per path of the preview pixels (see PREVIEW_FOOTPRINT)

layout(location = 1) out highp vec4 o_moments;
layout(location = 2) out highp vec4 o_normal;

void main()
{
    ivec2 p = ivec2(gl_FragCoord.xy);
    vec4 aov = texelFetch(u_aov, p, 0);
    if (aov_background(aov))
    {
        vec3 c = aov.rgb;
        float l = lum(c);
        gl_FragColor = vec4(c, 1.0);
        o_moments = vec4(l, l*l, 0.0, 0.0);
        o_normal = vec4(0.0);
        return;
    }
    float z = aov.b;
    vec3 n = aov_normal(aov);
    vec3 alb = max(aov_albedo(aov), vec3(0.01));
    // (a pixel lit from beneath its surface takes the preview pixels of a similar albedo, see SIGMA_A; where none has
    // it, as on a seam narrower than the preview's pixels, all of them, as elsewhere)
    bool bulk = aov_bulk(aov);
    vec3 log_alb = log(alb);

    // the pixel in the preview (texel-center coordinates), and the tolerance of the distance: its change over about
    // two preview pixels (at the surface's slope)
    vec2 r = u_lowSize/u_size;
    vec2 x = (vec2(p) + 0.5)*r - 0.5;
    vec3 v = pixel_dir(vec2(p) + 0.5, u_cameraWorld, u_invProjection);
    float slope = max(abs(dot(n, v)), 0.1);
    float tolZ = 3.0*pixel_footprint(u_invProjection)*z/(r.x*slope) + 0.01*z;

    // the 4x4 nearest preview pixels, weighted by a tent of radius 1.5 of them, the similarity of the surface
    // (distance and normal), and (fallback) by the tent alone, for the rare pixels on a surface none of them saw
    ivec2 q0 = ivec2(floor(x)) - 1;
    vec3 sumI = vec3(0.0), sumF = vec3(0.0);
    vec4 sumG = vec4(0.0), sumGF = vec4(0.0);
    float sumN = 0.0, sumM1 = 0.0, sumM2 = 0.0, sumW = 0.0, sumWF = 0.0;
    for (int j = 0; j < 4; ++j)
        for (int i = 0; i < 4; ++i)
        {
            ivec2 q = q0 + ivec2(i, j);
            if (any(lessThan(q, ivec2(0))) || any(greaterThanEqual(q, ivec2(u_lowSize)))) continue;
            // (from the pixel that q's paths went through, see center_pixel: up to a pixel and a half from the center
            // of q)
            vec2 d = abs(vec2(p - center_pixel(q, u_lowSize, u_size)))*r;
            float ws = max(0.0, 1.0 - d.x/1.5)*max(0.0, 1.0 - d.y/1.5);
            if (ws <= 0.0) continue;
            vec4 mq = texelFetch(u_lowMoments, q, 0);
            if (mq.z <= 0.0) continue; // (the background)
            vec3 Iq = texelFetch(u_lowIllum, q, 0).rgb;
            vec3 nq = safe_normalize(texelFetch(u_lowNormal, q, 0).xyz);
            float w = ws*pow(max(dot(n, nq), 0.0), bulk ? BULK_N_UPSAMPLE : 8.0)*exp(-abs(mq.z - z)/tolZ);
            if (bulk)
            {
                ivec2 pq = center_pixel(q, u_lowSize, u_size); // (the full-resolution pixel of q)
                w *= max(albedo_weight(log_alb, texelFetch(u_aov, pq, 0)), 1.0e-3);
            }
            vec4 gq = u_fitted ? texelFetch(u_fit, q, 0) : vec4(0.0, 0.0, 0.0, 1.0);
            sumI += w*Iq; sumN += w*texelFetch(u_lowHist, q, 0).a; sumM1 += w*mq.x; sumM2 += w*mq.y; sumW += w;
            sumG += w*gq;
            sumF += ws*Iq; sumWF += ws; sumGF += ws*gq;
        }
    vec3 I = sumW > 1.0e-4 ? sumI/sumW : (sumWF > 0.0 ? sumF/sumWF : vec3(0.0));
    float N = (sumW > 1.0e-4 ? sumN/sumW : 1.0)*u_countScale;
    float m1 = sumW > 1.0e-4 ? sumM1/sumW : 0.0;
    float var = sumW > 1.0e-4 ? max(sumM2/sumW - m1*m1, 0.0) : 0.0; // (of a path's illumination)
    vec3 c = I*alb;
    if (u_guided)
    {
        vec3 G = texelFetch(u_guide, p, 0).rgb;
        if (u_fitted)
        {
            // (see GUIDE) the guide's reconstruction Gs, the guide with the part a of its detail Ga, and the fraction t
            // of the guide's light that the paths lack, by which it's scaled down (and the rest of the difference, of
            // luminance 0 then, its color, added)
            vec4 gf = sumW > 1.0e-4 ? sumG/sumW : (sumWF > 0.0 ? sumGF/sumWF : vec4(0.0, 0.0, 0.0, 1.0));
            vec3 Gs = gf.rgb*alb, Ga = Gs + clamp(gf.a, 0.0, 1.0)*(G - Gs);
            float t = clamp(-lum(c)/max(lum(Gs), 1.0e-6), 0.0, 1.0);
            c = Ga*(1.0 - t) + c + t*Gs;
        }
        else c += G;
        c = max(c, vec3(0.0));
    }
    c += aov_emission(aov);
    float l = lum(c), la = lum(alb);
    gl_FragColor = vec4(c, N);
    // (the moments, as those of the color's luminance: the mean squared, and the variance of a path)
    o_moments = vec4(l, l*l + var*la*la, z, 0.0);
    o_normal = vec4(n, aov.r); // (w: the albedo, packed, see SIGMA_A)
}

#elif PASS == 5 || PASS == 6 || PASS == 7 || PASS == 8
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// A preview's accumulation, at its resolution: the new paths, and the history (the previous preview's accumulation,
// or the last full-resolution resolved image) reprojected, validated and clipped to the new paths' range. Its pixels
// are at the centers of full-resolution pixels (the paths go through them, see the kernel), whose AOVs they use: the
// accumulation is of the illumination, the paths' radiance divided by the albedo of the AOVs (RGB, also for spectral
// paths, whose own albedo would be that of a single wavelength).
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

uniform vec2  u_lowSize;           // the preview's size
uniform sampler2D u_aov;           // the AOVs, at full resolution
uniform bool  u_guided;            // the paths are reconstructed as their difference from the guide (see GUIDE)
uniform sampler2D u_guide;         // ... at full resolution

// the guide at full-resolution pixel p, as illumination (alb: the albedo there), or 0
vec3 guide_illum(ivec2 p, vec3 alb) { return u_guided ? texelFetch(u_guide, p, 0).rgb/alb : vec3(0.0); }

// the full-resolution pixel whose center pixel q of an image of the given size stands for (as in the kernel)
ivec2 full_pixel(ivec2 q, vec2 size) { return center_pixel(q, size, u_size); }

// where the paths of pixel q of an image of the given size went through, in its texel-center coordinates: the center
// of full_pixel, up to a pixel and a half (of full resolution) from the center of q (see center_pixel; and the size is
// ceil(W/k), so even at an odd scale k the offset varies across the image, up to half a pixel)
vec2 path_position(ivec2 q, vec2 size) { return (vec2(full_pixel(q, size)) + 0.5)*size/u_size - 0.5; }

// whether preview pixel r is a neighbor of a pixel of normal n and AOVs aov_q on the same surface (its AOVs: ar): of a
// normal within 37 degrees (60 where lit from beneath the surface, see SIGMA_A) and a similar albedo
bool same_surface(ivec2 r, vec3 n, vec4 aov_q, out vec4 ar)
{
    if (any(lessThan(r, ivec2(0))) || any(greaterThanEqual(r, ivec2(u_lowSize)))) return false;
    ar = texelFetch(u_aov, full_pixel(r, u_lowSize), 0);
    return !aov_background(ar) && dot(aov_normal(ar), n) >= (aov_bulk(aov_q) ? BULK_N_PREVIEW : 0.8) &&
           same_albedo(aov_q, ar);
}

#if PASS == 8
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// The fit of the paths to the guide (see GUIDE): paths ~ a guide + b over the 5x5 neighborhood on the same surface,
// in luminance, by least squares on the preview's accumulation (of d = paths - guide: the slope of the paths is
// 1 + cov(d, guide)/var(guide)). Each accumulated value has the variance s2 of its mean, which makes the slope
// uncertain where the guide varies little over the neighborhood; the fit then keeps to a = 1 (a ridge regression
// with a prior of a = 1 +- 1: var(guide) + s2/n in the denominator). Where it varies little, a matters little anyway:
// the guide's detail is small. Output: the guide's illumination and a, which ATROUS filters as the paths.
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

uniform sampler2D u_lowAcc;        // the preview's accumulation: d (a: sample count)
uniform sampler2D u_lowAccMoments; // ... its moments (w: the guide's luminance)

void main()
{
    ivec2 q = ivec2(gl_FragCoord.xy);
    gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
    ivec2 p = full_pixel(q, u_lowSize);
    vec4 aov = texelFetch(u_aov, p, 0);
    if (aov_background(aov)) return;
    vec3 n = aov_normal(aov);
    vec3 alb = max(aov_albedo(aov), vec3(0.01));
    float sw = 0.0, sg = 0.0, sd = 0.0, sgg = 0.0, sgd = 0.0, sv = 0.0;
    for (int dy = -2; dy <= 2; ++dy)
        for (int dx = -2; dx <= 2; ++dx)
        {
            ivec2 r = q + ivec2(dx, dy);
            vec4 ar;
            if (!same_surface(r, n, aov, ar)) continue;
            vec4 c = texelFetch(u_lowAcc, r, 0), m = texelFetch(u_lowAccMoments, r, 0);
            float g = m.w, d = lum(c.rgb);
            sw += 1.0; sg += g; sd += d; sgg += g*g; sgd += g*d;
            sv += max(m.y - m.x*m.x, 0.0)/max(c.a, 1.0);
        }
    float mg = sg/sw, md = sd/sw;
    float vg = max(sgg/sw - mg*mg, 0.0), cgd = sgd/sw - mg*md;
    float a = clamp(1.0 + cgd/(vg + sv/(sw*sw) + 1.0e-6*mg*mg + 1.0e-12), 0.0, 1.0);
    gl_FragColor = vec4(guide_illum(p, alb), a);
}
#elif PASS == 7
uniform sampler2D u_lowColor;      // the new paths: radiance, a: squared luminance (the mean of u_spp)

layout(location = 1) out highp vec4 o_share;

void main()
{
    ivec2 q = ivec2(gl_FragCoord.xy);
    gl_FragColor = vec4(0.0);
    o_share = vec4(0.0);
    vec4 aov = texelFetch(u_aov, full_pixel(q, u_lowSize), 0);
    if (aov_background(aov)) return;
    vec3 n = aov_normal(aov);
    vec3 alb = max(aov_albedo(aov), vec3(0.01));
    float la = max(lum(alb), 0.01);
    vec4 c = texelFetch(u_lowColor, q, 0);
    // (less the emission of the AOVs: a: the mean of the square of the luminance, l^2 - 2 l e + e^2)
    vec3 E = aov_surface_emission(aov);
    float e = lum(E);
    c.a += e*(e - 2.0*lum(c.rgb));
    c.rgb = (c.rgb - E)/alb; c.a /= la*la;
    vec3 gi = guide_illum(full_pixel(q, u_lowSize), alb);
    float g = lum(gi);
    // the second brightest of the neighbors on the same surface in the 5x5 neighborhood (not the brightest: fireflies
    // often come in pairs, at one path per pixel), and the weights of those it's shared among (see share_weight)
    float ns = 0.0, ws = 0.0, l1 = 0.0, l2 = 0.0;
    for (int dy = -SHARE_R; dy <= SHARE_R; ++dy)
        for (int dx = -SHARE_R; dx <= SHARE_R; ++dx)
        {
            vec4 ar;
            if ((dx == 0 && dy == 0) || !same_surface(q + ivec2(dx, dy), n, aov, ar)) continue;
            ws += share_weight(dx, dy);
            if (abs(dx) > 2 || abs(dy) > 2) continue;
            vec3 v = (texelFetch(u_lowColor, q + ivec2(dx, dy), 0).rgb - aov_surface_emission(ar))/max(aov_albedo(ar), vec3(0.01));
            float lv = brightness(v);
            l2 = max(l2, min(l1, lv));
            l1 = max(l1, lv);
            ns += 1.0;
        }
    // (and of the guide here: a path in a highlight that the guide has isn't an outlier)
    float lc = brightness(c.rgb), lim = 2.0*max(l2, brightness(gi));
    if (ns >= 3.0 && lc > lim + 1.0e-6)
    {
        float f = lim/lc;
        o_share = vec4(c.rgb*(1.0 - f)/ws, 0.0); // (the excess over the sum of the neighbors' weights: see share_weight)
        c.rgb *= f; c.a *= f*f;
    }
    // with the guide, the paths' difference from it (a: the mean of the square of its luminance, l^2 - 2 l g + g^2)
    c.a += g*(g - 2.0*lum(c.rgb));
    c.rgb -= gi;
    gl_FragColor = c;
}
#else
uniform sampler2D u_lowIllum;      // the new paths' illumination, outliers clamped (see PASS 7; a: squared luminance)
uniform sampler2D u_lowShare;      // ... and each outlier's share of its excess, for each of its neighbors

// The new paths' illumination at q (n: its normal; a: the moment, as if the illumination were grey), with the shares
// of the excess of the outliers among its neighbors, and the range of the paths of the 5x5 neighborhood on the same
// surface (with 3x3, the range of heavy-tailed noise, as through glass or of spectral paths, often missed the bright
// tail, and clipped the history too much: darker, flickering previews).
vec4 preview_paths(ivec2 q, vec3 n, out vec3 mu, out vec3 sd)
{
    vec4 aq = texelFetch(u_aov, full_pixel(q, u_lowSize), 0);
    vec4 c = texelFetch(u_lowIllum, q, 0);
    vec3 s1 = c.rgb, s2 = c.rgb*c.rgb, recv = vec3(0.0);
    float ns = 1.0;
    for (int dy = -SHARE_R; dy <= SHARE_R; ++dy)
        for (int dx = -SHARE_R; dx <= SHARE_R; ++dx)
        {
            ivec2 r = q + ivec2(dx, dy);
            vec4 ar;
            if ((dx == 0 && dy == 0) || !same_surface(r, n, aq, ar)) continue;
            recv += share_weight(dx, dy)*texelFetch(u_lowShare, r, 0).rgb;
            if (abs(dx) > 2 || abs(dy) > 2) continue;
            vec3 v = texelFetch(u_lowIllum, r, 0).rgb;
            s1 += v; s2 += v*v; ns += 1.0;
        }
    mu = s1/ns; sd = sqrt(max(s2/ns - mu*mu, 0.0));
    float l0 = lum(c.rgb), lr = lum(recv);
    c.a += (2.0*l0 + lr)*lr; // (the square of the sum, for a single path)
    c.rgb += recv;
    return c;
}

#if PASS == 6
void main()
{
    ivec2 q = ivec2(gl_FragCoord.xy);
    gl_FragColor = vec4(0.0);
    vec4 aov = texelFetch(u_aov, full_pixel(q, u_lowSize), 0);
    if (aov_background(aov)) return;
    vec3 mu, sd;
    vec4 c = preview_paths(q, aov_normal(aov), mu, sd);
    gl_FragColor = vec4(c.rgb, min(c.a, 6.0e4)); // (a half-float target)
}
#else
uniform float u_spp;               // paths per pixel of the new frame
uniform sampler2D u_prevColor;     // the history: rgb, a: sample count
uniform sampler2D u_prevMoments;   // x, y: luminance moments, z: distance
uniform sampler2D u_prevNormal;
uniform vec2  u_prevSize;          // its size
uniform bool  u_prevDemodulated;   // whether it's illumination (else color)
uniform bool  u_prevResidual;      // whether it's the paths' difference from the guide (else the paths themselves)
uniform bool  u_prevMomentsColor;  // whether its moments are of the color's luminance (a resolved image), else of the
                                   // same quantity as its rgb
uniform mat4  u_prevCameraWorld;
uniform mat4  u_prevInvProjection;
uniform mat4  u_prevViewProjection;
uniform bool  u_historyValid;
uniform float u_maxHistory;        // cap on the history's sample count (in ring mode: on the history and the ring's)
uniform float u_clip;              // the history is clipped to the new paths' range +- u_clip standard deviations
uniform bool  u_ringMode;          // the new paths are the mean of the ring's frames (see PASS 6)
uniform highp sampler2DArray u_ring;
uniform int   u_ringCount;
uniform float u_ringSpp[RING_SIZE]; // paths per pixel of each frame of the ring

layout(location = 1) out highp vec4 o_moments;
layout(location = 2) out highp vec4 o_normal;

void main()
{
    ivec2 q = ivec2(gl_FragCoord.xy);
    gl_FragColor = vec4(0.0);
    o_moments = vec4(0.0);
    o_normal = vec4(0.0);
    ivec2 p = full_pixel(q, u_lowSize);
    vec4 aov = texelFetch(u_aov, p, 0);
    if (aov_background(aov)) return;
    float z = aov.b;
    vec3 n = aov_normal(aov);
    vec3 alb = max(aov_albedo(aov), vec3(0.01));
    float la = max(lum(alb), 0.01);
    bool bulk = aov_bulk(aov); // (lit from beneath its surface: see SIGMA_A)
    vec3 log_alb = log(alb);
    vec3 mu, sd;
    vec4 c = preview_paths(q, n, mu, sd);
    vec3 gi = guide_illum(p, alb);
    float g = lum(gi);
    float spp = u_spp;
    if (u_ringMode)
    {
        // the mean of the ring's frames (this one's included)
        vec4 acc = vec4(0.0);
        spp = 0.0;
        for (int i = 0; i < RING_SIZE; ++i)
        {
            if (i >= u_ringCount) break;
            acc += u_ringSpp[i]*texelFetch(u_ring, ivec3(q, i), 0);
            spp += u_ringSpp[i];
        }
        c = acc/max(spp, 1.0e-6);
    }

    // the history, reprojected (bilinear, over the history pixels on the same surface: on its tangent plane, with a
    // normal within 60 degrees. The normals are the shading normals, and on the steep ridges of a normal map the
    // history's pixels, a preview pixel apart, are often on another side of a ridge: with 0.9, as in TEMPORAL, the
    // pixels on the ridges of a sculpting clay's strokes kept no history, each showed the noise of its one path, and
    // while the view moved, the ridges glinted on and off (0.17% of the object's pixels changed by over 12/255 from
    // frame to frame at k = 4; with 0.5, 0.03%). Without a normal test at all, the history bled across creases.)
    vec4 h = vec4(0.0);
    vec2 hm = vec2(0.0);
    if (u_historyValid && u_maxHistory > 0.0)
    {
        vec3 X = pixel_position(p, z, u_cameraWorld, u_invProjection);
        vec4 cl = u_prevViewProjection * vec4(X, 1.0);
        vec2 x = (cl.xy/cl.w*0.5 + 0.5)*u_prevSize - 0.5; // (texel-center coordinates in the history)
        if (cl.w > 0.0 && all(greaterThan(x, vec2(-1.0))) && all(lessThan(x, u_prevSize)))
        {
            // (between the history pixels whose paths bracket x, see path_position: interpolated as though each
            // pixel's paths were at its center, the history drifted by their offset in every frame, up to 32 times
            // over, which smeared the previews' shading by several pixels)
            ivec2 i0 = ivec2(floor(x));
            i0 -= ivec2(greaterThan(path_position(i0, u_prevSize), x));
            vec2 a0 = path_position(i0, u_prevSize), a1 = path_position(i0 + 1, u_prevSize);
            vec2 f = clamp((x - a0)/max(a1 - a0, vec2(1.0e-3)), 0.0, 1.0);
            float tol = 4.0*pixel_footprint(u_invProjection)*(u_size.y/u_prevSize.y)*z + 2.0e-3*z;
            // A finer history (the image of the full-resolution samples, when the view starts to move) is averaged over
            // the preview pixel's footprint, by a tent as wide as two of them. With the 4 nearest of its pixels, the
            // noise of a still of few samples came into the previews as that of k x k times fewer than it has, and they
            // trust it as up to u_maxHistory samples: spectral noise made patches of color on glass.
            float fine = u_prevSize.x/u_lowSize.x;
            bool footprint = fine >= 1.5;
            int r0 = footprint ? 1 - int(ceil(fine)) : 0, r1 = footprint ? int(ceil(fine)) : 1;
            float wsum = 0.0, w2 = 0.0;
            for (int j = r0; j <= r1; ++j)
            for (int i = r0; i <= r1; ++i)
            {
                ivec2 o = ivec2(i, j);
                ivec2 r = i0 + o;
                if (any(lessThan(r, ivec2(0))) || any(greaterThanEqual(r, ivec2(u_prevSize)))) continue;
                vec4 pm = texelFetch(u_prevMoments, r, 0);
                if (pm.z <= 0.0) continue;
                vec3 Xr = pixel_position(full_pixel(r, u_prevSize), pm.z, u_prevCameraWorld, u_prevInvProjection);
                vec4 nr4 = texelFetch(u_prevNormal, r, 0);
                vec3 nr = safe_normalize(nr4.xyz);
                if (abs(dot(n, Xr - X)) > tol || dot(n, nr) < 0.5) continue;
                float w = (o.x == 1 ? f.x : 1.0 - f.x) * (o.y == 1 ? f.y : 1.0 - f.y);
                if (footprint)
                {
                    vec2 d = max(1.0 - abs(vec2(r) - x)/fine, vec2(0.0));
                    w = d.x*d.y;
                }
                if (bulk) w *= albedo_weight(log_alb, vec4(nr4.w, 0.0, 0.0, 0.0));
                h += w*texelFetch(u_prevColor, r, 0);
                hm += w*pm.xy;
                wsum += w;
                w2 += w*w;
            }
            if (wsum > 1.0e-3)
            {
                h /= wsum; hm /= wsum;
                if (footprint) h.a *= wsum*wsum/w2; // (the samples of all those pixels)
            }
            else h = vec4(0.0);
        }
    }
    if (h.a > 0.0)
    {
        // (to illumination, with the current AOVs: less their emission, over their albedo)
        vec3 E = aov_surface_emission(aov);
        float e = lum(E);
        if (!u_prevDemodulated) h.rgb = (h.rgb - E)/alb;
        if (u_prevMomentsColor) hm = vec2(hm.x - e, hm.y + e*(e - 2.0*hm.x))/vec2(la, la*la);
        // (and to the difference from the guide, if it's of the paths themselves; a difference from an earlier guide
        // that would make the paths negative with this one is stale: a reflection or a highlight of the guide that has
        // moved on, which the paths had seldom sampled there, and would leave a dark trail)
        if (u_guided && !u_prevResidual) { hm = vec2(hm.x - g, hm.y + g*(g - 2.0*hm.x)); h.rgb -= gi; }
        else if (u_guided) { h.rgb = max(h.rgb, -gi); hm.x = max(hm.x, -g); }
        float cap = u_ringMode ? max(u_maxHistory - spp, 0.0) : u_maxHistory;
        // (the range: at least the spread of a path known from the history's moments, as in RESOLVE: a window of new
        // paths seldom holds the rare bright ones of heavy-tailed noise, and its range would be too dark; with the
        // chromaticity of the paths, the guide included)
        vec3 sdh = sqrt(max(hm.y - hm.x*hm.x, 0.0))*chroma(h.rgb + gi);
        h.a = min(h.a, cap)*clip_history(h.rgb, mu, max(sd, sdh), u_clip);
    }
    float N = h.a + spp;
    gl_FragColor = vec4((h.a*h.rgb + spp*c.rgb)/N, N);
    vec2 m = (h.a*hm + spp*vec2(lum(c.rgb), c.a))/N;
    // (with the guide, the variance of a path is at least the spread of the new paths around q: the difference from
    // the guide has little detail of its own, its spread is noise. And it's often heavy-tailed, from lobes that the
    // paths seldom sample and the guide has in full (the reflection of a smooth coat, sampled in proportion to its
    // Fresnel weight): a history without the rare bright paths would have a much smaller variance, and the filter
    // would keep the many dark ones apart, as dark blotches.)
    if (u_guided) { float ls = lum(sd); m.y = max(m.y, m.x*m.x + ls*ls); }
    o_moments = vec4(m, z, g); // (w: for the filter, see ATROUS)
    o_normal = vec4(n, aov.r); // (w: the albedo, packed, see SIGMA_A)
}
#endif // PASS 5

#endif // PASS 5 or 6

#elif PASS == 10
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// The image around the render region: the new image inside u_rect, the frozen one outside
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

uniform sampler2D u_input;         // the new image
uniform sampler2D u_frozen;        // the image around the region
uniform vec4 u_rect;               // the part of the new image to take (pixels: x0, y0, x1, y1)

void main()
{
    vec2 p = gl_FragCoord.xy;
    if (all(greaterThanEqual(p, u_rect.xy)) && all(lessThan(p, u_rect.zw))) gl_FragColor = texelFetch(u_input, ivec2(p), 0);
    else gl_FragColor = texelFetch(u_frozen, ivec2(p), 0);
}

#endif
