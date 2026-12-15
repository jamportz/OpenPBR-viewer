// Small DOM helpers and the parameter controls used by the panels.

export function h(tag, attrs = {}, ...children)
{
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {}))
    {
        if (v == null || v === false) continue;
        if (k === 'class') el.className = v;
        else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
        else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
        else if (k === 'html') el.innerHTML = v;
        else if (v === true) el.setAttribute(k, '');
        else el.setAttribute(k, v);
    }
    for (const c of children.flat())
        if (c != null && c !== false) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
    return el;
}

const ICONS = {
    library: '<path d="M4 4h4v16H4zM10 4h4v16h-4zM16.5 4.5l3.5 1-4 15-3.5-1z"/>',
    open: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    save: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    reset: '<path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v5h5"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 1-1 1.7M12 17h.01"/>',
    sidebar: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    play: '<path d="M7 5l12 7-12 7z"/>',
    trash: '<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    fullscreen: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    undo: '<path d="M9 7L4 12l5 5M4 12h11a5 5 0 0 1 0 10h-3"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    unlink: '<path d="M15.7 14l3-3a4 4 0 0 0-5.7-5.7l-1 1M8.3 10l-3 3a4 4 0 0 0 5.7 5.7l1-1M4 4l16 16"/>',
    code: '<path d="M8.5 7L3.5 12l5 5M15.5 7l5 5-5 5"/>',
    zoom: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M8 10.5h5M10.5 8v5"/>',
    region: '<path d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3M10.5 5h3M10.5 19h3M4 10.5v3M20 10.5v3"/><path d="M9 9h6v6H9z" opacity=".55"/>',
};

export function icon(name)
{
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.innerHTML = ICONS[name] || '';
    return s;
}

export function button(label, onClick, { cls = '', title = '', iconName = null } = {})
{
    const b = h('button', { class: 'btn ' + cls, title, onclick: onClick });
    if (iconName) b.append(icon(iconName));
    if (label) b.append(h('span', {}, label));
    return b;
}

// A number for a number box: integers for integer steps, else up to 4 significant digits (no fixed number of decimals,
// so small values such as a radius of 0.0004 show as they are)
const fmtNum = (v, step) =>
{
    if (!Number.isFinite(v)) return '';
    const a = Math.abs(v);
    if (a >= 1000 || step >= 1) return v.toFixed(0);
    if (a >= 100) return (+v.toFixed(1)).toString();
    if (a === 0) return '0';
    return (+v.toPrecision(a < 1 ? 3 : 4)).toString();
};

