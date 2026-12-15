// Lighting presets: setups of the light box, the sun and the environment, placed around the object relative to the
// view and fitted to the object, so that each lights it as intended from wherever the camera is and whatever the
// object's shape:
// - the lights' azimuths are measured from the camera's (around the object's center; positive to the camera's left),
//   so a key light 50 degrees to the left lights the side facing the camera and models its forms, from any viewpoint;
// - the light box's size and distance are in radii of the object's bounding sphere (as its controls are), and its
//   proportions follow the object's: a tall statue gets a tall box (a strip light, which lights its whole height
//   alike), a flat object a wide one, of the same area; it's kept above the ground;
// - the light box's irradiance is that at the object's center (as its control is), and so is the sun's, so a preset
//   gives the same exposure on any object;
// - the outdoor preset turns the sky map so that its sun (extracted from the map) is in front of the object, to the
//   left of the view.
// A preset sets the Lighting tab's controls, from which it can be adjusted.

import { Vector3 } from 'three';
import { MAT_OPENPBR } from '../render/geometry.js';

// (entries of ENVIRONMENTS, see settings_panels.js)
const STUDIO = 'textures/hdri/studio_small_09_2k.hdr';
const SKY = 'textures/hdri/kloofendal_48d_partly_cloudy_puresky_2k.hdr';

// box: the light box (az: azimuth from the camera's, el: elevation, in degrees; w x h: size and d: distance, in radii
// of the object; E: irradiance at the object's center; visible: whether the camera sees its glowing front); sun: the
// sun (az, el, E, diameter: angular diameter in degrees); env: the environment map and its intensity (sunAz: for a
// map with a sun, the azimuth to turn the sun to, from the camera's)
export const LIGHTING_PRESETS = [
    { name: 'Light box', title: 'One softbox, in front of the object and to the left of the view (the default)',
      box: { az: 50, el: 35, w: 2, h: 1.5, d: 4, E: 5.5 }, env: { map: STUDIO, intensity: 0 } },
    { name: 'Studio', title: 'The softbox, with the studio environment as a soft fill light',
      box: { az: 50, el: 35, w: 2, h: 1.5, d: 4, E: 5.5 }, env: { map: STUDIO, intensity: 0.4 } },
    { name: 'Three-point', title: 'A key light (the softbox, in front to the left), a fill (the studio environment, dim) and a rim light (the sun, behind to the right), which outlines the object against the background',
      box: { az: 45, el: 30, w: 2, h: 1.5, d: 4, E: 5 }, sun: { az: -150, el: 40, E: 3, diameter: 5 },
      env: { map: STUDIO, intensity: 0.25 } },
    { name: 'Overhead', title: 'A large softbox above: broad highlights over the tops of glossy objects, soft shadows below (a product shot)',
      box: { az: 15, el: 70, w: 3, h: 3, d: 3, E: 5 }, env: { map: STUDIO, intensity: 0.15 } },
    { name: 'Backlight', title: 'A strip light behind the object, hidden from the camera: the outline glows, and translucent materials show the light coming through (subsurface scattering, thin parts, glass)',
      box: { az: 165, el: 20, w: 1, h: 3, d: 3, E: 10, visible: false }, env: { map: STUDIO, intensity: 0.05 } },
    { name: 'Raking', title: 'A small light grazing the surface from the side: relief, normal maps and the detail of scans stand out',
      box: { az: 85, el: 10, w: 0.75, h: 0.75, d: 6, E: 6 }, env: { map: STUDIO, intensity: 0.05 } },
    { name: 'Environment', title: 'The studio environment alone: soft light from all around',
      env: { map: STUDIO, intensity: 1 } },
    { name: 'Outdoors', title: 'A partly cloudy sky and its sun, turned so that the sun is in front of the object, to the left of the view',
      env: { map: SKY, intensity: 1, sunAz: 60 } },
];

const clamp = (x, a, b) => Math.min(Math.max(x, a), b);
const wrap = a => +((((a % 360) + 360) % 360).toFixed(1));

export async function applyLightingPreset(app, p)
{
    const L = app.state.lighting, { center: c, radius: R } = app.raster.focus;
    const cam = app.camera.position;
    const camAz = Math.atan2(cam.z - c.z, cam.x - c.x)*180/Math.PI;
    // (the map is loaded again if its sun was moved by hand: the sun extracted from it comes back)
    if (p.env.map !== L.env || (p.env.sunAz != null && L.extractSun && !L.sunFromMap)) await app.setEnvironment(p.env.map, { defaults: false });
    L.envIntensity = p.env.intensity;
    L.envRotation = 0;
    L.envVisible = true;
    // the sun: the map's, turned to the preset's azimuth, or the preset's, or none
    if (p.env.sunAz != null && L.sunFromMap)
    {
        const r = wrap((app.sunMapAzimuth ?? 0) - (camAz + p.env.sunAz));
        L.envRotation = r > 180 ? +(r - 360).toFixed(1) : r;
        L.sunAzimuth = app.linkedSunAzimuth();
        L.sunEnabled = true;
    }
    else if (p.sun)
    {
        Object.assign(L, { sunEnabled: true, sunFromMap: false, sunAzimuth: wrap(camAz + p.sun.az), sunElevation: p.sun.el,
                           sunIntensity: p.sun.E, sunColor: [1, 1, 1], sunAngularDiameter: p.sun.diameter });
    }
    else L.sunEnabled = false;
    // the light box, proportioned as the object (its width over its height, square-rooted, between 1/2 and 2) as far
    // as the box stands upright (its height spans h cos(el) vertically: an overhead box's runs front to back), and
    // kept above the ground (its lower edge is d sin(el) - h/2 cos(el) radii above the object's center)
    L.areaEnabled = !!p.box;
    if (p.box)
    {
        const B = p.box, b = app.merged && app.merged.bounds[MAT_OPENPBR];
        const el = B.el*Math.PI/180, ground = (app.U.u_groundHeight.value - c.y)/R;
        let s = 1;
        if (b)
        {
            const size = b.getSize(new Vector3());
            s = clamp(Math.sqrt(Math.max(size.x, size.z)/Math.max(size.y, 1e-9)), 0.5, 2)**(Math.cos(el)**2);
        }
        const hmax = 2*(B.d*Math.sin(el) - ground - 0.05)/Math.max(Math.cos(el), 1e-3);
        Object.assign(L, { areaAzimuth: wrap(camAz + B.az), areaElevation: B.el, areaDistance: B.d, areaIntensity: B.E,
                           areaColor: [1, 1, 1], areaVisible: B.visible ?? true,
                           areaWidth: +(B.w*s).toFixed(2), areaHeight: +clamp(B.h/s, 0.05, Math.max(hmax, 0.05)).toFixed(2) });
    }
    app.onLightingChanged('preset');
    app.lightingPanel.refresh();
}
