// Direct manipulation of the lights in the view, while the Lighting tab is open:
//
// - The light box's outline is drawn over the image, with a handle at each corner (to resize it) and edge (to resize
//   one side), and one at its center: dragging it moves the light around the object, on the sphere of its distance
//   (azimuth and elevation); the mouse wheel over the light changes the distance. Drags elsewhere, inside the outline
//   too, move the camera (a large light box in view would otherwise take them all). When the light is out of view, a
//   marker at the edge of the view points to it: dragging the marker pulls the light into view, and the wheel over it
//   changes the distance.
// - Double-click on the object puts a highlight there, and Shift+drag moves it under the pointer: the light box (or
//   the sun, if the light box is off) moves to the mirror direction of the view at that point (see placeHighlight).
//   The light then stays where it is while the camera moves.
//
// The drags change the lighting state, as the panel's sliders do.

import { Vector3, Raycaster, Vector2, Sphere, DoubleSide, BufferGeometry, BufferAttribute } from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { areaLightGeometry } from '../render/uniforms.js';

const HANDLE = 7;      // handle size (CSS pixels)
const PICK = 10;       // pick radius
const MARKER = 11;     // the radius of the marker of a light out of view
const INSET = 16;      // its distance from the edge of the view
const MIN_SIZE = 0.05, MAX_SIZE = 20;      // the light's width and height, in radii of the object
const MIN_DIST = 1.1, MAX_DIST = 50;       // its distance from the object's center, in radii
const GOLD = 'rgba(255, 214, 120, 0.95)', SHADE = 'rgba(0, 0, 0, 0.55)', DARK = 'rgba(30, 30, 30, 0.85)';

export class LightWidget
{
    constructor(app, viewport)
    {
        this.app = app;
        this.viewport = viewport;
        this.canvas = document.createElement('canvas');
        this.canvas.className = 'light-widget';
        document.getElementById('viewport-overlay').append(this.canvas);
        this.ctx = this.canvas.getContext('2d');
        this.drag = null;      // the drag in progress: { kind: 'move' | 'corner' | 'edge' | 'highlight', index, id }
        this.hover = null;
        this.key = '';
        this.shape = null;     // what's drawn: { corners, edges, center } (the outline, in CSS pixels), { marker }, or null
        this.spot = null;      // the point of a highlight being placed (CSS pixels)
        this.bvh = null;       // the triangles of the object and the props, for placing highlights (built on first use)
        this.bvhGeometry = null;
        // (capture phase: before the orbit controls, which then don't see a drag of the light)
        viewport.addEventListener('pointerdown', e => this.onDown(e), { capture: true });
        viewport.addEventListener('pointermove', e => this.onMove(e), { capture: true });
        viewport.addEventListener('pointerup', e => this.onUp(e), { capture: true });
        viewport.addEventListener('pointercancel', e => this.onUp(e), { capture: true });
        viewport.addEventListener('wheel', e => this.onWheel(e), { capture: true, passive: false });
        viewport.addEventListener('dblclick', e => this.onDoubleClick(e));
    }

    get lighting() { return this.app.state.lighting; }
    get active() { return this.app.activeTab === 'Lighting' && !!this.app.raster; }
    get visible() { return this.active && this.lighting.areaEnabled; }
    // the light that Shift+drag moves: the light box if it's on, else the sun if it's on
    get placed()
    {
        const L = this.lighting;
        return !this.active ? null : L.areaEnabled ? 'area' : L.sunEnabled ? 'sun' : null;
    }

    // the light's geometry (world space), and the object's bounding sphere
    geometry()
    {
        const sphere = this.app.raster.focus;
        return { sphere, ...areaLightGeometry(this.lighting, sphere) };
    }