// Numeric slider with a number box. opts: { min, max, softMin, softMax, step, log, geometric, value, onInput(v),
// onChange(v) }. The slider spans [softMin, softMax] (default: [min, max]); the number box takes any value in
// [min, max]. log: for quantities that span orders of magnitude from 0 (lengths, luminances, irradiances): each quarter
// of the slider is a decade (with softMax 10: 0.001 to 0.01, ..., 1 to 10), and its left end is softMin. geometric:
// equal ratios for equal distances (for scale factors, with softMin > 0), where the slider's middle is the geometric
// mean of softMin and softMax. The value is never rounded to the slider's steps when typed in.
export function slider(opts)
{
    let lo, hi, hardMin, hardMax, step;
    const geo = !!opts.geometric;
    const log = !!opts.log;
    const range = h('input', { type: 'range', min: 0, max: 1 });
    const setRange = o =>
    {
        lo = o.softMin ?? o.min ?? 0;
        hi = o.softMax ?? o.max ?? 1;
        hardMin = o.min ?? -Infinity; hardMax = o.max ?? Infinity;
        // (log and geometric sliders have no step: their values are rounded to 3 significant digits)
        step = o.step ?? ((geo || log) ? 0 : (hi - lo) > 20 ? 1 : 0.001);
        range.step = (log || geo) ? 0.0005 : String(step/(hi - lo));
    };
    setRange(opts);
    // log sliders map t in [0,1] to v = lo + (hi - lo)*(10^(K t) - 1)/(10^K - 1)
    const K = 4;
    const toT = v => geo ? Math.log(Math.max(v, 1e-12)/lo)/Math.log(hi/lo) :
                     log ? Math.log10(1 + (Math.max(v, lo) - lo)/(hi - lo)*(Math.pow(10, K) - 1))/K : (v - lo)/(hi - lo);
    const fromT = t => geo ? lo*Math.pow(hi/lo, t) :
                       log ? lo + (hi - lo)*(Math.pow(10, K*t) - 1)/(Math.pow(10, K) - 1) : lo + t*(hi - lo);

    const num = h('input', { class: 'num', type: 'text', inputmode: 'decimal' });
    let value = opts.value;
    const paint = () =>
    {
        const t = Math.min(Math.max(toT(value), 0), 1);
        range.value = t;
        range.style.setProperty('--fill', (t*100).toFixed(2) + '%');
        if (document.activeElement !== num) num.value = fmtNum(value, step);
    };
    range.addEventListener('input', () =>
    {
        let v = fromT(+range.value);
        if (!log && !geo && step >= 1) v = Math.round(v);
        if (geo || log) v = +v.toPrecision(3);
        value = Math.min(Math.max(v, hardMin), hardMax);
        paint();
        opts.onInput && opts.onInput(value);
    });
    range.addEventListener('change', () => opts.onChange && opts.onChange(value));
    const commit = () =>
    {
        const v = parseFloat(num.value);
        if (Number.isFinite(v)) { value = Math.min(Math.max(v, hardMin), hardMax); opts.onInput && opts.onInput(value); opts.onChange && opts.onChange(value); }
        paint();
    };
    num.addEventListener('change', commit);
    num.addEventListener('keydown', e => { if (e.key === 'Enter') { num.blur(); } e.stopPropagation(); });
    num.addEventListener('blur', paint);
    // the wheel over the focused number box steps the value: by 1 for integers, else by 1/200 of the slider (Shift: 10x),
    // along the slider's own scale (a log or geometric slider steps by ratios)
    num.addEventListener('wheel', e =>
    {
        if (document.activeElement !== num) return;
        e.preventDefault();
        const dir = (e.deltaY < 0 ? 1 : -1)*(e.shiftKey ? 10 : 1);
        let v;
        if (!log && !geo && step >= 1) v = value + dir;
        else if (log || geo)
        {
            // (past the slider's right end, by the ratio of a step there)
            const t = toT(value);
            v = +(t < 1 ? fromT(Math.min(Math.max(t + dir/200, 0), 1))
                        : value*Math.pow(geo ? hi/lo : Math.pow(10, K), dir/200)).toPrecision(4);
        }
        else v = value + dir*(hi - lo)/200;
        value = Math.min(Math.max(v, hardMin), hardMax);
        paint(); opts.onInput && opts.onInput(value);
    }, { passive: false });
    paint();
    const el = h('div', { class: 'ctl' }, range, num);
    return { el, set(v) { value = v; paint(); }, get: () => value, setRange(o) { setRange({ ...opts, ...o }); paint(); } };
}

const lin2srgb = c => { c = Math.min(Math.max(c, 0), 1); return c <= 0.0031308 ? 12.92*c : 1.055*Math.pow(c, 1/2.4) - 0.055; };
const srgb2lin = c => c <= 0.04045 ? c/12.92 : Math.pow((c + 0.055)/1.055, 2.4);
export function linearToHex(rgb)
{
    return '#' + rgb.map(c => Math.round(lin2srgb(c)*255).toString(16).padStart(2, '0')).join('');
}
export function hexToLinear(hex)
{
    return [1, 3, 5].map(i => srgb2lin(parseInt(hex.slice(i, i + 2), 16)/255));
}

// Linear RGB color: swatch (picker in display sRGB) and three numeric fields (linear values)
export function colorControl(opts)
{
    let value = opts.value.slice();
    const sw = h('div', { class: 'swatch' });
    const picker = h('input', { type: 'color' });
    sw.append(picker);
    const nums = [0, 1, 2].map(i => h('input', { class: 'num', type: 'text', inputmode: 'decimal', title: 'RGB'[i] + ' (linear)' }));
    const paint = () =>
    {
        const hex = linearToHex(value);
        sw.style.background = hex;
        picker.value = hex;
        nums.forEach((n, i) => { if (document.activeElement !== n) n.value = fmtNum(value[i], 0.001); });
    };
    picker.addEventListener('input', () => { value = hexToLinear(picker.value); paint(); opts.onInput && opts.onInput(value.slice()); });
    picker.addEventListener('change', () => opts.onChange && opts.onChange(value.slice()));
    nums.forEach((n, i) =>
    {
        n.addEventListener('change', () =>
        {
            const v = parseFloat(n.value);
            if (Number.isFinite(v)) { value[i] = Math.max(opts.min ?? -Infinity, Math.min(v, opts.max ?? Infinity)); opts.onInput && opts.onInput(value.slice()); opts.onChange && opts.onChange(value.slice()); }
            paint();
        });
        n.addEventListener('keydown', e => { if (e.key === 'Enter') n.blur(); e.stopPropagation(); });
    });
    paint();
    const el = h('div', { class: 'ctl' }, sw, h('div', { class: 'rgb' }, nums));
    return { el, set(v) { value = v.slice(); paint(); }, get: () => value.slice() };
}

