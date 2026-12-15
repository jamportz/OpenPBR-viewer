
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Rasterized OpenPBR surface.
//
// Uses the same OpenPBR closure as the pathtracer (glsl/openpbr/closure.glsl): the sun is evaluated with the exact
// BSDF (with a soft shadow map), except for the narrow glossy lobes, which see its disk (see below), and the
// environment with a per-lobe split-sum approximation, i.e. the prefiltered (PMREM) radiance in each lobe's dominant
// direction, weighted by the lobe's directional albedo from the GGX LUT. The light box, and the sun's disk, add to the
// radiance each lobe gathers their radiance times the fraction of the lobe they cover (from linearly transformed
// cosines, see area_light.glsl).
//
// With u_guide, it renders the control variate of the pathtracer's previews (see Denoiser.preview): the light that
// the surfaces reflect, and the approximation of the bulk subsurface scattering (lit at the interpolated normal: see
// there), without the transmission through the object (whose screen-space refraction is too rough) and the emission
// (which the previews take from the AOVs).
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

// (the three.js chunks <common>, <packing>, <lights_pars_begin>, <shadowmap_pars_fragment> and
//  <cube_uv_reflection_fragment>, and the raster_common.glsl uniforms, are included before the shared library)

uniform float u_emissionScale;
uniform bool  u_hasUV;
uniform float u_sssBlur;         // rasterizer-only approximation of subsurface light diffusion (wrap lighting)
uniform float u_transmissionThickness; // assumed path length through transmissive objects (scene units)
uniform float u_lengthScale;           // scene units per unit of the material length parameters
uniform bool      u_hasOpaque;         // u_opaqueTex holds the scene without this object (for transmission)
uniform sampler2D u_opaqueTex;         // (mipmapped, linear HDR)
uniform mat4      u_viewProj;
uniform bool      u_hasThickness;      // u_thicknessTex holds the object's thickness along the view rays
uniform sampler2D u_thicknessTex;      // (in its red channel: see Rasterizer.thicknessTarget)

// Radiance transmitted along a refracted ray that leaves the object at the point p in the direction dirW: the
// scene behind the object, looked up in screen space (blurred according to the roughness), or else the environment.
vec3 transmitted(vec3 p, vec3 dirW, float roughness)
{
    if (u_hasOpaque)
    {
        vec4 c = u_viewProj * vec4(p, 1.0);
        vec2 uv = c.xy/c.w*0.5 + 0.5;
        if (c.w > 0.0 && all(greaterThanEqual(uv, vec2(0.0))) && all(lessThanEqual(uv, vec2(1.0))))
        {
            vec2 size = vec2(textureSize(u_opaqueTex, 0));
            float lod = log2(max(size.x, size.y)) * clamp(roughness, 0.0, 1.0);
            return textureLod(u_opaqueTex, uv, lod).rgb;
        }
    }
    return prefiltered(dirW, roughness);
}

// The path length through the object along this pixel's view ray, or else the assumed one
float medium_thickness()
{
    if (!u_hasThickness) return u_transmissionThickness;
    ivec2 p = clamp(ivec2(gl_FragCoord.xy), ivec2(0), textureSize(u_thicknessTex, 0) - 1);
    return max(texelFetch(u_thicknessTex, p, 0).r, 0.0);
}