    // Redraw if anything changed (called every frame)
    update()
    {
        const r = this.viewport.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
        const L = this.lighting, cam = this.app.camera;
        const key = this.visible || this.spot ? [r.width, r.height, dpr, cam.matrixWorld.elements.join(), cam.projectionMatrix.elements.join(),
            L.areaEnabled, L.areaAzimuth, L.areaElevation, L.areaDistance, L.areaWidth, L.areaHeight, this.app.raster.focus.radius,
            this.hover?.kind, this.hover?.index, this.drag?.kind, this.drag?.index, this.spot?.join()].join() : 'hidden';
        if (key === this.key) return;
        this.key = key;
        const W = Math.round(r.width*dpr), H = Math.round(r.height*dpr);
        if (this.canvas.width !== W || this.canvas.height !== H) { this.canvas.width = W; this.canvas.height = H; }
        const ctx = this.ctx;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, W, H);
        this.shape = null;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const stroke = (draw, w = 1.5) =>
        {
            ctx.lineWidth = w + 2; ctx.strokeStyle = SHADE; draw(); ctx.stroke();
            ctx.lineWidth = w; ctx.strokeStyle = GOLD; draw(); ctx.stroke();
        };
        // the highlight being placed: a ring around the point
        if (this.spot)
        {
            stroke(() => { ctx.beginPath(); ctx.arc(this.spot[0], this.spot[1], 9, 0, 2*Math.PI); });
            stroke(() => { ctx.beginPath(); ctx.arc(this.spot[0], this.spot[1], 1.5, 0, 2*Math.PI); });
        }
        if (!this.visible) return;

        const g = this.geometry();
        const view = p => p.clone().applyMatrix4(cam.matrixWorldInverse);
        const toScreen = v =>
        {
            if (v.z > -cam.near) return null;
            const q = v.clone().applyMatrix4(cam.projectionMatrix);
            return [(q.x + 1)/2*r.width, (1 - q.y)/2*r.height];
        };
        const vc = view(g.center), center = toScreen(vc);
        const corners = g.corners.map(p => toScreen(view(p)));
        const inView = center && center[0] >= 0 && center[0] <= r.width && center[1] >= 0 && center[1] <= r.height;
        const hot = (kind, index) => (this.hover && this.hover.kind === kind && this.hover.index === index) ||
                                     (this.drag && this.drag.kind === kind && this.drag.index === index);

        if (!inView || corners.some(c => !c))
        {
            // Out of view: a marker at the edge of the view, in the light's direction from its center (that of the
            // light's position in view space, which holds also behind the camera, where the projection flips)
            const P = cam.projectionMatrix.elements;
            let dx = vc.x*P[0]*r.width/2, dy = -vc.y*P[5]*r.height/2;
            const len = Math.hypot(dx, dy);
            if (len < 1e-9) { dx = 0; dy = 1; } else { dx /= len; dy /= len; }
            let m;
            if (inView) m = center;
            else
            {
                const s = Math.min((r.width/2 - INSET)/Math.max(Math.abs(dx), 1e-9), (r.height/2 - INSET)/Math.max(Math.abs(dy), 1e-9));
                m = [r.width/2 + dx*s, r.height/2 + dy*s];
            }
            this.shape = { marker: m };
            const on = hot('move', 0);
            ctx.beginPath();
            ctx.arc(m[0], m[1], MARKER - 2, 0, 2*Math.PI);
            ctx.fillStyle = on ? GOLD : DARK;
            ctx.fill();
            ctx.lineWidth = 1.5; ctx.strokeStyle = GOLD; ctx.stroke();
            // (a small light box inside, and an arrow pointing to the light)
            ctx.fillStyle = on ? DARK : GOLD;
            ctx.fillRect(m[0] - 4, m[1] - 3, 8, 6);
            if (!inView)
            {
                const tip = [m[0] + dx*(MARKER + 5), m[1] + dy*(MARKER + 5)], base = [m[0] + dx*(MARKER + 0.5), m[1] + dy*(MARKER + 0.5)];
                ctx.beginPath();
                ctx.moveTo(...tip);
                ctx.lineTo(base[0] - dy*4, base[1] + dx*4);
                ctx.lineTo(base[0] + dy*4, base[1] - dx*4);
                ctx.closePath();
                ctx.fillStyle = GOLD; ctx.fill();
            }
            return;
        }