export function toggle(opts)
{
    const input = h('input', { type: 'checkbox' });
    input.checked = !!opts.value;
    input.addEventListener('change', () => opts.onChange && opts.onChange(input.checked));
    const el = h('label', { class: 'toggle' }, input, h('span'));
    return { el: h('div', { class: 'ctl' }, el), set(v) { input.checked = !!v; }, get: () => input.checked };
}

export function select(opts)
{
    const s = h('select', {});
    for (const [label, val] of opts.options) s.append(h('option', { value: String(val) }, label));
    s.value = String(opts.value);
    s.addEventListener('change', () => opts.onChange && opts.onChange(opts.parse ? opts.parse(s.value) : s.value));
    return { el: h('div', { class: 'ctl' }, s), select: s, set(v) { s.value = String(v); }, get: () => s.value };
}

// A labelled row: label, control, optional trailing element
export function field(label, control, trailing = null, title = '')
{
    const lab = h('label', { title: title || label }, label);
    const row = h('div', { class: 'field' }, lab, control.el || control, trailing || h('span'));
    return { row, label: lab };
}

export function section(title, { open = false, right = '' } = {})
{
    const body = h('div', { class: 'section-body' });
    const sum = h('summary', {}, h('span', {}, title), h('span', { class: 'active-dot' }), h('span', { class: 'sum-right' }, right));
    const el = h('details', { class: 'section' }, sum, body);
    el.open = open;
    return { el, body, summary: sum };
}

// A notice at the bottom of the view, for ms milliseconds (Infinity: until the function returned dismisses it)
let toastBox = null;
export function toast(msg, kind = 'info', ms = 4000)
{
    toastBox = toastBox || document.getElementById('toasts');
    const t = h('div', { class: 'toast ' + kind }, msg);
    toastBox.append(t);
    const dismiss = () => { t.style.transition = 'opacity 0.3s'; t.style.opacity = '0'; setTimeout(() => t.remove(), 300); };
    if (isFinite(ms)) setTimeout(dismiss, ms);
    return dismiss;
}

export function modal(title, { headerExtra = null, footer = null, onClose = null } = {})
{
    const body = h('div', { class: 'modal-body' });
    const close = () => { back.remove(); document.removeEventListener('keydown', onKey, true); onClose && onClose(); };
    const onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    const head = h('div', { class: 'modal-head' }, h('h2', {}, title), headerExtra, button('', close, { cls: 'icon ghost', iconName: 'x', title: 'Close (Esc)' }));
    const m = h('div', { class: 'modal' }, head, body, footer ? h('div', { class: 'lib-foot' }, footer) : null);
    const back = h('div', { class: 'modal-backdrop', onmousedown: e => { if (e.target === back) close(); } }, m);
    document.body.append(back);
    document.addEventListener('keydown', onKey, true);
    return { body, close, el: m };
}

export function pickFiles({ accept = '', multiple = true } = {})
{
    return new Promise(resolve =>
    {
        const inp = h('input', { type: 'file', accept, multiple: multiple || null, style: { display: 'none' } });
        inp.addEventListener('change', () => { resolve([...inp.files]); inp.remove(); });
        document.body.append(inp);
        inp.click();
    });
}

export function download(blob, filename)
{
    const a = h('a', { href: URL.createObjectURL(blob), download: filename });
    document.body.append(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

// A menu under the anchor element: items are { label, title, icon (an image URL), onClick }, or '-' (a separator).
// It closes on a choice, a click elsewhere, or Escape.
export function popupMenu(anchor, items)
{
    const menu = h('div', { class: 'popup-menu' });
    const close = () => { menu.remove(); document.removeEventListener('mousedown', onDown, true); document.removeEventListener('keydown', onKey, true); };
    const onDown = e => { if (!menu.contains(e.target)) close(); };
    const onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    for (const it of items)
    {
        if (it === '-') { menu.append(h('div', { class: 'sep' })); continue; }
        if (it.header) { menu.append(h('div', { class: 'hdr' }, it.header)); continue; }
        const b = h('button', { title: it.title || '' }, it.icon ? h('img', { src: it.icon, alt: '' }) : h('span', { class: 'noicon' }), h('span', {}, it.label));
        b.addEventListener('click', () => { close(); it.onClick(); });
        menu.append(b);
    }
    document.body.append(menu);
    const r = anchor.getBoundingClientRect(), m = menu.getBoundingClientRect();
    const left = Math.min(r.left, window.innerWidth - m.width - 8), top = r.bottom + 4 + m.height > window.innerHeight ? r.top - m.height - 4 : r.bottom + 4;
    Object.assign(menu.style, { left: `${Math.max(8, left)}px`, top: `${Math.max(8, top)}px` });
    document.addEventListener('mousedown', onDown, true);
    document.addEventListener('keydown', onKey, true);
    return { close };
}