// The light that a slab of a medium scatters when it's lit diffusely: its diffuse reflectance R, and its diffuse
// transmittance T less the light that it lets through unscattered, for the optical thickness tau = sigma_t d, the
// single-scattering albedo alpha and the phase function's anisotropy g. The two-flux model of Kubelka and Munk,
//   R = sinh(x)/(a sinh(x) + b cosh(x)),  T = b/(a sinh(x) + b cosh(x)),
//   a = (1 + R_inf^2)/(2 R_inf),  b = (1 - R_inf^2)/(2 R_inf),
// with the reflectance of a half-space R_inf from van de Hulst's fit (as for the pathtracer's media: see
// set_medium_translucent) and x the slab's thickness times the attenuation of diffusion theory, sigma_tr =
// sigma_t sqrt(3 (1 - alpha)(1 - g alpha)) (the model's b S; its S is then 3/4 of the reduced scattering coefficient
// as alpha -> 1, as in diffusion theory), written with tanh(x) and 1/cosh(x), which don't overflow. Without scattering
// (alpha = 0, R_inf = 0) T is exp(-sqrt(3) tau), the unscattered diffuse light, which is subtracted: what the medium
// lets through unscattered is the view through it.
void slab_kubelka_munk(vec3 tau, vec3 alpha, float g, out vec3 R, out vec3 T)
{
    alpha = clamp(alpha, 0.0, 0.9999);
    g = clamp(g, -0.95, 0.95);
    vec3 s = sqrt((vec3(1.0) - alpha)/(vec3(1.0) - g*alpha));
    vec3 R_inf = (vec3(1.0) - s)*(vec3(1.0) - 0.139*s)/(vec3(1.0) + 1.17*s);
    vec3 x = sqrt(3.0)*tau*s*(vec3(1.0) - g*alpha);
    vec3 e = exp(-2.0*x);
    vec3 th = (vec3(1.0) - e)/(vec3(1.0) + e), sech = 2.0*exp(-x)/(vec3(1.0) + e); // (tanh(x), 1/cosh(x))
    vec3 q = vec3(1.0) - R_inf*R_inf;
    vec3 den = (vec3(1.0) + R_inf*R_inf)*th + q;
    R = 2.0*R_inf*th/den;
    T = max(q*sech/den - exp(-sqrt(3.0)*tau), vec3(0.0));
}