        const edges = corners.map((c, i) => { const d = corners[(i + 1) % 4]; return [(c[0] + d[0])/2, (c[1] + d[1])/2]; });
        const target = toScreen(view(g.sphere.center));
        this.shape = { corners, edges, center };
        // the outline, and the direction it shines (to the object's center)
        stroke(() => { ctx.beginPath(); corners.forEach((c, i) => i ? ctx.lineTo(...c) : ctx.moveTo(...c)); ctx.closePath(); });
        if (target)
        {
            ctx.setLineDash([4, 4]);
            stroke(() => { ctx.beginPath(); ctx.moveTo(...center); ctx.lineTo(...target); }, 1);
            ctx.setLineDash([]);
        }
        const handle = (p, kind, index, round) =>
        {
            const on = hot(kind, index);
            const s = on ? HANDLE + 2 : HANDLE;
            ctx.beginPath();
            if (round) ctx.arc(p[0], p[1], s/2 + 0.5, 0, 2*Math.PI); else ctx.rect(p[0] - s/2, p[1] - s/2, s, s);
            ctx.fillStyle = on ? 'rgba(255, 214, 120, 1)' : DARK;
            ctx.fill();
            ctx.lineWidth = 1.5; ctx.strokeStyle = GOLD; ctx.stroke();
        };
        corners.forEach((c, i) => handle(c, 'corner', i, false));
        edges.forEach((c, i) => handle(c, 'edge', i, true));
        handle(center, 'move', 0, true);
    }

    // the handle under the pointer (CSS pixels relative to the viewport), or null
    pick(x, y)
    {
        const s = this.shape;
        if (!s) return null;
        if (s.marker) return Math.hypot(s.marker[0] - x, s.marker[1] - y) <= MARKER + 3 ? { kind: 'move', index: 0 } : null;
        const near = p => Math.hypot(p[0] - x, p[1] - y) <= PICK;
        for (let i = 0; i < 4; ++i) if (near(s.corners[i])) return { kind: 'corner', index: i };
        for (let i = 0; i < 4; ++i) if (near(s.edges[i])) return { kind: 'edge', index: i };
        if (Math.hypot(s.center[0] - x, s.center[1] - y) <= PICK + 2) return { kind: 'move', index: 0 };
        return null;
    }

    // whether (x, y) is inside the light box's outline (a convex quadrilateral: the same side of each edge), for the
    // wheel: scrolling over the light changes its distance
    inside(x, y)
    {
        const s = this.shape;
        if (!s || !s.corners) return false;
        let sign = 0;
        for (let i = 0; i < 4; ++i)
        {
            const a = s.corners[i], b = s.corners[(i + 1) % 4];
            const c = (b[0] - a[0])*(y - a[1]) - (b[1] - a[1])*(x - a[0]);
            if (c === 0) continue;
            if (sign === 0) sign = Math.sign(c);
            else if (Math.sign(c) !== sign) return false;
        }
        return true;
    }

    // A double-click on the object puts the light's highlight there (as Shift+drag does), and shows where for a moment
    onDoubleClick(e)
    {
        if (!this.active || !this.placed || e.button !== 0) return;
        const [x, y] = this.local(e);
        if (this.visible && this.pick(x, y)) return; // (on a handle)
        if (!this.placeHighlight(e)) return;
        this.key = '';
        clearTimeout(this.spotTimer);
        this.spotTimer = setTimeout(() => { if (!this.drag) { this.spot = null; this.key = ''; } }, 700);
    }

    local(e)
    {
        const r = this.viewport.getBoundingClientRect();
        return [e.clientX - r.left, e.clientY - r.top, r];
    }

    // the world-space ray through the pointer
    ray(e)
    {
        const [x, y, r] = this.local(e);
        const rc = new Raycaster();
        rc.setFromCamera(new Vector2(x/r.width*2 - 1, 1 - y/r.height*2), this.app.camera);
        return rc.ray;
    }

    // The surface under the pointer (the object's or a prop's, the nearest: its point, and its smooth normal facing
    // the ray), or null. The props count, so that one in front of the object hides it. The BVH over the triangles is
    // built on first use ("indirect": it leaves the merged geometry's index as it is).
    pickObject(ray)
    {
        const merged = this.app.merged;
        if (!merged || !merged.index.length) return null;
        if (this.bvhGeometry !== merged)
        {
            const geometry = new BufferGeometry();
            geometry.setAttribute('position', merged.attrs.position);
            geometry.setAttribute('normal', merged.attrs.normal);
            geometry.setIndex(new BufferAttribute(merged.index, 1));
            this.bvh = new MeshBVH(geometry, { indirect: true });
            this.bvhGeometry = merged;
        }
        const hit = this.bvh.raycastFirst(ray, DoubleSide);
        if (!hit) return null;
        const n = (hit.normal || hit.face.normal).clone().normalize();
        if (n.dot(ray.direction) > 0) n.negate();
        return { point: hit.point, normal: n };
    }

    // Put the highlight of the light under the pointer. A mirror at the object's point under the pointer (with its
    // smooth normal n) reflects the view direction d to m = d - 2 (d.n) n: a light in that direction is seen there.
    // The light box goes where the ray from the point along m leaves the sphere of the light's distance (which holds
    // the object, so there's always one exit); it stays aimed at the object's center. The sun is at infinity, so its
    // direction is m itself. On a rough surface the highlight is then centered there too (the lobe's peak is near the
    // mirror direction).
    placeHighlight(e)
    {
        const ray = this.ray(e), hit = this.pickObject(ray), which = this.placed;
        if (!hit || !which) return false;
        const d = ray.direction, n = hit.normal;
        const m = d.clone().addScaledVector(n, -2*d.dot(n));
        const L = this.lighting;
        let dir = m;
        if (which === 'area')
        {
            const { center: c, radius: R } = this.app.raster.focus;
            const D = L.areaDistance*R, oc = hit.point.clone().sub(c);
            const b = oc.dot(m), disc = b*b - (oc.lengthSq() - D*D);
            if (disc < 0) return false;
            dir = oc.addScaledVector(m, -b + Math.sqrt(disc)).normalize();
        }
        const elevation = round(Math.asin(clamp(dir.y, -1, 1))*180/Math.PI, 0.1);
        const azimuth = round(((Math.atan2(dir.z, dir.x)*180/Math.PI) + 360) % 360, 0.1);
        if (which === 'area') { L.areaElevation = elevation; L.areaAzimuth = azimuth; this.changed('areaAzimuth'); }
        else { L.sunElevation = elevation; L.sunAzimuth = azimuth; this.changed('sunAzimuth'); }
        const [x, y] = this.local(e);
        this.spot = [x, y];
        return true;
    }

    onDown(e)
    {
        if (!this.active || e.button !== 0) return;
        const [x, y] = this.local(e);
        let hit = null;
        if (e.shiftKey && this.placed)
        {
            if (this.placeHighlight(e)) hit = { kind: 'highlight', index: 0 };
        }
        else if (this.visible) hit = this.pick(x, y);
        if (!hit) return;
        e.stopPropagation();
        e.preventDefault();
        this.viewport.setPointerCapture(e.pointerId);
        this.drag = { ...hit, id: e.pointerId };
        this.key = '';
    }

    onMove(e)
    {
        if (this.drag && e.pointerId === this.drag.id)
        {
            e.stopPropagation();
            e.preventDefault();
            this.dragTo(e);
            return;
        }
        if (!this.visible || e.buttons) return;
        const [x, y] = this.local(e);
        const hit = this.pick(x, y);
        if ((hit?.kind) !== (this.hover?.kind) || (hit?.index) !== (this.hover?.index)) { this.hover = hit; this.key = ''; }
        this.viewport.style.cursor = !hit ? '' : hit.kind === 'move' ? 'move' : 'crosshair';
    }

    onUp(e)
    {
        if (!this.drag || e.pointerId !== this.drag.id) return;
        e.stopPropagation();
        this.viewport.releasePointerCapture?.(e.pointerId);
        this.drag = null;
        this.spot = null;
        this.key = '';
    }

    onWheel(e)
    {
        if (!this.visible || this.drag) return;
        const [x, y] = this.local(e);
        if (!this.pick(x, y) && !this.inside(x, y)) return;
        e.stopPropagation();
        e.preventDefault();
        const L = this.lighting;
        L.areaDistance = clamp(L.areaDistance*Math.exp(Math.sign(e.deltaY)*0.08), MIN_DIST, MAX_DIST);
        this.changed('areaDistance');
    }

    dragTo(e)
    {
        if (this.drag.kind === 'highlight') { this.placeHighlight(e); return; }
        const L = this.lighting, ray = this.ray(e), g = this.geometry();
        const R = g.sphere.radius, c = g.sphere.center;
        if (this.drag.kind === 'move')
        {
            // the point of the sphere of the light's distance under the pointer, the one nearer the light (or, past
            // its silhouette, the point of the sphere nearest the ray)
            const sphere = new Sphere(c, L.areaDistance*R);
            let p = null;
            const t = intersections(ray, sphere);
            if (t.length) p = t.map(s => ray.at(s, new Vector3())).sort((a, b) => a.distanceTo(g.center) - b.distanceTo(g.center))[0];
            else p = c.clone().add(ray.closestPointToPoint(c, new Vector3()).sub(c).setLength(sphere.radius));
            const d = p.sub(c).normalize();
            L.areaElevation = round(Math.asin(clamp(d.y, -1, 1))*180/Math.PI, 0.1);
            L.areaAzimuth = round(((Math.atan2(d.z, d.x)*180/Math.PI) + 360) % 360, 0.1);
            this.changed('areaAzimuth');
            return;
        }
        // resize: the pointer on the light's plane, in its axes (a corner sets both sides, an edge one)
        const n = g.normal, denom = ray.direction.dot(n);
        if (Math.abs(denom) < 1e-6) return;
        const s = g.center.clone().sub(ray.origin).dot(n)/denom;
        if (s <= 0) return;
        const q = ray.at(s, new Vector3()).sub(g.center);
        const w = 2*Math.abs(q.dot(g.U.clone().normalize()))/R, h = 2*Math.abs(q.dot(g.V.clone().normalize()))/R;
        // (the edges 0 and 2 run along U: they set the height; 1 and 3 the width)
        const setW = this.drag.kind === 'corner' || this.drag.index % 2 === 1;
        const setH = this.drag.kind === 'corner' || this.drag.index % 2 === 0;
        if (setW) L.areaWidth = round(clamp(w, MIN_SIZE, MAX_SIZE), 0.01);
        if (setH) L.areaHeight = round(clamp(h, MIN_SIZE, MAX_SIZE), 0.01);
        this.changed('areaWidth');
    }

    changed(key)
    {
        this.app.onLightingChanged(key);
        this.app.lightingPanel.refresh();
        this.key = '';
    }
}

const clamp = (x, a, b) => Math.min(Math.max(x, a), b);
const round = (x, step) => +(Math.round(x/step)*step).toFixed(6);

// the distances along the ray to its intersections with the sphere (ahead of its origin)
function intersections(ray, sphere)
{
    const oc = ray.origin.clone().sub(sphere.center);
    const b = oc.dot(ray.direction), c = oc.lengthSq() - sphere.radius*sphere.radius;
    const disc = b*b - c;
    if (disc < 0) return [];
    const r = Math.sqrt(disc);
    return [-b - r, -b + r].filter(t => t > 0);
}
