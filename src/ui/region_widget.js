// The render region: a rectangle of the view to which the pathtracer is restricted (see Pathtracer.setRegion), to
// iterate on a detail faster: its samples, and the previews of edits, take a time in proportion to its area. Around
// it, the view shows the image from before, dimmed.
//
// B (or the toolbar's button) arms the drawing: the next drag in the view draws the region, instead of orbiting (B
// again, or Escape, disarms it). Once it's drawn, its corners and edges resize it, and its x, B or the button clear
// it; drags elsewhere, inside it too, move the camera. A change takes effect when its drag ends. Pathtracer only.

import { h, toast } from './controls.js';

const PICK = 7;    // the edges' pick distance (CSS pixels)
const MIN = 12;    // the region's smallest side (CSS pixels)
const clamp01 = x => Math.min(1, Math.max(0, x));

export class RegionWidget
{
    constructor(app, viewport)
    {
        this.app = app;
        this.viewport = viewport;
        this.rect = null;     // the region: [x0, y0, x1, y1], fractions of the view from its top left (null: none)
        this.shown = null;    // the rectangle drawn: the region, or the one a drag is making
        this.armed = false;   // whether the next drag draws a region
        this.drag = null;     // the drag in progress: { kind: 'draw', start } or { kind: 'resize', edges }, and id
        this.hoverCursor = '';
        this.close = h('button', { class: 'render-region-close', title: 'Clear the render region (B)' }, '×');
        this.close.addEventListener('click', () => this.app.setRegion(null));
        this.box = h('div', { class: 'render-region' }, h('div', { class: 'render-region-label' }, 'Region', this.close));
        document.getElementById('viewport-overlay').append(this.box);
        // (capture phase, and registered before the light widget's: a drag of the region is neither an orbit nor a
        // drag of the light)
        viewport.addEventListener('pointerdown', e => this.onDown(e), { capture: true });
        viewport.addEventListener('pointermove', e => this.onMove(e), { capture: true });
        viewport.addEventListener('pointerup', e => this.onUp(e), { capture: true });
        viewport.addEventListener('pointercancel', e => this.onUp(e), { capture: true });
        this.layout();
    }

    get active() { return this.app.state.mode === 'pathtrace'; }

    // B: draw a region, or clear the one there is
    toggle()
    {
        if (!this.active) { toast('The render region is for the pathtracer'); return; }
        if (this.rect) this.app.setRegion(null);
        else this.arm(!this.armed);
    }

    arm(on)
    {
        this.armed = on;
        this.viewport.style.cursor = on ? 'crosshair' : '';
        this.app.updateRegionButton();
    }

    // the region was set (by App.setRegion)
    set(rect)
    {
        this.rect = rect ? rect.slice() : null;
        this.shown = this.rect;
        this.layout();
    }

    layout()
    {
        const s = this.shown, show = !!s && this.active;
        this.box.style.display = show ? '' : 'none';
        if (!show) return;
        Object.assign(this.box.style, { left: `${100*s[0]}%`, top: `${100*s[1]}%`, width: `${100*(s[2] - s[0])}%`,
                                        height: `${100*(s[3] - s[1])}%` });
        this.box.classList.toggle('drawing', !!this.drag);
    }

    local(e)
    {
        const r = this.viewport.getBoundingClientRect();
        return [e.clientX - r.left, e.clientY - r.top, r.width, r.height];
    }

    // the edges of the region that the point (x, y) (CSS pixels, in a view of W x H) grabs: [left, top, right, bottom]
    // flags (a corner grabs two), or null
    grab(x, y, W, H)
    {
        if (!this.rect || !this.active) return null;
        const x0 = this.rect[0]*W, y0 = this.rect[1]*H, x1 = this.rect[2]*W, y1 = this.rect[3]*H;
        const inX = x > x0 - PICK && x < x1 + PICK, inY = y > y0 - PICK && y < y1 + PICK;
        const e = [inY && Math.abs(x - x0) < PICK, inX && Math.abs(y - y0) < PICK, inY && Math.abs(x - x1) < PICK,
                   inX && Math.abs(y - y1) < PICK];
        // (of a thin region, the nearer edge)
        if (e[0] && e[2]) e[Math.abs(x - x0) < Math.abs(x - x1) ? 2 : 0] = false;
        if (e[1] && e[3]) e[Math.abs(y - y0) < Math.abs(y - y1) ? 3 : 1] = false;
        return e.some(Boolean) ? e : null;
    }

    static cursor(edges)
    {
        if (!edges) return '';
        const [l, t, r, b] = edges;
        return (l && t) || (r && b) ? 'nwse-resize' : (r && t) || (l && b) ? 'nesw-resize' : l || r ? 'ew-resize' : 'ns-resize';
    }

    onDown(e)
    {
        if (e.button !== 0 || !this.active || this.close.contains(e.target)) return;
        const [x, y, W, H] = this.local(e);
        let drag = null;
        if (this.armed) drag = { kind: 'draw', start: [clamp01(x/W), clamp01(y/H)] };
        else
        {
            const edges = this.grab(x, y, W, H);
            if (edges) drag = { kind: 'resize', edges };
        }
        if (!drag) return;
        e.stopImmediatePropagation();
        e.preventDefault();
        this.viewport.setPointerCapture(e.pointerId);
        this.drag = { ...drag, id: e.pointerId };
        this.shown = drag.kind === 'draw' ? [...drag.start, ...drag.start] : this.rect.slice();
        this.layout();
    }

    onMove(e)
    {
        const [x, y, W, H] = this.local(e);
        if (this.drag && e.pointerId === this.drag.id)
        {
            e.stopImmediatePropagation();
            e.preventDefault();
            const fx = clamp01(x/W), fy = clamp01(y/H), s = this.shown;
            if (this.drag.kind === 'draw')
            {
                const [sx, sy] = this.drag.start;
                this.shown = [Math.min(sx, fx), Math.min(sy, fy), Math.max(sx, fx), Math.max(sy, fy)];
            }
            else
            {
                const [l, t, r, b] = this.drag.edges, mx = MIN/W, my = MIN/H;
                if (l) s[0] = Math.min(fx, s[2] - mx);
                if (r) s[2] = Math.max(fx, s[0] + mx);
                if (t) s[1] = Math.min(fy, s[3] - my);
                if (b) s[3] = Math.max(fy, s[1] + my);
            }
            this.layout();
            return;
        }
        if (e.buttons || !this.active || this.armed) return;
        // (over an edge, the region's cursor, and the light widget doesn't hover)
        const c = RegionWidget.cursor(this.grab(x, y, W, H));
        if (c) e.stopImmediatePropagation();
        if (c !== this.hoverCursor) { this.viewport.style.cursor = c; this.hoverCursor = c; }
    }

    onUp(e)
    {
        if (!this.drag || e.pointerId !== this.drag.id) return;
        e.stopImmediatePropagation();
        this.viewport.releasePointerCapture?.(e.pointerId);
        const [, , W, H] = this.local(e);
        const s = this.shown, d = this.drag;
        this.drag = null;
        if (d.kind === 'draw')
        {
            this.arm(false);
            // (a click, or a drag too small for a region: nothing)
            if ((s[2] - s[0])*W < MIN || (s[3] - s[1])*H < MIN) { this.shown = this.rect; this.layout(); return; }
        }
        this.app.setRegion(s.slice());
    }
}