void main()
{
    vec3 V = normalize(cameraPosition - vWorldPosition);
    vec3 Ng = normalize(cross(dFdx(vWorldPosition), dFdy(vWorldPosition)));
    if (dot(Ng, V) < 0.0) Ng = -Ng;
    vec3 Ns = normalize(vWorldNormal);

    // tangent frame: from the mesh tangents if present, else from the UV derivatives (or arbitrary)
    vec3 T = vWorldTangent.xyz;
    float tsign = vWorldTangent.w < 0.0 ? -1.0 : 1.0;
    if (dot(T, T) < 1.0e-8)
    {
        vec3 dp1 = dFdx(vWorldPosition), dp2 = dFdy(vWorldPosition);
        vec2 duv1 = dFdx(vUv), duv2 = dFdy(vUv);
        float det = duv1.x*duv2.y - duv2.x*duv1.y;
        T = (u_hasUV && abs(det) > 1.0e-12) ? (dp1*duv2.y - dp2*duv1.y)/det : normalToTangent(Ns);
        tsign = (u_hasUV && det < 0.0) ? -1.0 : 1.0;
    }
    T = T - Ns*dot(Ns, T);
    T = dot(T, T) > 1.0e-12 ? normalize(T) : normalToTangent(Ns);
    vec3 Bt = cross(Ns, T)*tsign;

    // material
    cl_lambda = 550.0;
    openpbr_resolve(vUv, vWorldPosition, Ns, T, Bt);

    vec3 nW, ncW;
    openpbr_shading_normals(T, Bt, Ns, tsign, nW, ncW);

    // facing: for both bulk and thin-walled, the viewer is assumed to be outside (z towards the viewer)
    if (!gl_FrontFacing) { nW = -nW; ncW = -ncW; Ns = -Ns; }
    const float EPS_N = 0.02;
    if (dot(nW, V) < EPS_N)  nW  = normalize(nW  + (EPS_N - dot(nW, V))*V);
    if (dot(ncW, V) < EPS_N) ncW = normalize(ncW + (EPS_N - dot(ncW, V))*V);

    Basis frame  = makeBasis(nW, T);
    Basis cframe = makeBasis(ncW, T);
    cl_toCoat = frameChange(frame, cframe);
    vec3 wiL = worldToLocal(V, frame);
    openpbr_prepare(wiL, false);

    vec3 color = vec3(0.0);
    vec3 P = vWorldPosition;
    float mu = clamp(wiL.z, 1.0e-4, 1.0);
    vec3 R = reflect(-V, nW);
    vec3 B = openpbr_base_attenuation(mu);
    float r_core = sqrt(sqrt(cl_a_spec.x*cl_a_spec.y)); // (isotropic-equivalent perceptual roughnesses)
    float r_haze = sqrt(sqrt(cl_a_haze.x*cl_a_haze.y));
    float r_c    = sqrt(sqrt(cl_a_coat.x*cl_a_coat.y));

    // ---- sun: a disk, of angular radius theta_s = acos(u_sunCosMax), as in the pathtracer. The exact BSDF at its
    // center (times its solid angle) is the integral over the disk for lobes much wider than the disk, whatever their
    // shape (the diffuse, the fuzz, rough or anisotropic glossy lobes); but a glossy lobe as narrow as the disk, or
    // narrower, would show a highlight of the lobe's size instead of the disk's. So the coat's and the base's specular
    // reflections (cl_f_coat and cl_f_spec of the evaluation) are taken in part w as the integral of the lobe over
    // the disk (its albedo times the fraction of it on the disk, from linearly transformed cosines, as for the light
    // box below: within a few percent at any roughness, but isotropic), with w = theta_s^2/(theta_s^2 + 0.1 alpha^2)
    // for the lobe's larger GGX alpha (1/2 where the two approximations' errors are about equal).
    float vis = 1.0, w_coat = 0.0, w_spec = 0.0;
    vec3 Lsun = vec3(0.0);
    if (u_sunCosMax < 1.0)
    {
        vec3 L = worldToLocal(u_sunDir, frame);
        float pdf;
        vec3 f = openpbr_eval(wiL, L, pdf);
        vis = dot(u_sunDir, Ng) > 0.0 ? sun_shadow() : 1.0;
        float t2 = 2.0*(1.0 - u_sunCosMax); // (theta_s^2)
        w_coat = t2/(t2 + 0.1*sqr(max(cl_a_coat.x, cl_a_coat.y)));
        w_spec = t2/(t2 + 0.1*sqr(max(cl_a_spec.x, cl_a_spec.y)));
        f -= w_coat*cl_f_coat + w_spec*cl_f_spec;
        // (the guide: no light transmitted into a bulk object)
        if (!u_guide || L.z > 0.0 || cl_thin) color += f * abs(L.z) * u_sunIrradiance * vis;
        Lsun = u_sunRadiance * vis;
    }

    // ---- environment (split-sum, per lobe)
    vec3 Lspec = mix(prefiltered(R, r_core), prefiltered(R, r_haze), cl_haze);
    vec3 Lretro = mix(prefiltered(V, r_core), prefiltered(V, r_haze), cl_haze);
    vec3 Lirr = prefiltered(nW, 1.0), Lback = prefiltered(-nW, 1.0);
    vec3 Lfuzz = prefiltered(R, 0.9);

    // the light box and the sun's disk: their radiance (where they're visible) times the fraction of each lobe they
    // cover (the sun's, for the glossy lobes, in part w: see above). The lobes: 0 the core reflection, 1 the haze,
    // 2 and 3 their retroreflection (around V), 4 the coat, and for the light box alone, 5 the fuzz (as a rough GGX
    // lobe), 6 and 7 the diffuse lobes (the reflection, and the thin-walled transmission), and in the guide 8 and 9,
    // those of the bulk subsurface scattering (at the interpolated normal: see below), in a loop that isn't unrolled
    // (its count isn't a constant), so that the integrals are compiled once: once per lobe, they made this shader
    // much slower to compile.
    vec3 Lbox = u_areaEnabled ? u_areaRadiance * area_shadow() : vec3(0.0);
    bool sun_spec = w_spec > 1.0e-3, sun_coat = w_coat > 1.0e-3;
    vec3 wS = (cl_aT > 0.0 && !cl_thin) ?
              vec3((1.0 - M.base_metalness) * (1.0 - M.transmission_weight) * M.subsurface_weight) : vec3(0.0);
    bool guide_sss = u_guide && maxComponent(wS) > 0.0;
    vec2 k0 = vec2(0.0), k1 = k0, k2 = k0, k3 = k0, k4 = k0, k5 = k0, k6 = k0, k7 = k0, k8 = k0, k9 = k0;
    int nLobes = u_areaEnabled ? (guide_sss ? 10 : 8) : 5;
    for (int i = 0; i < nLobes; ++i)
    {
        vec3 N = nW;
        float rough = r_core;
        bool sun = sun_spec;
        if (i == 1 || i == 3) { if (cl_haze <= 0.0) continue; rough = r_haze; }
        if (i == 2 || i == 3) { if (cl_retro <= 0.0) continue; N = V; }
        if (i == 4) { if (cl_C <= 0.0) continue; N = ncW; rough = r_c; sun = sun_coat; }
        if (i >= 5) { sun = false; rough = i == 5 ? 0.95 : -1.0; N = i == 7 ? -nW : i == 8 ? Ns : i == 9 ? -Ns : N; }
        if (!u_areaEnabled && !sun) continue;
        vec2 k = lobe_ltc(N, V, P, rough, sun);
        if (i == 0) k0 = k; else if (i == 1) k1 = k; else if (i == 2) k2 = k; else if (i == 3) k3 = k;
        else if (i == 4) k4 = k; else if (i == 5) k5 = k; else if (i == 6) k6 = k; else if (i == 7) k7 = k;
        else if (i == 8) k8 = k; else k9 = k;
    }
    vec2 ks = mix(k0, k1, cl_haze), kr = mix(k2, k3, cl_haze);
    Lspec  += Lbox*ks.x + w_spec*Lsun*ks.y;
    Lretro += Lbox*kr.x + w_spec*Lsun*kr.y;
    Lfuzz  += Lbox*k5.x;
    Lirr   += Lbox*k6.x;
    Lback  += Lbox*k7.x;
    // retroreflection sends the light back towards its source, i.e. the viewer
    Lspec = mix(Lspec, Lretro, cl_retro);

    // fuzz (its albedo is in the weight)
    color += cl_w_fuzz * mix(Lirr, Lfuzz, 0.5);

    // coat
    if (cl_C > 0.0)
    {
        vec3 Rc = reflect(-V, ncW);
        float mu_c = clamp(dot(ncW, V), 1.0e-4, 1.0);
        vec3 Lc = prefiltered(Rc, r_c);
        Lc += Lbox*k4.x + w_coat*Lsun*k4.y;
        color += cl_w_coat * E_dielectric(mu_c, cl_a_coat, cl_eta_coat, 1.0) * Lc;
    }

    // metal (with thin-film at the view angle)
    if (cl_w_metal.x > 0.0)
    {
        vec3 Em = mix(E_metal(mu, cl_a_spec, cl_F0m, cl_bm), E_metal(mu, cl_a_haze, cl_F0m, cl_bm), cl_haze);
        if (cl_film_w > 0.0)
        {
            vec3 Ef = openpbr_film_R(mu, 1) * mix(E_ggx(mu, cl_a_spec), E_ggx(mu, cl_a_haze), cl_haze);
            Em = mix(Em, Ef, cl_film_w);
        }
        // (the Kulla-Conty multiple scattering is a diffuse-like lobe: lit by the irradiance)
        color += B * cl_w_metal * cl_metal_scale * (Em * Lspec + cl_E_ms * Lirr);
    }

    // dielectric reflection
    vec3 E_R = cl_E_spec;
    if (cl_film_w > 0.0)
    {
        vec3 Ef = openpbr_film_R(mu, 0) * mix(E_ggx(mu, cl_a_spec), E_ggx(mu, cl_a_haze), cl_haze);
        E_R = mix(E_R, Ef, cl_film_w);
    }
    color += B * cl_w_dR * E_R * cl_sR * Lspec;

    // (the energy-compensated albedo of the transmission, which matches 1 - E_R for clear glass)
    vec3 Tr = vec3(cl_E_T > 0.0 ? cl_E_T : 1.0 - cl_E_spec.x);

    // dielectric transmission (not in the guide)
    if (cl_aT > 0.0 && !u_guide)
    {
        vec3 tintT = (M.transmission_depth == 0.0 || cl_thin) ? M.transmission_color : vec3(1.0);
        vec3 wT = (1.0 - M.base_metalness) * M.transmission_weight * tintT;
        float rT = r_core;
        vec3 Lt;
        if (cl_thin)
            Lt = transmitted(vWorldPosition, -V, rT);
        else
        {
            // refraction through a slab of assumed thickness, exiting along the refracted direction
            vec3 Rt = refract(-V, nW, 1.0/cl_eta_geom);
            if (dot(Rt, Rt) == 0.0) Rt = R;
            Lt = transmitted(vWorldPosition + Rt*u_transmissionThickness, Rt, min(1.0, rT*1.5));
            if (M.transmission_depth > 0.0)
            {
                // The medium inside (the pathtracer's: see set_medium_translucent): the extinction sigma_t from the
                // transmittance transmission_color at transmission_depth, and transmission_scatter its single-
                // scattering albedo, over the object's thickness d along the view ray. What's behind the object is
                // seen through exp(-sigma_t d), and the light that the medium scatters towards the viewer is that of
                // a slab of the thickness d, lit from the front by the irradiance here, and from behind by that from
                // the other side, where the light box and the sun aren't shadowed (the object itself is between them
                // and this point: the slab's transmittance is its attenuation).
                float d = medium_thickness();
                vec3 sigma_t = -log(max(M.transmission_color, vec3(1.0e-4))) / (M.transmission_depth * u_lengthScale);
                Lt *= exp(-sigma_t*d);
                if (maxComponent(M.transmission_scatter) > 0.0)
                {
                    vec3 Rs, Ts;
                    slab_kubelka_munk(sigma_t*d, M.transmission_scatter, M.transmission_scatter_anisotropy, Rs, Ts);
                    float Lz = worldToLocal(u_sunDir, frame).z;
                    vec3 Esun = u_sunIrradiance*RECIPROCAL_PI;
                    vec3 front = Lirr + Esun*max(Lz, 0.0)*vis;
                    vec3 behind = prefiltered(-nW, 1.0) + (u_areaEnabled ? u_areaRadiance*k7.x : vec3(0.0)) +
                                  Esun*max(-Lz, 0.0);
                    Lt += Rs*front + Ts*behind;
                }
            }
        }
        color += B * wT * Tr * Lt;
    }

    // bulk subsurface: diffuse-like transport with the subsurface color, softened by wrap lighting. In the guide, it's
    // lit at the interpolated normal, not the shading normal: the light that comes out from beneath the surface went
    // in over a mean free path or more around, which averages out a normal map's detail (in the paths too: a walk
    // leaves through a Lambertian exit, whatever the normal), and the guide's textures, at LOD 0, alias that detail
    // (a skin's pores) into specks.
    if (maxComponent(wS) > 0.0)
    {
        vec3 Li = Lirr, Lb = Lback;
        float Lz = worldToLocal(u_sunDir, frame).z;
        if (guide_sss) { Li = prefiltered(Ns, 1.0) + Lbox*k8.x; Lb = prefiltered(-Ns, 1.0) + Lbox*k9.x; Lz = dot(u_sunDir, Ns); }
        vec3 sss_irr = mix(Li, (Li + 0.5*Lb)/1.5, u_sssBlur);
        float wrap = u_sssBlur*0.5;
        float sunTerm = max(0.0, (Lz + wrap)/(1.0 + wrap)) * vis;
        vec3 ssc = M.subsurface_color;
        color += B * wS * Tr * ssc * (sss_irr + u_sunIrradiance * sunTerm * RECIPROCAL_PI);
    }

    // diffuse reflection (EON albedo)
    float E_F = E_FON(mu, cl_r_diff);
    color += B * (cl_c_ss*E_F + cl_c_ms*(1.0 - E_F)) * Lirr;
    // thin-walled diffuse transmission
    color += B * (cl_cT_ss*E_F + cl_cT_ms*(1.0 - E_F)) * Lback;

    // emission (not in the guide)
    if (!u_guide) color += cl_emission * u_emissionScale;

    if (!is_finite(color)) color = vec3(0.0);
    gl_FragColor = vec4(color, M.geometry_opacity);
}
